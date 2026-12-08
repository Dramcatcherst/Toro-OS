import csv
import hashlib
import io
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from pms_reservation_roundtrip import COLUMNS, rehearse


class Portability(unittest.TestCase):
    scope = ("empresa-prueba", "hotel-prueba", "pms-demo")
    row = (*scope, "00042", "2026-09-01", "2026-09-03", "En revisión",
           'Origen, "web"', "2026-09-07T17:30:00Z")

    def csv_bytes(self, *rows):
        stream = io.StringIO(newline="")
        writer = csv.writer(stream, quoting=csv.QUOTE_ALL, lineterminator="\n")
        writer.writerow(COLUMNS)
        writer.writerows(rows)
        return stream.getvalue().encode()

    def run_file(self, *rows, scope=None):
        raw = self.csv_bytes(*rows)
        return rehearse(raw, hashlib.sha256(raw).hexdigest(), scope or self.scope)

    def test_roundtrip_preserves_id_labels_and_escaping(self):
        result = self.run_file(self.row)
        self.assertEqual(result["sha256_origen"], result["sha256_reexportacion"])
        self.assertEqual((result["filas_releidas"], result["nuevas_en_repeticion"]), (1, 0))

    def test_duplicate_source_id_and_scope_are_rejected(self):
        with self.assertRaisesRegex(ValueError, "duplicada"):
            self.run_file(self.row, self.row)
        with self.assertRaisesRegex(ValueError, "ámbito"):
            self.run_file(self.row, scope=("empresa-prueba", "otro-hotel", "pms-demo"))

    def test_partial_row_range_timestamp_and_pin(self):
        for row in (self.row[:-1], (*self.row[:5], self.row[4], *self.row[6:]),
                    (*self.row[:-1], "2026-09-07")):
            with self.subTest(row=row), self.assertRaises(ValueError):
                self.run_file(row)
        with self.assertRaisesRegex(ValueError, "huella"):
            rehearse(self.csv_bytes(self.row), "0" * 64, self.scope)
