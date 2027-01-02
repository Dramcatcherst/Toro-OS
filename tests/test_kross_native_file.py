"""Disposable synthetic reports only. The optional database check requires its dedicated CI fixture."""
import concurrent.futures
from datetime import date
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from openpyxl import Workbook

MODULE = Path(__file__).resolve().parents[1] / "scripts" / "kross_native_file.py"
SPEC = importlib.util.spec_from_file_location("kross_native_file", MODULE)
native = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(native)
PROP = "00000000-0000-4000-8000-000000000101"
ORG = "00000000-0000-4000-8000-000000000202"


class NativeReport(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.directory = Path(temp.name)
        self.csv = self.directory / "synthetic.csv"
        self.book = self.directory / "synthetic.xlsx"
        self.columns = native.HEADERS["occupancy-daily"]
        self.row = ["08/12/2026", "0", "2", "0", "2", "1", "0", "1"]
        self.csv.write_bytes((";".join(self.columns) + "\r\n" + ";".join(self.row) + "\r\n").encode("utf-8-sig"))
        wb = Workbook()
        wb.active.append(self.columns)
        wb.active.append([date(2026, 12, 8), 0, 2, 0, 2, 1, 0, 1])
        wb.save(self.book)
        wb.close()

    def receipt(self, source):
        return {"property_id": PROP, "organization_id": ORG, "origin_revision": "synthetic-" + hashlib.sha256(source.read_bytes()).hexdigest()[:20],
                "sha256": hashlib.sha256(source.read_bytes()).hexdigest(), "source_as_of": None,
                "report":"occupancy-daily", "period_start":"2026-12-08", "period_end":"2026-12-08",
                "reviewed_native_aggregate":True}

    def test_both_file_types_and_rejected_inputs(self):
        for f in [self.book, self.csv]:
            raw, media, days, totals = native.inspect_file(f, self.receipt(f))
            self.assertEqual((raw, days, totals), (f.read_bytes(), 1, 0))
        receipt = self.receipt(self.csv)
        self.csv.write_bytes(self.csv.read_bytes() + b"text")
        with self.assertRaisesRegex(ValueError, "SHA"):
            native.inspect_file(self.csv, receipt)
        for bad in ["extra note", "=1+1", "0000000000000001"]:
            self.csv.write_text(";".join(self.columns) + "\n" + ";".join(self.row[:-1] + [bad]) + "\n")
            with self.assertRaisesRegex(ValueError, "aggregate"):
                native.inspect_file(self.csv, self.receipt(self.csv))
        wb = Workbook()
        wb.active.append(self.columns)
        wb.active.append(self.row)
        wb.create_sheet("other").sheet_state = "hidden"
        wb.save(self.book)
        wb.close()
        with self.assertRaises(ValueError):
            native.inspect_file(self.book, self.receipt(self.book))

    def test_receipt_requires_revision_scope_and_attestation(self):
        p = self.directory / "receipt.json"
        r = self.receipt(self.csv)
        p.write_text(json.dumps(r))
        self.assertEqual(native.read_receipt(p), r)
        for field, bad in [("source_as_of","2026-12-08T01:00:00"), ("reviewed_native_aggregate",False),
                           ("origin_revision","../wrong"), ("sha256","x"), ("period_start", "2026-12-09")]:
            p.write_text(json.dumps(dict(r, **{field:bad})))
            with self.assertRaises(ValueError):
                native.read_receipt(p)

    @unittest.skipUnless(os.environ.get("KROSS_TEST_DATABASE") == "disposable", "Opt in to the isolated fixture")
    def test_manifest_shape_and_receipt_count(self):
        # Store only synthetic objects in the same disposable fixture as the CSV/XLSX test.
        def store(key, body, rows):
            raw = json.dumps(body, sort_keys=True).encode()
            sha = native.psql(native.DB_START + """
                insert into private.kross_recovery_objects
                    (property_id,source_key,source_kind,media_type,record_count,contents)
                values (:'prop',:'key','hotel_reference','application/json',nullif(:'rows','')::int,decode(:'hex','hex'))
                on conflict do nothing;
                select encode(digest_sha256,'hex') from private.kross_recovery_objects
                where property_id=:'prop' and source_key=:'key' and contents=decode(:'hex','hex');
                commit;""", {"prop": PROP, "key": key, "rows": "" if rows is None else rows, "hex": raw.hex()})
            self.assertEqual(sha, hashlib.sha256(raw).hexdigest())
            return dict(key=key, sha256=sha, bytes=len(raw), rows=rows, kind="hotel_reference", source_as_of=None)

        good = store("qa/empty", {"format": "toro-kross-rows-v1", "rows": []}, 0)
        unknown = store("qa/unknown", {"format": "unknown"}, None)
        seal = (MODULE.parent / "kross-recovery-seal.sql").read_text()
        receipt = json.dumps([dict(source_key=entry["key"], sha256=entry["sha256"]) for entry in (good, unknown)])
        self.assertEqual(native.psql(native.DB_START + seal + "\ncommit;",
                                     {"property_id": PROP, "expected_sources": receipt}), "||f")

        def verify(entries, count):
            body = dict(format="toro-kross-manifest-v1", property_id=PROP, entries=entries)
            manifest = store("manifest/verified-inputs-v1", body, count)
            result = subprocess.run(["psql", "-X", "-w", "-qAt", "-v", "ON_ERROR_STOP=1",
                                     "-v", "property_id=" + PROP, "-v", "manifest_sha256=" + manifest["sha256"],
                                     "-c", "set role service_role", "-f", str(MODULE.parent / "kross-recovery-verify.sql")],
                                    text=True, capture_output=True)
            return result

        valid = verify([good], 1)
        self.assertEqual(valid.returncode, 0, valid.stderr)
        self.assertEqual(valid.stdout.strip(), f"1|t|{good['bytes']}|0")
        cases = [([good, good], 2), ([unknown], 1), ([dict(good, rows="0")], 1),
                 ([dict(good, bytes=str(good["bytes"]))], 1), ([dict(good, extra="distinct-receipt")], 2)]
        for entries, count in cases:
            with self.subTest(entries=entries, count=count):
                result = verify(entries, count)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("Recovery manifest missing, incorrect, or incomplete", result.stderr)

    @unittest.skipUnless(os.environ.get("KROSS_TEST_DATABASE") == "disposable", "Opt in to the isolated fixture")
    def test_database_insert_concurrent_replay_and_exact_restore(self):
        for f in [self.book, self.csv]:
            receipt = self.receipt(f)
            raw, media, days, totals = native.inspect_file(f, receipt)
            def archive():
                return native.archive(receipt, raw, media, days, totals)
            with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
                first, repeat = pool.map(lambda _: archive(), range(2))
            self.assertEqual(first, repeat)
            self.assertEqual(first, archive())
            dest = self.directory / ("restored" + f.suffix)
            native.restore(receipt, dest)
            self.assertEqual(dest.read_bytes(), raw)
            self.assertEqual(dest.stat().st_mode & 0o777, 0o600)
            with self.assertRaises(FileExistsError):
                native.restore(receipt, dest)
            other = dict(receipt, organization_id="00000000-0000-4000-8000-000000000999")
            with self.assertRaises(ValueError):
                native.archive(other, raw, media, days, totals)
            with self.assertRaises(ValueError):
                native.restore(other, self.directory / "wrong-scope")
            another = dict(receipt, source_as_of="2026-12-08T00:00:00+00:00")
            with self.assertRaises(ValueError):
                native.archive(another, raw, media, days, totals)
            self.assertEqual(native.psql(native.DB_START + """select count(*) from private.kross_recovery_objects
                where property_id=:'prop' and (source_key=:'key' or source_key=:'key'||'/proof');commit;""",
                {"prop":PROP,"key":native.source_key(receipt)}), "2")
