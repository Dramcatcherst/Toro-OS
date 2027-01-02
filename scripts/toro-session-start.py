"""Read-only, review-pinned SessionStart bridge for TORO. No data connector."""
import hashlib
import json
import os
import re
import stat
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

ORIGINS = {
    "https://github.com/Dramcatcherst/Toro-OS",
    "https://github.com/Dramcatcherst/Toro-OS.git",
    "git@github.com:Dramcatcherst/Toro-OS.git",
    "ssh://git@github.com/Dramcatcherst/Toro-OS.git",
}
PINNED = {
    "scripts/toro-cloud-preflight.sh": "2201229d1307533a5f0bc3a818036bee6368fc86a112796f7f2809e462eb2c62",
    "scripts/verify-general-plan.mjs": "ea018a0d0c0554b9cfd7d54c585e79c43b61c8490ef6ef51296d8f82ee39be83",
    "package.json": "54f1e06184209421d8c5c5ff011f1f726bbe53aab3d1edaba0e82fe385835861",
}
MARK = re.compile(r"^TORO_PREFLIGHT_OK_V2 head=([0-9a-f]{40,64}) main=([0-9a-f]{40,64}) branch=(main|work) mode=check observed_at=(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ)$")

class Blocked(Exception):
    pass

def emit(source, result, detail, marker=None):
    context = [
        "TORO_SESSION_START_V1 source=" + source + " state=" + result + " observed_at=" +
        datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        detail,
        "Solo preflight documental. No acredita lectura de Plaza TORO, identidad, permisos ni producción.",
        "Antes de CONTINUAR, usa únicamente el localizador privado autorizado y el recibo exacto o prefijo literal pertinente; si falta autorización, detén esa lectura. No sincronices ni publiques por este hook.",
    ]
    if marker:
        context.insert(1, marker)
    if result != "verified":
        context.append("No iniciar cambios materiales hasta recuperar checkout y preflight válidos; conservar trabajo y limitarse a lecturas independientes autorizadas.")
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "SessionStart", "additionalContext": "\n".join(context)}}, ensure_ascii=True))

def env_for_read():
    env = os.environ.copy()
    for name in ("BASH_ENV", "ENV", "NODE_OPTIONS", "NODE_PATH", "GIT_EXTERNAL_DIFF"):
        env.pop(name, None)
    env.update(GIT_OPTIONAL_LOCKS="0", GIT_TERMINAL_PROMPT="0",
               GIT_NO_LAZY_FETCH="1", GIT_NO_REPLACE_OBJECTS="1",
               GCM_INTERACTIVE="Never", npm_config_ignore_scripts="true",
               npm_config_script_shell="/bin/sh")
    return env

def git(cwd, env, *args):
    result = subprocess.run(["git", "-c", "core.fsmonitor=false", *args], cwd=cwd, env=env,
                            capture_output=True, text=True, timeout=12, check=False)
    if result.returncode:
        raise Blocked("Metadatos Git no comprobados.")
    return result.stdout.rstrip("\n")

def read_pinned(root, name, expected):
    f = root / name
    if f.resolve() != f or not stat.S_ISREG(f.lstat().st_mode):
        raise Blocked("Ruta ejecutable no regular o enlazada.")
    if hashlib.sha256(f.read_bytes()).hexdigest() != expected:
        raise Blocked("Revisión de código no aprobada; revisar huellas y volver a confiar en la definición.")

def main():
    source = "unknown"
    try:
        raw = sys.stdin.buffer.read(65537)
        if len(raw) > 65536: raise Blocked("Entrada de hook excesiva.")
        event = json.loads(raw)
        if not isinstance(event, dict) or event.get("hook_event_name") != "SessionStart":
            raise Blocked("Evento no aplicable.")
        proposed = event.get("source")
        if proposed not in ("startup", "resume"): raise Blocked("Origen de evento no aplicable.")
        source = proposed
        cwd = Path.cwd().resolve()
        if not isinstance(event.get("cwd"), str) or Path(event["cwd"]).resolve() != cwd:
            raise Blocked("Directorio de evento no coincide con ejecución.")
        env = env_for_read()
        root = Path(git(cwd, env, "rev-parse", "--show-toplevel")).resolve()
        if root not in (cwd, *cwd.parents): raise Blocked("Checkout no autorizado.")
        if git(root, env, "config", "--get", "remote.origin.url") not in ORIGINS:
            raise Blocked("Origin no coincide con TORO.")
        branch = git(root, env, "symbolic-ref", "--quiet", "--short", "HEAD")
        if branch not in ("main", "work"): raise Blocked("Rama de trabajo propia o no predeterminada; preservar.")
        if git(root, env, "status", "--porcelain", "--untracked-files=all"):
            raise Blocked("Trabajo local existente; preservar.")
        for name, expected in PINNED.items():
            read_pinned(root, name, expected)
        if (root / ".npmrc").exists() or (root / ".npmrc").is_symlink():
            raise Blocked("Configuración npm de proyecto no revisada.")
        before = git(root, env, "rev-parse", "--verify", "HEAD")
        # Separate empty npm config files in disposable storage; npm rejects double-loading /dev/null.
        with tempfile.TemporaryDirectory(prefix="toro-hook-npm-") as scratch:
            for scope in ("user", "global"):
                config = Path(scratch) / (scope + ".npmrc")
                config.touch()
                env["npm_config_" + scope + "config"] = str(config)
            result = subprocess.run(["bash", "scripts/toro-cloud-preflight.sh", "--check"],
                                    cwd=root, env=env, capture_output=True, text=True, timeout=80, check=False)
        matches = [m for line in result.stdout.splitlines() if (m := MARK.fullmatch(line))]
        if result.returncode != 0 or len(matches) != 1:
            raise Blocked("Preflight canónico no comprobado; revisar origen, revisión o documentos.")
        marker = matches[0]
        if marker[1] != before or marker[2] != before or marker[3] != branch:
            raise Blocked("HEAD, main o rama difieren; no certificar.")
        when = datetime.strptime(marker[4], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
        if not -5 <= (datetime.now(timezone.utc) - when).total_seconds() <= 100:
            raise Blocked("Recibo no fresco.")
        if git(root, env, "rev-parse", "--verify", "HEAD") != before or git(root, env, "status", "--porcelain", "--untracked-files=all"):
            raise Blocked("Checkout cambió durante el hook.")
        emit(source, "verified", "Preflight automático de solo lectura; HEAD coincide con main.", marker[0])
    except Blocked as exc:
        emit(source, "blocked", str(exc))
    except (OSError, ValueError, TypeError, subprocess.SubprocessError):
        emit(source, "blocked", "Comprobación incompleta; no afirmar vigencia ni difundir detalles.")

if __name__ == "__main__":
    main()
