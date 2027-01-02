import unittest
from dataclasses import replace
from datetime import date
from decimal import Decimal as D

from scripts.finance.statement_detail import Header, amount, compare, read_statement

HEAD = "NO. REFERENCIA     FECHA     CONCEPTO            DÉBITOS          CRÉDITOS"
HEADER = Header(date(2025, 1, 31), 1, D(".75"), 2, D(".10"), D("1000"), D("999.35"))
TEXT = """Fecha de Corte
31/ENE/25
Moneda: U.S. DOLLAR
TOTAL MONTO TOTAL MONTO SALDO PROMEDIO SALDO ANTERIOR SALDO A LA FECHA
1 .75 2 0.10 987.12 1,000.00 999.35
"""


def layout(debit=".75", credit=".05"):
    column = HEAD.index("CRÉDITOS")
    first = "000000001 DIC/31 Transferencia"
    first += debit.rjust(column - 5 - len(first))
    second = "000000002 ENE/12 Abono"
    second += credit.rjust(column + 12 - len(second))
    return TEXT + f"{HEAD}\n{first}\n{second}\f{HEAD}\n{second}"


class StatementTests(unittest.TestCase):
    def test_both_columns_and_previous_year(self):
        rows = read_statement(layout(), HEADER)
        self.assertEqual(rows[0].entry.day, date(2024, 12, 31))
        self.assertEqual(rows[0].entry.reference, "000000001")
        self.assertEqual(rows[0].entry.direction, "debit")
        self.assertEqual(rows[1].entry.value, D("0.05"))
        self.assertEqual((rows[2].page, rows[2].line), (2, 2))
        self.assertTrue(all(row.leading_point for row in rows))
        self.assertEqual([r.entry for r in read_statement(layout("0.75", "0.05"), HEADER)],
                         [r.entry for r in rows])

    def test_repetitions_and_compensating_errors(self):
        rows = read_statement(layout(), HEADER)
        debit, credit, copy = [row.entry for row in rows]
        self.assertEqual(compare(rows, [debit, credit, copy]), ({}, {}))
        self.assertEqual(compare(rows, [debit, credit, debit]), ({credit: 1}, {debit: 1}))
        self.assertEqual(compare(rows, []), ({debit: 1, credit: 2}, {}))

    def test_invalid_money(self):
        for token in ("", ".5", ".000", "-.50", "1,00.00", "1e2", "NaN", ",.01"):
            with self.subTest(token=token), self.assertRaises(ValueError):
                amount(token)

    def test_inconsistent_source(self):
        for source in (layout() * 2, layout().split("\f")[0], layout(credit=".06"),
                       layout().replace("31/ENE/25", "30/ENE/25"),
                       layout().replace("U.S. DOLLAR", "EURO"),
                       layout().replace(HEAD, "", 1), layout().replace("DIC/31", "JUN/30"),
                       layout().replace("999.35", "999.36"), layout(debit="-.75"),
                       layout().replace("    .75", "         .75")):
            with self.subTest(source=source), self.assertRaises(ValueError):
                read_statement(source, HEADER)

    def test_unbalanced_even_if_snapshot_agrees(self):
        with self.assertRaises(ValueError):
            read_statement(layout().replace("999.35", "999.36"),
                           replace(HEADER, closing=D("999.36")))
