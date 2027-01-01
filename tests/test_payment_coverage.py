import unittest
from datetime import date
from decimal import Decimal

from scripts.finance.payment_coverage import coverage

DAY = "2025-04-01"
START = date.fromisoformat(DAY)
END = date(2025, 4, 3)


class PaymentCoverage(unittest.TestCase):
    def setUp(self):
        self.daily = dict(columns=["date", "source_row", "cash", "card", "Total"],
                          rows=[[DAY, 1, 2, -1, Decimal("1.00000000001")],
                                ["2025-04-02", 2, 0, None, 0]])
        self.ledger = dict(columns=["source_row", "folio_display", "payment_date",
                                   "registered_at_local_when_typed",
                                   "method_exact_daily_catalog_or_null", "converted_usd_display"],
                           rows=[[1, "A", DAY, None, "cash", 1], [2, "B", DAY, None, "cash", 1],
                                 [3, None, DAY, None, "card", -1]])
        self.current = [dict(date=DAY, method="cash", amount_usd="1.00"),
                        dict(date=DAY, method="other", amount_usd="1.00")]

    def report(self):
        return coverage(self.daily, self.ledger, self.current, START, END)

    def test_signed_values_missing_days_and_multisets(self):
        a, b, c = self.report()
        self.assertEqual([r["check"] for r in (a,b,c)], ["balanced", "zero_without_lines", "no_summary"])
        self.assertEqual((a["source_only"], a["stored_only"], a["overlap"]), (2,1,1))
        self.assertEqual((a["repeated_lines"], a["missing_folio"]), (2,1))
        self.assertIsNone(b["amount_usd"])
        self.assertIsNone(c["declared_usd"])

    def test_matching_total_cannot_hide_reversed_methods(self):
        self.daily["rows"][0][2:4] = [-1, 2]
        self.assertEqual(self.report()[0]["check"], "mismatch")

    def test_missing_method_is_not_an_explicit_zero(self):
        self.ledger["rows"].extend([[4, "A", "2025-04-02", None, "card", 1],
                                    [5, "A", "2025-04-02", None, "card", -1]])
        self.assertEqual(self.report()[1]["check"], "mismatch")

    def test_second_pass_and_excess(self):
        self.current = [dict(date=r[2], method=r[4], amount_usd=r[5]) for r in self.ledger["rows"]]
        self.assertEqual(self.report()[0]["source_only"], 0)
        self.current.append(self.current[0])
        self.assertEqual(self.report()[0]["stored_only"], 1)

    def test_rejects_inconsistent_input(self):
        for value in (Decimal("0.005"), None, Decimal("NaN"), 1.2):
            self.ledger["rows"][0][-1] = value
            with self.assertRaises(ValueError):
                self.report()
        self.ledger["rows"][0][-1] = 1
        self.ledger["rows"][0][0] = 2
        with self.assertRaises(ValueError):
            self.report()
        self.ledger["rows"][0][0] = 1
        self.daily["rows"].append([DAY, 3, 2, -1, 1])
        with self.assertRaises(ValueError):
            self.report()
