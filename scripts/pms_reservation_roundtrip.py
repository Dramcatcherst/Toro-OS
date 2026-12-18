"""Rehearse moving a scoped, nonfinancial reservation list through CSV and SQLite."""
import argparse
import csv
from datetime import date, datetime, timedelta
import hashlib
import io
import json
from pathlib import Path
import sqlite3
import sys


COLUMNS = (
    "organization_id", "property_id", "source_system", "source_id", "check_in",
    "check_out", "source_status", "source_channel", "snapshot_utc",
)


def rehearse(raw, pin, scope):
    if hashlib.sha256(raw).hexdigest() != pin:
        raise ValueError("La huella del archivo difiere del comprobante.")
    stream = io.StringIO(raw.decode("utf-8"), newline="")
    reader = csv.reader(stream, strict=True)
    if tuple(next(reader, ())) != COLUMNS:
        raise ValueError("Las columnas no corresponden al contrato de reservas.")

    # The working database exists for this rehearsal only.
    db = sqlite3.connect(":memory:")
    try:
        db.execute("CREATE TABLE reservations (" +
                   ", ".join(name + " TEXT NOT NULL" for name in COLUMNS) +
                   ", PRIMARY KEY (organization_id,property_id,source_system,source_id))")
        insert = "INSERT INTO reservations VALUES (" + ",".join("?" for _ in COLUMNS) + ")"
        for row in reader:
            if len(row) != len(COLUMNS) or tuple(row[:3]) != scope or not all(row):
                raise ValueError("Fila incompleta o de otro ámbito.")
            try:
                arrival, departure = date.fromisoformat(row[4]), date.fromisoformat(row[5])
                observed = datetime.fromisoformat(row[8].replace("Z", "+00:00"))
            except ValueError:
                raise ValueError("Fecha de estancia o de corte inválida.") from None
            if departure <= arrival or observed.utcoffset() != timedelta(0):
                raise ValueError("La estancia o el corte UTC no son válidos.")
            db.execute(insert, row)
        count = db.total_changes
        if not count:
            raise ValueError("El archivo carece de reservas.")

        # Replay identical input, then compare all fields with the target by scoped key.
        stream.seek(0)
        reader = csv.reader(stream, strict=True)
        next(reader)
        select = "SELECT * FROM reservations WHERE organization_id=? AND property_id=? AND source_system=? AND source_id=?"
        for row in reader:
            db.execute(insert + " ON CONFLICT DO NOTHING", row)
            if db.execute(select, row[:4]).fetchone() != tuple(row):
                raise ValueError("Los campos recuperados difieren del origen.")
        if db.total_changes != count:
            raise ValueError("La repetición creó registros.")
        output = io.StringIO(newline="")
        writer = csv.writer(output, quoting=csv.QUOTE_ALL, lineterminator="\n")
        writer.writerow(COLUMNS)
        writer.writerows(db.execute("SELECT * FROM reservations ORDER BY source_id COLLATE BINARY"))
        return {"filas_importadas": count, "filas_releidas": count, "nuevas_en_repeticion": 0,
                "campos_por_fila": len(COLUMNS), "sha256_origen": pin,
                "sha256_reexportacion": hashlib.sha256(output.getvalue().encode("utf-8")).hexdigest()}
    except sqlite3.IntegrityError:
        raise ValueError("Clave de reserva duplicada en el origen.") from None
    finally:
        db.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--csv", type=Path, required=True)
    parser.add_argument("--sha256", required=True)
    parser.add_argument("--organization", required=True)
    parser.add_argument("--property", required=True)
    parser.add_argument("--provider", required=True)
    args = parser.parse_args()
    try:
        result = rehearse(args.csv.read_bytes(), args.sha256,
                          (args.organization, args.property, args.provider))
    except (OSError, UnicodeError, csv.Error):
        print("Archivo CSV ilegible.", file=sys.stderr)
        return 2
    except ValueError as error:
        print(str(error), file=sys.stderr)
        return 2
    print(json.dumps(result))
    return 0


if __name__ == "__main__":
    sys.exit(main())
