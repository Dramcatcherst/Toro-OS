"""Local preflight for one property's historical payment exports. No posting."""
from collections import Counter, defaultdict
from datetime import date, timedelta
from decimal import Decimal, ROUND_HALF_UP

CENT = Decimal("0.01")


def money(value, *, summary=False):
    """Allow only spreadsheet noise in totals. Do not round source line errors."""
    if isinstance(value, (bool, float)) or value is None:
        raise ValueError("Read JSON with parse_float=Decimal and supply every total")
    number = Decimal(value)
    if not number.is_finite():
        raise ValueError("Non-finite amount")
    exact = number.quantize(CENT, rounding=ROUND_HALF_UP)
    if abs(number - exact) > (Decimal("0.0000001") if summary else 0):
        raise ValueError("Check precision")
    return exact


def coverage(daily, ledger, stored, start, end):
    """Compare same-scope, USD-converted inputs. Keys are signals, never posting IDs."""
    if not 0 <= (end - start).days < 366:
        raise ValueError("Invalid reporting interval")
    columns = daily["columns"]
    if (columns[:2] != ["date", "source_row"] or columns[-1:] != ["Total"]
            or len(columns) < 4 or len(columns) != len(set(columns))
            or not all(isinstance(c, str) and c.strip() for c in columns)):
        raise ValueError("Invalid daily catalog")
    methods = columns[2:-1]
    required = ["source_row", "folio_display", "payment_date", "registered_at_local_when_typed",
                "method_exact_daily_catalog_or_null", "converted_usd_display"]
    if ledger["columns"][:6] != required:
        raise ValueError("Unexpected payment columns")

    def scoped_rows(report, date_index, row_index):
        seen = set()
        for row in report["rows"]:
            if len(row) != len(report["columns"]):
                raise ValueError("Truncated export")
            day = date.fromisoformat(row[date_index])
            if start <= day <= end:
                position = row[row_index]
                if type(position) is not int or position <= 0 or position in seen:
                    raise ValueError("Invalid or repeated source position")
                seen.add(position)
                yield day, row

    headers = {}
    for day, row in scoped_rows(daily, 0, 1):
        if day in headers:
            raise ValueError("Repeated daily summary")
        headers[day] = ({k: money(v, summary=True) for k, v in zip(methods, row[2:-1])
                         if v is not None}, money(row[-1], summary=True))
    source, current = defaultdict(Counter), defaultdict(Counter)
    no_folio = Counter()
    for day, row in scoped_rows(ledger, 2, 0):
        if row[4] not in methods:
            raise ValueError("Unclassified payment method")
        source[day][row[4], money(row[5])] += 1
        if not row[1]:
            no_folio[day] += 1
    for record in stored:
        day = date.fromisoformat(record["date"])
        if start <= day <= end:
            current[day][record["method"], money(record["amount_usd"])] += 1

    result = []
    for offset in range((end - start).days + 1):
        day = start + timedelta(days=offset)
        rows, existing = source[day], current[day]
        by_method = defaultdict(Decimal)
        for (method, value), count in rows.items():
            by_method[method] += value * count
        total = sum(by_method.values(), Decimal(0)) if rows else None
        expected, declared = headers.get(day, ({}, None))
        if declared is None:
            check = "no_summary"
        elif not rows:
            check = "zero_without_lines" if declared == 0 and not any(expected.values()) else "no_detail"
        elif (total != declared or not by_method.keys() <= expected.keys()
              or any(by_method.get(k, 0) != v for k, v in expected.items())):
            check = "mismatch"
        else:
            check = "balanced"
        result.append(dict(date=day.isoformat(), check=check, lines=sum(rows.values()),
                           amount_usd=total, declared_usd=declared, missing_folio=no_folio[day],
                           repeated_lines=sum(n for n in rows.values() if n > 1),
                           visible=sum(existing.values()), overlap=sum((rows & existing).values()),
                           source_only=sum((rows - existing).values()),
                           stored_only=sum((existing - rows).values())))
    return result
