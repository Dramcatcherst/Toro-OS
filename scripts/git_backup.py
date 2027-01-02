"""Create a local, verified Git bundle. No network, uploads or changes to source refs."""
import argparse
import hashlib
import os
from pathlib import Path
import subprocess
import tempfile


def git(folder, *args, check=True):
    # Do not inherit another checkout or credentials via GIT_* overrides.
    env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
    env.update(GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull,
               GIT_NO_LAZY_FETCH="1", GIT_ALLOW_PROTOCOL="file",
               GIT_TERMINAL_PROMPT="0", GIT_OPTIONAL_LOCKS="0")
    return subprocess.run(
        ["git", "--no-replace-objects", "-c", "core.hooksPath=" + os.devnull,
         "-c", "gc.auto=0", *args],
        cwd=folder, capture_output=True, env=env, check=check,
    )


def refs(folder):
    return sorted(git(folder, "show-ref").stdout.splitlines())


def verify(bundle, expected):
    """Prove that every saved reference can be read without the source repository."""
    with tempfile.TemporaryDirectory(dir=bundle.parent) as empty:
        git(empty, "init", "--bare", "--quiet")
        git(empty, "bundle", "verify", str(bundle))
        git(empty, "fetch", "--no-tags", "--no-write-fetch-head", str(bundle),
            "refs/*:refs/*")
        git(empty, "fsck", "--full", "--strict", "--no-reflogs")
        if refs(empty) != expected:
            raise ValueError("Restored references do not match")


def backup(source, output):
    source = Path(source).resolve(strict=True)
    output = Path(output).absolute()
    parent = output.parent.resolve(strict=True)
    target = parent / output.name
    if target.suffix != ".bundle" or target.is_symlink() or target.exists():
        raise ValueError("Choose a new .bundle filename")
    if source == parent or source in parent.parents or not git(
            parent, "rev-parse", "--git-dir", check=False).returncode:
        raise ValueError("Select a private folder outside Git")
    if git(source, "rev-parse", "--is-shallow-repository").stdout.strip() != b"false":
        raise ValueError("A full copy is required")
    partial = git(source, "config", "--get-regexp",
                  r"^(extensions\.partialclone|remote\..*\.(promisor|partialclonefilter))$",
                  check=False)
    if partial.returncode != 1:
        raise ValueError("Partial clones are not supported")
    git(source, "symbolic-ref", "--quiet", "HEAD")
    expected = refs(source)
    with tempfile.TemporaryDirectory(dir=parent) as staging:
        bundle = Path(staging) / "copy.bundle"
        git(source, "bundle", "create", str(bundle), "--all")
        bundle.chmod(0o600)
        verify(bundle, expected)
        if refs(source) != expected:
            raise ValueError("Source changed while backing up")
        digest = hashlib.sha256()
        with bundle.open("rb") as stream:
            for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                digest.update(chunk)
        # Atomic and exclusive. Fail closed on filesystems without hard links.
        os.link(bundle, target)
        return len(expected), digest.hexdigest()


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source", type=Path, help="Local full Git mirror with an attached HEAD")
    cli.add_argument("output", type=Path, help="New .bundle in an existing private folder")
    args = cli.parse_args()
    try:
        count, checksum = backup(args.source, args.output)
    except (ValueError, OSError, subprocess.CalledProcessError):
        cli.exit(1, "Backup failed. Check source completeness, integrity and private destination.\n")
    print(f"Verified {count} refs. SHA-256 {checksum}")
