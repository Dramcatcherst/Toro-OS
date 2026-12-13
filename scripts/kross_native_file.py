#!/usr/bin/env python3
"""Archive and recover a hotel-reviewed native aggregate report using private PostgreSQL."""
import argparse
import base64
import csv
from datetime import date, datetime
import hashlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from uuid import UUID
from zipfile import BadZipFile, ZipFile
from xml.etree.ElementTree import ParseError

HEADERS = {
    "occupancy-daily": ("Fecha", "Huéspedes presentes el día anterior", "Llegadas", "Salidas",
                        "Huéspedes alojados", "Llegadas (Habitaciones)", "Salidas (Habitaciones)",
                        "Habitaciones ocupadas"),
    "business-on-the-book": ("Fecha", "Room", "Extra", "ADR", "RevPAR", "OCC", "OCC %") * 2
                            + ("Var Room", "Var Extra", "Var ADR", "Var RevPAR", "Var OCC"),
}
MEDIA = {"csv": "text/csv", "xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}
LIMIT = 8 * 1024 * 1024
RECEIPT_FIELDS = {"organization_id", "property_id", "report", "origin_revision", "sha256",
                  "period_start", "period_end", "source_as_of", "reviewed_native_aggregate"}
NUMERIC = re.compile(r"^[+-]?[0-9][0-9.,]*(?:\s*%)?(?:\s*\([+-]?[0-9][0-9.,]*%\))?$")
SLUG = re.compile(r"^[a-z0-9][a-z0-9_-]{0,79}$")
DIGEST = re.compile(r"^[0-9a-f]{64}$")
PARTS = re.compile(r"(?:\[Content_Types\]\.xml|_rels/\.rels|docProps/(?:core|app)\.xml|"
                   r"xl/(?:workbook|styles|sharedStrings)\.xml|xl/_rels/workbook\.xml\.rels|"
                   r"xl/theme/theme1\.xml|xl/worksheets/sheet1\.xml)")


class IntakeError(ValueError):
    """A fixed diagnostic suitable for operator output."""


def require(ok, message):
    if not ok:
        raise IntakeError(message)


def read_receipt(path):
    receipt = json.loads(path.read_text(encoding="utf-8"))
    require(isinstance(receipt, dict) and set(receipt) == RECEIPT_FIELDS, "Receipt fields differ from the contract.")
    require(receipt["report"] in HEADERS and receipt["reviewed_native_aggregate"] is True,
            "A reviewed native aggregate report is required.")
    for name in ["organization_id", "property_id"]:
        receipt[name] = str(UUID(receipt[name]))
    require(SLUG.fullmatch(receipt["origin_revision"]), "Use a stable technical origin and revision label.")
    require(DIGEST.fullmatch(receipt["sha256"]), "Invalid raw SHA-256.")
    require(date.fromisoformat(receipt["period_start"]) <= date.fromisoformat(receipt["period_end"]),
            "Invalid reporting period.")
    if receipt["source_as_of"] is not None:
        stamp = datetime.fromisoformat(receipt["source_as_of"].replace("Z", "+00:00"))
        require(stamp.utcoffset() is not None, "Effective source timestamp requires a time zone.")
        receipt["source_as_of"] = stamp.isoformat()
    return receipt


def xlsx_rows(raw):
    # openpyxl reads cells and timestamps. Restrict the input package before decompression.
    from openpyxl import load_workbook
    with ZipFile(io.BytesIO(raw)) as archive:
        parts = archive.infolist()
        require(len(parts) <= 12 and len(parts) == len(set(archive.namelist()))
                and all(PARTS.fullmatch(p.filename) for p in parts)
                and sum(p.file_size for p in parts) <= LIMIT * 4, "Unsupported workbook package.")
        for p in parts:
            body = archive.read(p)
            require(not re.search(rb'<!DOCTYPE|<!ENTITY|TargetMode\s*=\s*["\']External', body, re.I),
                    "External or unsupported workbook content.")
    book = load_workbook(io.BytesIO(raw), read_only=False, data_only=False, keep_links=False)
    try:
        require(len(book.worksheets) == 1 and not book.defined_names, "A single plain report sheet is required.")
        sheet = book.worksheets[0]
        require(sheet.sheet_state == "visible" and sheet.max_row <= 10001 and sheet.max_column <= 19
                and not any(item.hidden for item in sheet.row_dimensions.values())
                and not any(item.hidden for item in sheet.column_dimensions.values()), "Unexpected sheet layout.")
        for row in sheet.iter_rows():
            require(all(cell.data_type != "f" and not cell.hyperlink and not cell.comment for cell in row),
                    "Formula, hyperlink or annotation requires separate review.")
            yield tuple(cell.value for cell in row)
    finally:
        book.close()


def as_day(value):
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    for pattern in ("%d/%m/%Y", "%Y-%m-%d"):
        try:
            return datetime.strptime(str(value), pattern).date()
        except ValueError:
            pass
    raise IntakeError("Unrecognized reporting date.")


def inspect_file(path, receipt):
    with path.open("rb") as source:
        raw = source.read(LIMIT + 1)
    require(0 < len(raw) <= LIMIT, "File outside size limits.")
    require(hashlib.sha256(raw).hexdigest() == receipt["sha256"], "File SHA differs from the reviewed original.")
    kind = path.suffix.lower().lstrip(".")
    require(kind in MEDIA, "Expected an original .csv or .xlsx file.")
    if kind == "csv":
        stream = io.StringIO(raw.decode("utf-8-sig"), newline="")
        dialect = csv.Sniffer().sniff(stream.readline(), delimiters=";,\t")
        stream.seek(0)
        rows = csv.reader(stream, dialect, strict=True)
    else:
        rows = xlsx_rows(raw)
    report = receipt["report"]
    require(tuple(next(rows, ())) == HEADERS[report], "Header mismatch for the selected report.")
    date_columns = {0, 7} if report == "business-on-the-book" else {0}
    days = set()
    totals = 0
    for row in rows:
        require(len(row) == len(HEADERS[report]) and not totals, "Row width or total placement differs.")
        is_total = row[0] == "Total"
        if is_total:
            totals += 1
        else:
            day = as_day(row[0])
            require(day not in days, "Duplicate operating date.")
            days.add(day)
        for idx, cell in enumerate(row):
            if idx in date_columns:
                if is_total:
                    require(cell in ("Total", "", None), "Unexpected total-row label.")
                else:
                    as_day(cell)
            elif cell is not None and cell != "":
                value = str(cell).strip()
                require(len(value) <= 95 and NUMERIC.fullmatch(value)
                        and not re.match(r"^[+-]?[0-9]{13,}", value), "Unexpected aggregate measurement.")
    require(days and len(days) <= 10000, "No reporting dates or too many dates.")
    require(min(days).isoformat() == receipt["period_start"] and max(days).isoformat() == receipt["period_end"],
            "Observed reporting period differs from the receipt.")
    return raw, MEDIA[kind], len(days), totals


def source_key(receipt):
    return "native/" + receipt["report"] + "/" + receipt["origin_revision"]


def psql(command, variables):
    args = ["psql", "-X", "-w", "-qAt", "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=terse"]
    for key, value in variables.items():
        args.extend(["-v", key + "=" + str(value)])
    result = subprocess.run(args, input=command.encode(), stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    require(result.returncode == 0, "PostgreSQL operation failed. Verify the configured service, role and scope.")
    return result.stdout.decode().strip()


SCOPE = """select 1 from public.properties where id=:'prop'::uuid and org_id=:'org'::uuid"""
DB_START = "begin;\nset local role service_role;\n"


def archive(receipt, raw, media, daily, totals):
    variables = {"prop": receipt["property_id"], "org": receipt["organization_id"], "key": source_key(receipt),
                 "sha": receipt["sha256"], "stamp": receipt["source_as_of"] or "", "media": media,
                 "rows": daily + totals}
    proof = {"format": "toro-kross-rows-v1", "rows": [dict(receipt, daily_rows=daily, total_rows=totals)]}
    proof_bytes = json.dumps(proof, sort_keys=True, separators=(",", ":")).encode()
    variables["proofsha"] = hashlib.sha256(proof_bytes).hexdigest()
    command = DB_START + "create temporary table kross_file_input (body text, proof text) on commit drop;\n"
    command += "copy kross_file_input from stdin;\n" + base64.b64encode(raw).decode() + "\t"
    command += base64.b64encode(proof_bytes).decode() + "\n\\.\n"
    command += """
    insert into private.kross_recovery_objects(property_id,source_key,source_kind,media_type,source_as_of,record_count,contents)
    select :'prop',:'key','pms_original',:'media',nullif(:'stamp','')::timestamptz,:'rows'::int,decode(body,'base64')
    from kross_file_input where exists (""" + SCOPE + """) and encode(sha256(decode(body,'base64')),'hex')=:'sha'
    on conflict (property_id,source_key,digest_sha256) do nothing;
    create temporary table kross_file_match(ok boolean check(ok)) on commit drop;
    insert into kross_file_match values (exists (
      select 1 from private.kross_recovery_objects where property_id=:'prop' and source_key=:'key'
      and digest_sha256=decode(:'sha','hex') and source_kind='pms_original' and media_type=:'media'
      and source_as_of is not distinct from nullif(:'stamp','')::timestamptz and record_count=:'rows'::int
      and exists (""" + SCOPE + """)));
    insert into private.kross_recovery_objects(property_id,source_key,source_kind,media_type,source_as_of,record_count,contents)
    select :'prop',:'key'||'/proof','hotel_reference','application/json',nullif(:'stamp','')::timestamptz,1,decode(proof,'base64')
    from kross_file_input where encode(sha256(decode(proof,'base64')),'hex')=:'proofsha'
    on conflict (property_id,source_key,digest_sha256) do nothing;
    select count(*) from private.kross_recovery_objects where property_id=:'prop'
      and source_key=:'key'||'/proof' and digest_sha256=decode(:'proofsha','hex');
    commit;
    """
    require(psql(command, variables) == "1", "Missing archive receipt.")
    return [{"source_key": variables["key"], "sha256": variables["sha"]},
            {"source_key": variables["key"] + "/proof", "sha256": variables["proofsha"]}]


def restore(receipt, dest):
    variables = {"prop":receipt["property_id"], "org":receipt["organization_id"], "key":source_key(receipt),
                 "sha":receipt["sha256"]}
    result = psql(DB_START + """select replace(encode(contents,'base64'),chr(10),'')
        from private.kross_recovery_objects where property_id=:'prop' and source_key=:'key'
        and source_kind='pms_original' and digest_sha256=decode(:'sha','hex')
        and sha256(contents)=digest_sha256 and exists (""" + SCOPE + ");\ncommit;", variables)
    require(result, "No archived original for this property and receipt.")
    raw = base64.b64decode(result, validate=True)
    require(hashlib.sha256(raw).hexdigest() == receipt["sha256"], "Restored SHA mismatch.")
    with tempfile.NamedTemporaryFile(dir=dest.parent) as output:
        output.write(raw)
        output.flush()
        os.fsync(output.fileno())
        os.link(output.name, dest)  # Atomic and exclusive, including concurrent recovery.
    return {"restored_bytes": len(raw), "sha256": receipt["sha256"]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("inspect", "archive", "restore"))
    parser.add_argument("receipt", type=Path)
    parser.add_argument("path", type=Path, help="Original input or new private restore destination")
    args = parser.parse_args()
    try:
        receipt = read_receipt(args.receipt)
        if args.action == "restore":
            result = restore(receipt, args.path)
        else:
            raw, media, daily, totals = inspect_file(args.path, receipt)
            result = {"media_type": media, "bytes": len(raw), "daily_rows": daily, "total_rows": totals,
                      "sha256": receipt["sha256"]}
            if args.action == "archive":
                result["expected_sources"] = archive(receipt, raw, media, daily, totals)
        print(json.dumps(result))
    except IntakeError as exc:
        print(str(exc), file=sys.stderr)
        return 1
    except (ValueError, TypeError, KeyError, IndexError, OSError, ImportError, BadZipFile, ParseError, csv.Error):
        # Parser/database errors can include source data or workstation paths.
        print("Receipt, file, output or database validation failed. Check the runbook.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
