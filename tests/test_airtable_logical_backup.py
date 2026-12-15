import hashlib
import json
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile
import unittest
import warnings
import zipfile


SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "airtable_logical_backup.py"
BASE = "app00000000000001"
FULL = "tbl00000000000001"
EMPTY = "tbl00000000000002"
TITLE = "fld00000000000001"
CHOICES = "fld00000000000002"
ROW = "rec00000000000001"


def write_json(path, document):
    path.write_text(json.dumps(document, ensure_ascii=False), encoding="utf-8")


def synthetic_table(table_id, index):
    primary = TITLE if table_id == FULL else "fld00000000000003"
    fields = [{"id": primary, "name": "Título", "type": "singleLineText"}]
    rows = []
    if table_id == FULL:
        fields.append({"id": CHOICES, "name": "Opciones", "type": "multipleSelects"})
        rows.append({
            "id": ROW, "createdTime": "2026-10-29T20:00:00Z",
            "cellValuesByFieldId": {
                TITLE: 'Prueba "ñ"\nDos líneas',
                CHOICES: [{"id": "sel00000000000001", "name": "Verde", "color": "greenLight2"}],
            },
        })
    return {
        "table": {"id": table_id, "name": f"Prueba {index}", "fields": fields,
                  "primaryFieldId": primary},
        "detail": {"tableId": table_id, "fields": [{"id": f["id"], "type": f["type"]} for f in fields]},
        "views": [{"id": f"viw{index:014d}", "baseId": BASE, "tableId": table_id,
                   "name": "Vista de prueba", "type": "grid", "configuration": {"visibleFieldIds": [primary]}}],
        "records": rows,
    }


class AirtableLogicalBackup(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.source = self.root / "source"
        self.source.mkdir()
        self.base = {"id": BASE, "name": "Base sintética", "surfaces": {"interfaces": []}}
        write_json(self.source / "base.json", self.base)
        self.tables = {key: synthetic_table(key, i) for i, key in enumerate((FULL, EMPTY), 1)}
        for key, document in self.tables.items():
            write_json(self.source / f"{key}.json", document)
        self.catalog = self.root / "catalog.json"
        write_json(self.catalog, {"tables": [item["table"] for item in self.tables.values()]})
        self.archive = self.root / "capture.zip"
        self.database = self.root / "restored.sqlite"

    def cli(self, *args, ok=True):
        result = subprocess.run([sys.executable, str(SCRIPT), *map(str, args)],
                                capture_output=True, text=True, check=False)
        if ok:
            self.assertEqual(result.returncode, 0, result.stderr + result.stdout)
        else:
            self.assertNotEqual(result.returncode, 0)

    def pack(self, ok=True):
        self.cli("pack", self.source, self.archive, "--catalog", self.catalog, ok=ok)

    def test_restore_preserves_empty_table_views_and_complex_record(self):
        (self.source / "unrelated.txt").write_text("unrelated", encoding="utf-8")
        self.pack()
        with zipfile.ZipFile(self.archive) as archive:
            self.assertEqual(set(archive.namelist()),
                             {"base.json", "manifest.json", f"{FULL}.json", f"{EMPTY}.json"})
        pin = hashlib.sha256(self.archive.read_bytes()).hexdigest()
        self.cli("verify", self.archive, "--sha256", pin)
        self.cli("restore", self.archive, self.database, "--sha256", pin)
        with sqlite3.connect(f"{self.database.as_uri()}?mode=ro", uri=True) as db:
            self.assertEqual(db.execute("pragma integrity_check").fetchone(), ("ok",))
            (base_payload,) = db.execute("select payload_json from base").fetchone()
            self.assertEqual(json.loads(base_payload), self.base)
            schemas = {key: json.loads(data) for key, data in db.execute(
                "select table_id, payload_json from table_schemas")}
            for key in (FULL, EMPTY):
                self.assertEqual(schemas[key], {k: self.tables[key][k] for k in ("table", "detail")})
            views = {key: json.loads(data) for key, data in db.execute("select table_id, payload_json from views")}
            self.assertEqual(views, {key: table["views"][0] for key, table in self.tables.items()})
            restored = db.execute("select table_id, record_id, payload_json from records").fetchall()
        self.assertEqual(len(restored), 1)
        self.assertEqual(restored[0][:2], (FULL, ROW))
        self.assertEqual(json.loads(restored[0][2]), self.tables[FULL]["records"][0])

    def test_refuses_existing_output_and_bad_external_digest(self):
        self.archive.write_bytes(b"existing")
        self.pack(ok=False)
        self.assertEqual(self.archive.read_bytes(), b"existing")
        self.archive.unlink()
        self.pack()
        self.cli("restore", self.archive, self.database, "--sha256", "0" * 64, ok=False)
        self.assertFalse(self.database.exists())
        self.database.write_bytes(b"keep")
        self.cli("restore", self.archive, self.database, ok=False)
        self.assertEqual(self.database.read_bytes(), b"keep")

    def test_tampered_missing_extra_and_duplicate_members(self):
        self.pack()
        with zipfile.ZipFile(self.archive) as archive:
            original = [(name, archive.read(name)) for name in archive.namelist()]
        full_name = f"{FULL}.json"
        empty_name = f"{EMPTY}.json"
        changed = json.loads(dict(original)[full_name])
        changed["records"][0]["cellValuesByFieldId"][TITLE] = "Cambiado"
        cases = {
            "edited": [(n, json.dumps(changed).encode() if n == full_name else b) for n, b in original],
            "missing": [(n, b) for n, b in original if n != empty_name],
            "extra": original + [("unexpected.json", b"{}")],
            "repeated": original + [(empty_name, dict(original)[empty_name])],
        }
        for name, members in cases.items():
            with self.subTest(name=name):
                bad = self.root / f"{name}.zip"
                with warnings.catch_warnings(), zipfile.ZipFile(bad, "w") as rebuilt:
                    warnings.filterwarnings("ignore", "Duplicate name:", UserWarning)
                    for member, payload in members:
                        rebuilt.writestr(member, payload)
                self.cli("restore", bad, self.database, ok=False)
                self.assertFalse(self.database.exists())

    def test_rejects_duplicate_record_and_unknown_field(self):
        path = self.source / f"{FULL}.json"
        for cause in ("duplicate_record", "unknown_field"):
            with self.subTest(cause=cause):
                table = synthetic_table(FULL, 1)
                if cause == "duplicate_record":
                    table["records"].append(table["records"][0])
                else:
                    table["records"][0]["cellValuesByFieldId"]["fld00000000000099"] = "inexistente"
                write_json(path, table)
                self.pack(ok=False)
                self.assertFalse(self.archive.exists())

    def test_rejects_partial_capture_against_catalog(self):
        (self.source / f"{EMPTY}.json").unlink()
        self.pack(ok=False)
        self.assertFalse(self.archive.exists())

    def test_repeated_pack_is_reproducible_and_foreign_catalog_is_rejected(self):
        self.pack()
        first = self.archive.read_bytes()
        self.archive.unlink()
        self.pack()
        self.assertEqual(self.archive.read_bytes(), first)
        self.archive.unlink()
        write_json(self.catalog, {"baseId": "app00000000000002", "tables": list(self.tables)})
        self.pack(ok=False)
        self.assertFalse(self.archive.exists())
