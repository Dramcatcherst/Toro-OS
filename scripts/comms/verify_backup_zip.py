"""Comprueba un ZIP privado recuperado mediante un comprobante independiente."""
import argparse
from bisect import bisect_right
from contextlib import ExitStack
import io
import hashlib
import json
import os
from pathlib import Path
import re
import stat
import sys
import zipfile
import zlib


BLOCK = 4 * 1024 * 1024  # Tamaño fijado por el algoritmo content_hash de Dropbox.
MAX_UNPACKED = 8 * 1024**3


class EvidenceError(Exception):
    """Solo admite códigos de diagnóstico sin datos del archivo."""


class Parts(io.RawIOBase):
    """Vista de solo lectura. No crea una copia del ZIP en disco."""
    def __init__(self, files, lengths):
        self.files = files
        self.ends = []
        self.pos = 0
        for length in lengths:
            self.ends.append((self.ends[-1] if self.ends else 0) + length)

    def readable(self):
        return True

    def seekable(self):
        return True

    def tell(self):
        return self.pos

    def seek(self, offset, whence=0):
        if whence not in (0, 1, 2):
            raise ValueError
        pos = (0, self.pos, self.ends[-1])[whence] + offset
        if pos < 0:
            raise OSError
        self.pos = pos
        return pos

    def readinto(self, buffer):
        i = bisect_right(self.ends, self.pos)
        if i == len(self.files):
            return 0
        f = self.files[i]
        f.seek(self.pos - (self.ends[i - 1] if i else 0))
        n = f.readinto(memoryview(buffer)[:self.ends[i] - self.pos])
        if not n and len(buffer):
            raise EvidenceError("archive_changed")
        self.pos += n
        return n


def open_parts(stack, path, manifest, size, sha):
    if manifest.stat().st_size > 1024 * 1024:
        raise EvidenceError("invalid_manifest")
    doc = json.loads(manifest.read_text(encoding="utf-8-sig"))
    if (not isinstance(doc, dict) or doc.get("schema_version") != 1
            or doc.get("archive_filename") != path.name or doc.get("archive_bytes") != size
            or doc.get("archive_sha256") != sha or not isinstance(doc.get("parts"), list)
            or not 1 <= len(doc["parts"]) <= 256):
        raise EvidenceError("invalid_manifest")
    files, lengths = [], []
    for i, item in enumerate(doc["parts"], 1):
        name = f"{path.name}.part{i:03d}"
        if (not isinstance(item, dict) or item.get("part") != i
                or item.get("remote_filename") != name or type(item.get("bytes")) is not int
                or item["bytes"] <= 0):
            raise EvidenceError("invalid_part")
        part = path.with_name(name)
        if part.is_symlink() or not part.is_file():
            raise EvidenceError("missing_part")
        f = stack.enter_context(part.open("rb"))
        if os.fstat(f.fileno()).st_size != item["bytes"]:
            raise EvidenceError("part_size_mismatch")
        digest = hashlib.sha256()
        while block := f.read(BLOCK):
            digest.update(block)
        if digest.hexdigest() != item.get("sha256"):
            raise EvidenceError("part_hash_mismatch")
        files.append(f)
        lengths.append(item["bytes"])
    if sum(lengths) != size:
        raise EvidenceError("size_mismatch")
    return stack.enter_context(io.BufferedReader(Parts(files, lengths))), files


def verify(path, expected_bytes, expected_sha256, dropbox_hash=None, expected_entries=None,
           manifest=None, required_member=None):
    with ExitStack() as stack:
        if manifest is not None:
            stream, files_in = open_parts(stack, path, manifest, expected_bytes, expected_sha256)
        else:
            stream = stack.enter_context(path.open("rb"))
            files_in = [stream]
            initial = os.fstat(stream.fileno())
            if not stat.S_ISREG(initial.st_mode) or initial.st_size != expected_bytes:
                raise EvidenceError("size_mismatch")
        def versions():
            return [(st.st_size, st.st_mtime_ns, st.st_ctime_ns)
                    for f in files_in for st in [os.fstat(f.fileno())]]
        before = versions()
        sha = hashlib.sha256()
        dropbox = hashlib.sha256()
        while block := stream.read(BLOCK):
            sha.update(block)
            dropbox.update(hashlib.sha256(block).digest())
        if sha.hexdigest() != expected_sha256:
            raise EvidenceError("sha256_mismatch")
        if dropbox_hash is not None and dropbox.hexdigest() != dropbox_hash:
            raise EvidenceError("dropbox_content_hash_mismatch")

        stream.seek(0)
        with zipfile.ZipFile(stream) as archive:
            entries = archive.infolist()
            if expected_entries is not None and len(entries) != expected_entries:
                raise EvidenceError("entry_count_mismatch")
            if sum(entry.file_size for entry in entries) > MAX_UNPACKED:
                raise EvidenceError("unpacked_limit")
            files = sum(not entry.is_dir() for entry in entries)
            if not files:
                raise EvidenceError("no_files")
            if required_member is not None:
                matches = [e for e in entries if not e.is_dir()
                           and e.filename.rsplit("/", 1)[-1] == required_member]
                if len(matches) != 1 or matches[0].file_size == 0:
                    raise EvidenceError("member_not_unique_or_empty")
            for entry in entries:
                if entry.flag_bits & 1:
                    raise EvidenceError("encrypted_entry")
                if entry.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED):
                    raise EvidenceError("unsupported_compression")
                # Lee el contenido en memoria para comprobar longitud y CRC. No extrae rutas.
                with archive.open(entry) as member:
                    count = 0
                    while block := member.read(BLOCK):
                        count += len(block)
                    if count != entry.file_size:
                        raise EvidenceError("entry_size_mismatch")
        if before != versions():
            raise EvidenceError("archive_changed")
        return {**({"parts_checked": len(files_in)} if manifest else {}),
                **({"member_checked": True} if required_member else {}),
                "status": "verified", "bytes": expected_bytes, "entries": len(entries),
                "files": files, "sha256_checked": True, "dropbox_hash_checked": dropbox_hash is not None}


def digest(value):
    if not re.fullmatch("[0-9a-fA-F]{64}", value):
        raise argparse.ArgumentTypeError("Se requiere una huella de 64 dígitos hexadecimales.")
    return value.lower()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--bytes", type=int, required=True)
    parser.add_argument("--sha256", type=digest, required=True)
    parser.add_argument("--dropbox-hash", type=digest)
    parser.add_argument("--entries", type=int)
    parser.add_argument("--parts-manifest", type=Path,
                        help="Manifiesto v1. Indique la ruta lógica del ZIP junto a sus partes numeradas.")
    parser.add_argument("--require-member", help="Nombre de archivo requerido una sola vez dentro del ZIP")
    args = parser.parse_args()
    try:
        receipt = verify(args.archive, args.bytes, args.sha256, args.dropbox_hash, args.entries,
                         args.parts_manifest, args.require_member)
    except EvidenceError as error:
        receipt = {"status": "unverified", "reason": str(error)}
    except (OSError, ValueError, RuntimeError, EOFError, zipfile.BadZipFile, zlib.error):
        receipt = {"status": "unverified", "reason": "unreadable_archive"}
    print(json.dumps(receipt))
    return 0 if receipt["status"] == "verified" else 1


if __name__ == "__main__":
    sys.exit(main())
