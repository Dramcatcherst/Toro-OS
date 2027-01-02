"""Offline verifier for a single Spanish USD statement in pdftotext -layout format.

Use one trusted PDF and a scoped snapshot per call. No network, persistence or posting.
"""
from collections import Counter
from dataclasses import dataclass
from datetime import date
from decimal import Decimal
import re

MONTHS = "ENE FEB MAR ABR MAY JUN JUL AGO SEP OCT NOV DIC".split()
MONEY = re.compile(r"(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)?\.[0-9]{2}")
ROW = re.compile(r"\s*([0-9]{9})\s+([A-Z]{3})/([0-9]{2})\s+(.+?)\s+(\S+)\s*")


def amount(token):
    if not MONEY.fullmatch(token):
        raise ValueError("Invalid amount format")
    return Decimal(token.replace(",", ""))


@dataclass(frozen=True)
class Entry:
    day: date
    reference: str
    direction: str
    value: Decimal


@dataclass(frozen=True)
class Line:
    entry: Entry
    page: int
    line: int
    leading_point: bool


@dataclass(frozen=True)
class Header:
    cutoff: date
    debits: int
    debit_total: Decimal
    credits: int
    credit_total: Decimal
    opening: Decimal
    closing: Decimal


def check_header(page, expected):
    cut = expected.cutoff
    stamp = f"{cut.day:02}/{MONTHS[cut.month-1]}/{cut.year % 100:02}"
    if not re.search(r"Moneda:\s*U\.S\. DOLLAR\b", page) or stamp not in page:
        raise ValueError("Check currency and cutoff")
    totals = re.findall(r"SALDO ANTERIOR.*SALDO A LA FECHA.*\n([^\n]+)", page)
    if len(totals) != 1:
        raise ValueError("Ambiguous totals")
    nd, deb, nc, cred, avg, opening, closing = totals[0].split()
    amount(avg)
    header = Header(cut, int(nd), amount(deb), int(nc), amount(cred),
                    amount(opening), amount(closing))
    if header != expected or header.opening + header.credit_total - header.debit_total != header.closing:
        raise ValueError("Statement header mismatch")


def read_statement(layout, expected):
    pages = layout.split("\f")
    starts = [i for i, page in enumerate(pages) if "SALDO ANTERIOR" in page]
    if len(starts) != 1:
        raise ValueError("Require a single account section")
    start = starts[0]
    check_header(pages[start], expected)
    rows = []
    cut = expected.cutoff
    for number, page in enumerate(pages[start:], start + 1):
        credit_column = None
        for position, text in enumerate(page.splitlines(), 1):
            if re.search(r"REFERENCIA\s+FECHA\s+CONCEPTO\s+DÉBITOS\s+CRÉDITOS", text):
                credit_column = text.index("CRÉDITOS")
                continue
            match = ROW.fullmatch(text)
            if not match:
                if credit_column is not None and re.match(r"\s*[0-9]+\s+[A-Z]{3}/", text):
                    raise ValueError("Malformed detail row")
                continue
            if credit_column is None:
                raise ValueError("Detail without column headings")
            ref, month, day, _, token = match.groups()
            m = MONTHS.index(month) + 1
            when = date(cut.year - (m > cut.month), m, int(day))
            offset = match.end(5) - credit_column
            if not 0 <= (cut - when).days <= 62 or not (-12 <= offset <= -3 or 9 <= offset <= 24):
                raise ValueError("Check date or column alignment")
            direction = "credit" if offset > 8 else "debit"
            entry = Entry(when, ref, direction, amount(token))
            rows.append(Line(entry, number, position, token.startswith(".")))
    for side, count, total in (("debit", expected.debits, expected.debit_total),
                               ("credit", expected.credits, expected.credit_total)):
        values = [r.entry.value for r in rows if r.entry.direction == side]
        if len(values) != count or sum(values) != total:
            raise ValueError("Detail count or value mismatch")
    return rows


def compare(rows, stored):
    """Return two multisets, missing and unexpected. Never infer a duplicate's identity."""
    source = Counter(row.entry for row in rows)
    current = Counter(stored)
    return source - current, current - source
