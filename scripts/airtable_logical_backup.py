"""Pack an Airtable logical export or rehearse its recovery in a private SQLite file.

The input directory contains base.json and one tbl<ID>.json per table, including
empty tables. Each table document contains table, detail, views and records from
the source connector. Use pack INPUT ARCHIVE --catalog INVENTORY, retain the
reported sha256 in separate custody, then restore ARCHIVE OUTPUT --sha256 PIN.
The catalog may be a list of table IDs or the native list_tables response with
an optional baseId. It must come from an independently completed enumeration.
Only these named members are archived. Attachment URLs,
permissions, provider revision history and live automations are not restored by
this logical archive. Preserve attachment bytes separately if they are required.
"""

import argparse
from collections import Counter
from contextlib import contextmanager
import hashlib
import hmac
import json
import os
from pathlib import Path
import re
import sqlite3
import sys
import tempfile
import zipfile


FORMAT = "toro-airtable-logical-v1"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def unique_object(pairs):
    obj = {}
    for key, value in pairs:
        require(key not in obj, "Clave de objeto JSON repetida.")
        obj[key] = value
    return obj


def decode(blob):
    return json.loads(blob, object_pairs_hook=unique_object)


def encode(data):
    return json.dumps(data, sort_keys=True, separators=(",", ":"), ensure_ascii=False, allow_nan=False)


def digest(blob):
    return hashlib.sha256(blob).hexdigest()


def stream_digest(stream):
    h = hashlib.sha256()
    while chunk := stream.read(1024 * 1024):
        h.update(chunk)
    return h.hexdigest()


def write_zip_entry(archive, name, blob):
    # Export timestamps live in the payload. Fixed member metadata makes retries identical.
    info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
    info.compress_type = zipfile.ZIP_DEFLATED
    info.create_system = 3
    info.external_attr = 0o600 << 16
    archive.writestr(info, blob)


def native_id(value, prefix):
    require(isinstance(value, str) and re.fullmatch(prefix + r"[A-Za-z0-9]{14}", value),
            "Identificador Airtable no válido.")
    return value


def indexed(items, prefix):
    require(isinstance(items, list), "La colección debe contener una lista.")
    result = {}
    for item in items:
        require(isinstance(item, dict), "Elemento de colección no válido.")
        key = native_id(item.get("id"), prefix)
        require(key not in result, "Identificador repetido en la colección.")
        result[key] = item
    return result


def table_counts(doc, key, base_id):
    require(isinstance(doc, dict) and all(k in doc for k in ("table", "detail", "views", "records")),
            "Documento de tabla incompleto.")
    table, detail = doc["table"], doc["detail"]
    require(isinstance(table, dict) and isinstance(detail, dict)
            and table.get("id") == key and detail.get("tableId") == key,
            "La tabla no coincide con su archivo o su detalle.")
    fields = indexed(table.get("fields"), "fld")
    details = indexed(detail.get("fields"), "fld")
    require(table.get("primaryFieldId") in fields and fields.keys() == details.keys(),
            "Catálogo de campos o campo primario incoherente.")
    for fid, field in fields.items():
        require(isinstance(field.get("name"), str) and isinstance(field.get("type"), str)
                and field["type"] == details[fid].get("type"), "Tipo o nombre de campo incoherente.")
    views = indexed(doc["views"], "viw")
    for v in views.values():
        require(v.get("tableId", key) == key and v.get("baseId", base_id) == base_id,
                "Vista de otra base o tabla.")
    rows = indexed(doc["records"], "rec")
    for r in rows.values():
        cells = r.get("cellValuesByFieldId")
        require(isinstance(cells, dict) and cells.keys() <= fields.keys(),
                "La fila contiene una celda desconocida o carece de proyección.")
    return {"tables": 1, "fields": len(fields), "views": len(views), "records": len(rows)}


def catalog_ids(path, base_id):
    value = decode(path.read_bytes())
    if isinstance(value, dict):
        require(value.get("baseId", base_id) == base_id, "El catálogo corresponde a otra base.")
        value = value.get("tables")
    require(isinstance(value, list), "El catálogo necesita una lista de tablas.")
    keys = [native_id(x.get("id") if isinstance(x, dict) else x, "tbl") for x in value]
    require(len(keys) == len(set(keys)), "Tabla repetida en el catálogo independiente.")
    return set(keys)


