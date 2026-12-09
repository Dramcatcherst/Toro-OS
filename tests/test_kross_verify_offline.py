import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


CLI = Path(__file__).resolve().parents[1] / "scripts" / "kross_verify_offline.py"
PROPERTY = "00000000-0000-4000-8000-000000000001"


class OfflineRecovery(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        data = {
            "rows": (b'{"format":"toro-kross-rows-v1","rows":[{"demo":true}]}', 1, "hotel_mirror"),
            "checkpoint": (b'{"format":"toro-kross-communications-checkpoint-v1","templates":[]}', 0, "hotel_reference"),
            "original": (b"original\x00", 5, "pms_original"),
        }
        self.entries = []
        for key, (raw, rows, kind) in data.items():
            (self.root / key).write_bytes(raw)
            self.entries.append({"key": key, "rows": rows, "kind": kind, "bytes": len(raw),
                                 "sha256": hashlib.sha256(raw).hexdigest()})
        self.pin()

    def pin(self):
        raw = json.dumps({"format": "toro-kross-manifest-v1", "property_id": PROPERTY,
                          "entries": self.entries}).encode()
        self.manifest = self.root / "manifest.json"
        self.manifest.write_bytes(raw)
        self.sha = hashlib.sha256(raw).hexdigest()

    def check(self, *keys, complete=False, prop=PROPERTY):
        args = [sys.executable, str(CLI), "--manifest", str(self.manifest),
                "--sha256", self.sha, "--property", prop]
        for key in keys:
            args.extend(("--object", key, str(self.root / key)))
        return subprocess.run(args + (["--complete"] if complete else []), capture_output=True, text=True)

    def test_partial_and_complete(self):
        partial = self.check("rows")
        self.assertEqual(partial.returncode, 0)
        self.assertEqual(json.loads(partial.stdout)["pendientes"], 2)
        self.assertEqual(self.check("rows", complete=True).returncode, 1)
        result = self.check("rows", "checkpoint", "original", complete=True)
        self.assertEqual(result.returncode, 0)
        receipt = json.loads(result.stdout)
        self.assertEqual((receipt["cobertura"], receipt["filas_recontadas"], receipt["originales_solo_bytes"]),
                         ("completa", 1, 1))

    def test_wrong_property_or_pin(self):
        other = "00000000-0000-4000-8000-000000000002"
        self.assertEqual(self.check("rows", prop=other).returncode, 2)
        self.manifest.write_bytes(self.manifest.read_bytes() + b" ")
        self.assertEqual(self.check("rows").returncode, 2)

    def test_tampering_and_wrong_row_count(self):
        path = self.root / "rows"
        original = path.read_bytes()
        path.write_bytes(original.replace(b"demo", b"FAKE"))
        self.assertEqual(self.check("rows").returncode, 2)
        path.write_bytes(original)
        self.entries[0]["rows"] += 1
        self.pin()
        self.assertEqual(self.check("rows").returncode, 2)

    def test_repeated_unknown_or_missing_objects(self):
        self.assertEqual(self.check("rows", "rows").returncode, 2)
        self.assertEqual(self.check("unknown").returncode, 2)
        (self.root / "rows").unlink()
        self.assertEqual(self.check("rows").returncode, 2)
        self.entries.append(self.entries[0])
        self.pin()
        self.assertEqual(self.check("checkpoint").returncode, 2)
