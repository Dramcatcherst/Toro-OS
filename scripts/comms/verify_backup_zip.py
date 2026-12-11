"""Comprueba un ZIP privado recuperado mediante un comprobante independiente."""
import argparse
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


def verify(path, expected_bytes, expected_sha256, dropbox_hash=None, expected_entries=None):
    with path.open("rb") as stream:
        initial = os.fstat(stream.fileno())
        if not stat.S_ISREG(initial.st_mode) or initial.st_size != expected_bytes:
            raise EvidenceError("size_mismatch")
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
        final = os.fstat(stream.fileno())
        if (initial.st_size, initial.st_mtime_ns) != (final.st_size, final.st_mtime_ns):
            raise EvidenceError("archive_changed")
        return {"status": "verified", "bytes": expected_bytes, "entries": len(entries),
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
    args = parser.parse_args()
    try:
        receipt = verify(args.archive, args.bytes, args.sha256, args.dropbox_hash, args.entries)
    except EvidenceError as error:
        receipt = {"status": "unverified", "reason": str(error)}
    except (OSError, ValueError, RuntimeError, EOFError, zipfile.BadZipFile, zlib.error):
        receipt = {"status": "unverified", "reason": "unreadable_archive"}
    print(json.dumps(receipt))
    return 0 if receipt["status"] == "verified" else 1


if __name__ == "__main__":
    sys.exit(main())
