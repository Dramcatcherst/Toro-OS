import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import zipfile


SCRIPT = Path(__file__).resolve().parents[1] / "scripts/comms/verify_backup_zip.py"
BLOCK = 4 * 1024 * 1024


class BackupZipTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name) / "private-name.zip"
        with zipfile.ZipFile(self.path, "w") as archive:
            archive.writestr("private-dir/", "")
            archive.writestr("private-dir/private-entry", b"A" * BLOCK + b"private-text")

    def run_check(self, *args):
        data = self.path.read_bytes()
        sha = hashlib.sha256(data).hexdigest()
        blocks = [hashlib.sha256(data[i:i + BLOCK]).digest() for i in range(0, len(data), BLOCK)]
        provider_hash = hashlib.sha256(b"".join(blocks)).hexdigest()
        command = [sys.executable, str(SCRIPT), str(self.path), "--bytes", str(len(data)),
                   "--sha256", sha, "--dropbox-hash", provider_hash, "--entries", "2", *args]
        run = subprocess.run(command, capture_output=True, text=True, check=False)
        self.assertNotIn("private-", run.stdout + run.stderr)
        self.assertEqual(run.stderr, "")
        return run.returncode, json.loads(run.stdout)

    def test_matching_multiblock_copy(self):
        code, receipt = self.run_check()
        self.assertEqual(code, 0)
        self.assertEqual((receipt["entries"], receipt["files"]), (2, 1))
        self.assertTrue(receipt["dropbox_hash_checked"])
        self.assertEqual(list(self.path.parent.iterdir()), [self.path])

    def test_rejects_other_copy_or_scope(self):
        for arg, value, reason in [("--bytes", "12", "size_mismatch"),
                                   ("--sha256", "0" * 64, "sha256_mismatch"),
                                   ("--dropbox-hash", "0" * 64, "dropbox_content_hash_mismatch"),
                                   ("--entries", "1", "entry_count_mismatch")]:
            with self.subTest(arg=arg):
                code, receipt = self.run_check(arg, value)
                self.assertEqual((code, receipt["reason"]), (1, reason))

    def test_corrupt_member_fails_even_with_matching_archive_hashes(self):
        original = self.path.read_bytes()
        self.path.write_bytes(original.replace(b"private-text", b"private-fail", 1))
        code, receipt = self.run_check()
        self.assertEqual((code, receipt["reason"]), (1, "unreadable_archive"))

    def test_methods_with_unbounded_internal_buffers_return_private_receipt(self):
        for method in (zipfile.ZIP_LZMA, zipfile.ZIP_BZIP2):
            with self.subTest(method=method):
                with zipfile.ZipFile(self.path, "w", compression=method) as archive:
                    archive.writestr("private-entry", "private-text")
                code, receipt = self.run_check("--entries", "1")
                self.assertEqual((code, receipt["reason"]), (1, "unsupported_compression"))

    def split_check(self, change=lambda doc: None, member="private-entry"):
        data = self.path.read_bytes()
        parts = []
        for i, chunk in enumerate((data[:17], data[17:-23], data[-23:]), 1):
            name = f"{self.path.name}.part{i:03d}"
            self.path.with_name(name).write_bytes(chunk)
            parts.append(dict(remote_filename=name, part=i, bytes=len(chunk),
                              sha256=hashlib.sha256(chunk).hexdigest()))
        doc = dict(schema_version=1, archive_filename=self.path.name, archive_bytes=len(data),
                   archive_sha256=hashlib.sha256(data).hexdigest(), parts=parts)
        change(doc)
        manifest = self.path.with_suffix(".json")
        manifest.write_text(json.dumps(doc))
        return self.run_check("--parts-manifest", str(manifest), "--require-member", member)

    def test_split_crosses_headers_and_provider_blocks(self):
        code, receipt = self.split_check()
        self.assertEqual(code, 0)
        self.assertEqual(receipt["parts_checked"], 3)
        self.assertTrue(receipt["member_checked"])

    def test_split_fails_closed(self):
        for field, value in [("remote_filename", "../private-file"), ("bytes", 0),
                             ("sha256", "0" * 64), ("part", 2)]:
            with self.subTest(field=field):
                code, _ = self.split_check(lambda d: d["parts"][0].update({field: value}))
                self.assertEqual(code, 1)
        self.assertEqual(self.split_check(member="not-found")[0], 1)
        self.assertEqual(self.split_check(lambda d: d["parts"].reverse())[0], 1)
        self.assertEqual(self.split_check(lambda d: d["parts"].pop())[0], 1)

    def test_split_duplicate_basename_is_ambiguous(self):
        with zipfile.ZipFile(self.path, "w") as archive:
            archive.writestr("a/private-entry", "a")
            archive.writestr("b/private-entry", "b")
        self.assertEqual(self.split_check()[1]["reason"], "member_not_unique_or_empty")