@contextmanager
def temporary_output(parent):
    fd, name = tempfile.mkstemp(prefix=".toro-airtable-", dir=parent)
    os.close(fd)
    path = Path(name)
    try:
        yield path
    finally:
        path.unlink(missing_ok=True)


def publish(staged, target):
    # An exclusive hard link publishes complete, already-verified bytes in one step.
    os.link(staged, target)


def pack(directory, output, catalog=None):
    require(not output.exists(), "La salida ya existe.")
    base_file = directory / "base.json"
    require(base_file.is_file() and not base_file.is_symlink(), "base.json no es un archivo regular.")
    base = decode(base_file.read_bytes())
    require(isinstance(base, dict), "base.json debe ser un objeto.")
    base_id = native_id(base.get("id"), "app")
    tables = sorted(directory.glob("tbl*.json"))
    keys = {native_id(p.stem, "tbl") for p in tables}
    if catalog:
        require(keys == catalog_ids(catalog, base_id), "La captura difiere del catálogo de tablas esperado.")
    hashes = {}
    totals = Counter(tables=0, fields=0, views=0, records=0)
    with temporary_output(output.parent) as staged:
        with zipfile.ZipFile(staged, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            def write_member(name, data):
                blob = encode(data).encode("utf-8")
                write_zip_entry(archive, name, blob)
                hashes[name] = digest(blob)
            write_member("base.json", base)
            for path in tables:
                require(path.is_file() and not path.is_symlink(), "Entrada de tabla no regular.")
                doc = decode(path.read_bytes())
                totals.update(table_counts(doc, path.stem, base_id))
                write_member(path.name, doc)
            manifest = {"format": FORMAT, "base_id": base_id, "members": hashes,
                        "totals": dict(totals), "catalog_checked": catalog is not None}
            write_zip_entry(archive, "manifest.json", encode(manifest).encode("utf-8"))
        with zipfile.ZipFile(staged) as archive:
            require(archive.testzip() is None, "Falló el CRC del archivo generado.")
        with staged.open("rb") as packed:
            sha = stream_digest(packed)
        publish(staged, output)
    return {"sha256": sha, **dict(totals), "catalog_checked": catalog is not None}


SCHEMA = """
CREATE TABLE base (base_id TEXT PRIMARY KEY, payload_json TEXT NOT NULL);
CREATE TABLE table_schemas (table_id TEXT PRIMARY KEY, payload_json TEXT NOT NULL);
CREATE TABLE views (table_id TEXT NOT NULL REFERENCES table_schemas, ordinal INTEGER NOT NULL,
    view_id TEXT NOT NULL, payload_json TEXT NOT NULL, PRIMARY KEY(table_id,view_id), UNIQUE(table_id,ordinal));
CREATE TABLE records (table_id TEXT NOT NULL REFERENCES table_schemas, ordinal INTEGER NOT NULL,
    record_id TEXT NOT NULL, payload_json TEXT NOT NULL, PRIMARY KEY(table_id,record_id), UNIQUE(table_id,ordinal));
"""


def checked_manifest(archive):
    names = archive.namelist()
    require(len(names) == len(set(names)) and "manifest.json" in names, "ZIP duplicado o sin manifiesto.")
    manifest = decode(archive.read("manifest.json"))
    require(isinstance(manifest, dict) and manifest.get("format") == FORMAT, "Formato desconocido.")
    native_id(manifest.get("base_id"), "app")
    members = manifest.get("members")
    require(isinstance(members, dict) and "base.json" in members
            and set(names) == set(members) | {"manifest.json"} and "manifest.json" not in members,
            "Entradas del ZIP y del manifiesto no coinciden.")
    for name, sha in members.items():
        require(name == "base.json" or re.fullmatch(r"tbl[A-Za-z0-9]{14}\.json", name),
                "Nombre de entrada no permitido.")
        require(isinstance(sha, str) and re.fullmatch(r"[a-f0-9]{64}", sha), "Huella no válida.")
    require(isinstance(manifest.get("catalog_checked"), bool), "Falta estado del cotejo del catálogo.")
    return manifest


def read_member(archive, name, sha):
    blob = archive.read(name)
    require(hmac.compare_digest(digest(blob), sha), "El contenido difiere del manifiesto.")
    return decode(blob)


def build_database(archive, manifest, path):
    base_id = manifest["base_id"]
    totals = Counter(tables=0, fields=0, views=0, records=0)
    db = sqlite3.connect(path)
    try:
        db.execute("PRAGMA foreign_keys=ON")
        db.executescript(SCHEMA)
        with db:
            for name, sha in sorted(manifest["members"].items()):
                doc = read_member(archive, name, sha)
                if name == "base.json":
                    require(isinstance(doc, dict) and doc.get("id") == base_id, "Base incorrecta.")
                    db.execute("INSERT INTO base VALUES (?,?)", (base_id, encode(doc)))
                    continue
                key = name[:-5]
                totals.update(table_counts(doc, key, base_id))
                metadata = {k: v for k, v in doc.items() if k not in ("views", "records")}
                db.execute("INSERT INTO table_schemas VALUES (?,?)", (key, encode(metadata)))
                for coll, statement in (("views", "INSERT INTO views VALUES (?,?,?,?)"),
                                        ("records", "INSERT INTO records VALUES (?,?,?,?)")):
                    db.executemany(statement, ((key, i, x["id"], encode(x)) for i, x in enumerate(doc[coll])))
        require(dict(totals) == manifest.get("totals"), "Los totales restaurados difieren del manifiesto.")
    finally:
        db.close()


def check_database(path, manifest):
    db = sqlite3.connect(path.resolve().as_uri() + "?mode=ro", uri=True)
    try:
        require(db.execute("PRAGMA integrity_check").fetchall() == [("ok",)], "Fallo de integridad SQLite.")
        require(not db.execute("PRAGMA foreign_key_check").fetchall(), "Relación inválida en SQLite.")
        base = db.execute("SELECT payload_json FROM base WHERE base_id=?", (manifest["base_id"],)).fetchone()
        require(base is not None, "Falta la base restaurada.")
        hashes = {"base.json": digest(base[0].encode("utf-8"))}
        for key, schema in db.execute("SELECT table_id,payload_json FROM table_schemas"):
            doc = decode(schema)
            for coll, select in (("views", "SELECT payload_json FROM views WHERE table_id=? ORDER BY ordinal"),
                                 ("records", "SELECT payload_json FROM records WHERE table_id=? ORDER BY ordinal")):
                doc[coll] = [decode(row[0]) for row in db.execute(select, (key,))]
            hashes[key + ".json"] = digest(encode(doc).encode("utf-8"))
        require(hashes == manifest["members"], "La relectura de SQLite difiere del respaldo.")
    finally:
        db.close()


def restore(source, output=None, expected_sha=None):
    if output:
        require(not output.exists(), "La salida ya existe.")
    # Use the same open file for the independent fingerprint and all member reads.
    with source.open("rb") as f:
        sha = stream_digest(f)
        if expected_sha is not None:
            require(hmac.compare_digest(expected_sha.lower(), sha), "El ZIP difiere de la huella externa.")
        with zipfile.ZipFile(f) as archive, temporary_output(output.parent if output else None) as staged:
            manifest = checked_manifest(archive)
            build_database(archive, manifest, staged)
            check_database(staged, manifest)
            if output:
                publish(staged, output)
    return {"sha256": sha, "sqlite_readback": True, "catalog_checked": manifest["catalog_checked"],
            **manifest["totals"]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    packer = commands.add_parser("pack")
    packer.add_argument("directory", type=Path)
    packer.add_argument("output", type=Path)
    packer.add_argument("--catalog", type=Path, help="Independent list_tables_for_base JSON or list of IDs.")
    for action in ("verify", "restore"):
        sub = commands.add_parser(action)
        sub.add_argument("source", type=Path)
        if action == "restore":
            sub.add_argument("output", type=Path)
        sub.add_argument("--sha256", help="Expected checksum of the entire ZIP from separate evidence.")
    args = parser.parse_args()
    try:
        if args.command == "pack":
            result = pack(args.directory, args.output, args.catalog)
        else:
            result = restore(args.source, getattr(args, "output", None), args.sha256)
    except (OSError, ValueError, sqlite3.Error, zipfile.BadZipFile) as error:
        parser.exit(2, f"{error}\n")
    print(encode(result))


if __name__ == "__main__":
    main()
