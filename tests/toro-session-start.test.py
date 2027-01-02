"""Offline integration: real Git, real canonical preflight, exact hook command, local remotes."""
import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

SRC = Path(__file__).resolve().parents[1]
ORIGIN = "https://github.com/Dramcatcherst/Toro-OS.git"
CONFIG = json.loads((SRC / ".codex/hooks.json").read_text())
GROUP = CONFIG["hooks"]["SessionStart"][0]
COMMAND = GROUP["hooks"][0]["command"]
PLAN = "docs/product/TORO_BRAIN_GENERAL_PLAN.md"
CAT = "docs/product/TORO_CATALOGO_DE_EJECUCION.md"
PROMPT = "docs/product/TORO_VERSION_FINAL_SUPERPROMPT_V1.md"
FILES = ["scripts/toro-cloud-preflight.sh", "scripts/verify-general-plan.mjs", "package.json",
         "scripts/toro-session-start.py", ".codex/hooks.json"]

class HookTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="toro-session-start-")
        self.addCleanup(self.temp.cleanup)
        base = Path(self.temp.name)
        self.repo = base / "repo"
        self.remote = base / "remote.git"
        self.repo.mkdir()
        home = base / "home"; home.mkdir()
        self.env = dict(os.environ, HOME=str(home), GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL="/dev/null",
                        GIT_TERMINAL_PROMPT="0", GIT_OPTIONAL_LOCKS="0", GIT_CONFIG_COUNT="1",
                        GIT_CONFIG_KEY_0=f"url.{self.remote.as_uri()}.insteadOf", GIT_CONFIG_VALUE_0=ORIGIN)
        self.git("init", "-q", "-b", "main")
        self.git("config", "user.name", "TORO fixture")
        self.git("config", "user.email", "fixture@example.invalid")
        for name in FILES:
            f = self.repo / name; f.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(SRC / name, f)
        (self.repo / "toro-context.yaml").write_text("general_plan_governance:\n  canonical_general_plan: " + PLAN + "\n")
        for name in (PLAN, CAT, PROMPT):
            f = self.repo / name; f.parent.mkdir(parents=True, exist_ok=True); f.write_text("# Fixture\n")
        self.git("add", "."); self.git("commit", "-qm", "fixture")
        subprocess.run(["git", "init", "--bare", "-q", str(self.remote)], env=self.env, check=True)
        self.git("remote", "add", "origin", ORIGIN); self.git("push", "-q", "origin", "main")

    def git(self, *args):
        return subprocess.run(["git", *args], cwd=self.repo, env=self.env, text=True,
                              stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True).stdout.strip()

    def snapshot(self):
        return (self.git("rev-parse", "HEAD"), self.git("status", "--porcelain", "--untracked-files=all"),
                self.git("for-each-ref", "--format=%(refname):%(objectname)"),
                (self.repo / ".git/index").read_bytes())

    def run_hook(self, source="startup", cwd=None, event="SessionStart", expected="verified", detail=None, event_cwd=None):
        cwd = cwd or self.repo
        before = self.snapshot()
        result = subprocess.run(COMMAND, shell=True, cwd=cwd, env=self.env, text=True,
                                input=json.dumps({"cwd":str(event_cwd or cwd), "source":source, "hook_event_name":event,
                                                  "session_id":"fixture", "transcript_path":"/not/read"}),
                                capture_output=True, timeout=100, check=True)
        out = json.loads(result.stdout)["hookSpecificOutput"]
        self.assertEqual(out["hookEventName"], "SessionStart")
        ctx = out["additionalContext"]
        self.assertIn("state=" + expected, ctx)
        self.assertEqual("TORO_PREFLIGHT_OK_V2" in ctx, expected == "verified")
        if detail: self.assertIn(detail, ctx)
        self.assertEqual(before, self.snapshot())
        return ctx

    def test_startup(self): self.run_hook()
    def test_resume_work(self): self.git("switch", "-qc", "work"); self.run_hook("resume")
    def test_resume_after_startup_rechecks_state_without_install(self):
        first = self.run_hook("startup")
        self.assertIn("source=startup", first)
        self.assertIn("source=resume", self.run_hook("resume"))
        self.assertFalse((self.repo / "node_modules").exists())
        (self.repo / PLAN).write_text("# Pending work\n")
        self.run_hook("resume", expected="blocked", detail="Trabajo local")
        self.assertFalse((self.repo / "node_modules").exists())

    def test_nested_working_dir(self): self.run_hook(cwd=self.repo / "docs")
    def test_matcher_rejects_other_lifecycle_events(self):
        self.assertIsNotNone(re.fullmatch(GROUP["matcher"], "startup"))
        self.assertIsNotNone(re.fullmatch(GROUP["matcher"], "resume"))
        for source in ("compact", "clear", "subagent", "restart"):
            self.assertIsNone(re.fullmatch(GROUP["matcher"], source))
        self.run_hook("compact", expected="blocked")
    def test_dirty(self):
        (self.repo / PLAN).write_text("# Changes\n"); self.run_hook(expected="blocked", detail="Trabajo local")
    def test_wrong_origin(self):
        self.git("remote", "set-url", "origin", "https://example.invalid/unrelated.git")
        self.run_hook(expected="blocked", detail="Origin no coincide")
    def test_own_branch(self):
        self.git("switch", "-qc", "feature/keep"); self.run_hook(expected="blocked", detail="Rama de trabajo propia")
    def test_stale_restored(self):
        # Push new revision and restore local branch without removing the object.
        old=self.git("rev-parse", "HEAD")
        (self.repo / CAT).write_text("# Changed upstream\n")
        self.git("add", CAT); self.git("commit", "-qm", "new main"); self.git("push", "-q", "origin", "main")
        self.git("reset", "--hard", old)  # only disposable fixture; never in the hook
        self.run_hook("resume", expected="blocked", detail="Preflight canónico no comprobado")
    def test_unreviewed_bridge(self):
        f=self.repo / "scripts/toro-session-start.py"; f.write_text(f.read_text()+"\n# changed\n")
        self.git("add", str(f)); self.git("commit","-qm","change")
        self.run_hook(expected="blocked", detail="puente ausente o no revisado")
    def test_unreviewed_preflight(self):
        f=self.repo / "scripts/toro-cloud-preflight.sh"; f.write_text(f.read_text()+"\n# changed\n")
        self.git("add", str(f)); self.git("commit","-qm","change")
        self.run_hook(expected="blocked", detail="Revisión de código no aprobada")
    def test_unreviewed_verifier(self):
        f=self.repo / "scripts/verify-general-plan.mjs"; f.write_text(f.read_text()+"\n// changed\n")
        self.git("add", str(f)); self.git("commit","-qm","change")
        self.run_hook(expected="blocked", detail="Revisión de código no aprobada")
    def test_unreviewed_npm_config(self):
        (self.repo / ".npmrc").write_text("ignore-scripts=false\n")
        self.git("add",".npmrc"); self.git("commit","-qm","change")
        self.run_hook(expected="blocked", detail="Configuración npm")
    def test_invalid_event_cwd(self): self.run_hook(expected="blocked",event_cwd=self.repo.parent)

if __name__=="__main__":
    unittest.main()
