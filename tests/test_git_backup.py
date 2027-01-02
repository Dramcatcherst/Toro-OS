import hashlib
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

from scripts.git_backup import backup, git, refs, verify


class TestBackup(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.root = Path(self.folder.name).resolve()
        self.source = self.root / "repo"
        self.target = self.root / "copy.bundle"
        git(self.root, "init", "-q", "-b", "main", "repo")
        (self.source / "sample").write_text("fixture", encoding="utf-8")
        git(self.source, "add", "sample")
        git(self.source, "-c", "user.name=QA", "-c", "user.email=qa@example.invalid",
            "commit", "-qm", "fixture")
        git(self.source, "branch", "pending")
        git(self.source, "tag", "before")
        git(self.source, "update-ref", "refs/pull/9/head", "HEAD")

    def test_offline_restore(self):
        git(self.root, "clone", "--mirror", "--no-local", str(self.source), "mirror")
        mirror = self.root / "mirror"
        expected = refs(mirror)
        count, digest = backup(mirror, self.target)
        self.assertEqual(count, 4)
        self.assertEqual(digest, hashlib.sha256(self.target.read_bytes()).hexdigest())
        if os.name == "posix":
            self.assertEqual(self.target.stat().st_mode & 0o777, 0o600)
        self.folder_copy = self.root / "moved"
        mirror.rename(self.folder_copy)
        verify(self.target, expected)
        with self.assertRaises(ValueError):
            verify(self.target, expected[:-1])

    def test_no_overwrite_or_export_to_git(self):
        self.target.write_bytes(b"keep")
        with self.assertRaises(ValueError):
            backup(self.source, self.target)
        self.assertEqual(self.target.read_bytes(), b"keep")
        with self.assertRaises(ValueError):
            backup(self.source, self.source / "copy.bundle")
        git(self.root, "init", "-q", "other")
        with self.assertRaises(ValueError):
            backup(self.source, self.root / "other" / "copy.bundle")

    def test_reject_shallow_partial_and_corrupt(self):
        git(self.root, "clone", "--depth", "1", self.source.as_uri(), "short")
        with self.assertRaises(ValueError):
            backup(self.root / "short", self.target)
        git(self.source, "config", "remote.origin.promisor", "true")
        with self.assertRaises(ValueError):
            backup(self.source, self.target)
        self.assertFalse(self.target.exists())
        self.target.write_bytes(b"bad")
        with self.assertRaises(subprocess.CalledProcessError):
            verify(self.target, refs(self.source))

    def test_failed_verification_never_publishes(self):
        with patch("scripts.git_backup.verify", side_effect=ValueError("mismatch")):
            with self.assertRaises(ValueError):
                backup(self.source, self.target)
        self.assertFalse(self.target.exists())
