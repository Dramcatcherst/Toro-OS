import assert from "node:assert/strict";
import test from "node:test";
import { compareOccupancy } from "../scripts/revenue/compare-occupancy.mjs";

const base = { property: "HOTEL-TEST", from: "2024-02-28", to: "2024-03-01" };
const businessHeader = "Fecha\tOCC %\tOCC\tFecha\tOCC";
const guestHeader = "Fecha\tHuéspedes alojados\tHabitaciones ocupadas";
const compare = (business, guests, options) => compareOccupancy({ ...base, ...options, business, guests });

test("compares the first date block and the room column across leap day, including genuine zero", () => {
  const result = compare(
    [businessHeader, "28/02/2024\t30\t0\t28/02/2023\t19", "29/02/2024\t40\t4", "01/03/2024\t40\t2", "Total\t110\t6"].join("\r\n"),
    ["\uFEFF" + guestHeader, "2024-03-01\t6\t3", "2024-02-28\t4\t0", "2024-02-29\t8\t4"].join("\n"),
  );
  assert.equal(result.coverage.comparable, 3);
  assert.equal(result.coverage.equal, 2);
  assert.equal(result.coverage.different, 1);
  assert.deepEqual(result.review.map((r) => [r.date, r.business.count, r.guests.count]), [["2024-03-01", 2, 3]]);
});

test("counts one-sided dates, overlapping invalid rows and dates absent in both", () => {
  const result = compare(
    [businessHeader, "28/02/2024\t0\t0", "28/02/2024\t0\t0", "29/02/2024\t0\t"].join("\n"),
    [guestHeader, "28/02/2024\t0\t0", "01/03/2024\t0\t1.5"].join("\n"),
    { to: "2024-03-02" },
  );
  assert.deepEqual(result.coverage, {
    expected_days: 4, business_dates: 2, guest_dates: 2, dates_in_both: 1, comparable: 0, equal: 0, different: 0,
    business_only: 1, guests_only: 1, missing_both: 1, invalid_in_overlap: 1,
  });
  assert.deepEqual(result.review.map(({ business, guests }) => [business, guests]), [
    [{ rows: 2, count: null, issues: ["duplicate_date"] }, { rows: 1, count: 0, issues: [] }],
    [{ rows: 1, count: null, issues: ["missing_count"] }, null],
    [null, { rows: 1, count: null, issues: ["invalid_count"] }], [null, null],
  ]);
});

test("rejects missing or ambiguous authoritative columns and invalid scope", () => {
  for (const bad of ["Fecha\tOCC %\tFecha\tOCC", "Fecha\tOCC\tOCC", "Día\tOCC"]) {
    assert.throws(() => compare(bad, guestHeader));
  }
  assert.throws(() => compare(businessHeader, "Fecha\tHuéspedes alojados"));
  assert.throws(() => compare(businessHeader, "Fecha\tFecha\tHabitaciones ocupadas"));
  assert.throws(() => compare(businessHeader, guestHeader, { property: " " }));
  assert.throws(() => compare(businessHeader, guestHeader, { from: "2024-03-02" }));
  for (const bad of ["31/02/2024", "27/02/2024", ""]) {
    assert.throws(() => compare(businessHeader + "\n" + bad + "\t10\t0", guestHeader));
  }
});

test("rejects negative, fractional, unsafe and nonnumeric values while preserving zero", () => {
  for (const invalid of ["-1", "0.4", "12%", "9007199254740992", "N/D"]) {
    const result = compare(businessHeader + "\n28/02/2024\t70\t" + invalid,
      guestHeader + "\n28/02/2024\t5\t0", { to: base.from });
    const [day] = result.review;
    assert.equal(result.coverage.comparable, 0);
    assert.deepEqual(day.business, { rows: 1, count: null, issues: ["invalid_count"] });
    assert.equal(day.guests.count, 0);
  }
});
