"""Check recovered private files against a previously pinned Kross manifest."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys
from uuid import UUID


DIGEST = re.compile(r"[0-9a-f]{64}")
ROW_FIELDS = {
    "toro-kross-rows-v1": "rows",
    "toro-kross-communications-checkpoint-v1": "templates",
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def manifest_index(path, expected_sha, property_id):
    data = path.read_bytes()
    if digest(data) != expected_sha:
        raise ValueError("La huella del manifiesto difiere del comprobante.")
    body = json.loads(data)
    if not isinstance(body, dict) or body.get("format") != "toro-kross-manifest-v1":
        raise ValueError("Formato de manifiesto desconocido.")
    if body.get("property_id") != str(property_id):
        raise ValueError("El manifiesto corresponde a otra propiedad.")
    entries = body.get("entries")
    if not isinstance(entries, list) or not entries:
        raise ValueError("El manifiesto carece de entradas.")
    index = {}
    for entry in entries:
        if not isinstance(entry, dict):
            raise ValueError("Entrada de manifiesto incorrecta.")
        key = entry.get("key")
        if not isinstance(key, str) or not key or key in index:
            raise ValueError("Clave de manifiesto inválida o duplicada.")
        if not DIGEST.fullmatch(str(entry.get("sha256", ""))):
            raise ValueError("Huella de objeto inválida.")
        if any(type(entry.get(name)) is not int or entry[name] < 0 for name in ("bytes", "rows")):
            raise ValueError("Tamaño o recuento inválido.")
        index[key] = entry
    return index


def verify_file(entry, path):
    data = path.read_bytes()
    if len(data) != entry["bytes"] or digest(data) != entry["sha256"]:
        raise ValueError("El tamaño o la huella de un archivo difiere del manifiesto.")
    if entry.get("kind") == "pms_original":
        return None
    body = json.loads(data)
    field = ROW_FIELDS.get(body.get("format")) if isinstance(body, dict) else None
    if not field or not isinstance(body.get(field), list):
        raise ValueError("Formato de filas desconocido.")
    count = len(body[field])
    if count != entry["rows"]:
        raise ValueError("El número de filas difiere del manifiesto.")
    return count


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", type=Path, required=True)
    parser.add_argument("--sha256", required=True, help="Huella del expediente de confianza")
    parser.add_argument("--property", type=UUID, required=True)
    parser.add_argument("--object", nargs=2, metavar=("CLAVE", "ARCHIVO"), action="append", required=True)
    parser.add_argument("--complete", action="store_true", help="Exigir todas las entradas")
    args = parser.parse_args(argv)
    verified = set()
    rows = size = binary = 0
    try:
        index = manifest_index(args.manifest, args.sha256, args.property)
        for key, filename in args.object:
            if key not in index or key in verified:
                raise ValueError("Se solicitó una clave desconocida o repetida.")
            entry = index[key]
            count = verify_file(entry, Path(filename))
            if count is None:
                binary += 1
            else:
                rows += count
            size += entry["bytes"]
            verified.add(key)
    except OSError:
        print("No se pudo leer uno de los archivos indicados.", file=sys.stderr)
        return 2
    except (UnicodeError, json.JSONDecodeError):
        print("Documento JSON ilegible.", file=sys.stderr)
        return 2
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        return 2
    missing = len(index) - len(verified)
    print(json.dumps({
        "cobertura": "parcial" if missing else "completa",
        "verificados": len(verified), "total_manifiesto": len(index), "pendientes": missing,
        "bytes_verificados": size, "filas_recontadas": rows, "originales_solo_bytes": binary,
    }, ensure_ascii=False))
    return int(args.complete and missing > 0)


if __name__ == "__main__":
    sys.exit(main())
