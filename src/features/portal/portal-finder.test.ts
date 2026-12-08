import { describe, expect, it } from "vitest";
import { findMoneyShortcut } from "./portal-finder";

describe("shortcuts to the available money sections", () => {
  it.each(["  CONTEO   MANUAL ", "conteo de caja", "caja", "CRC", "usd"])(
    "offers manual cash counting for %s independently of finance access", query => {
      expect(findMoneyShortcut(query, false)?.target).toBe("portal-cash-heading");
    });
  it.each(["Kross financiero", "Histórico de Kross"])("keeps %s scoped to a visible finance section", query => {
    expect(findMoneyShortcut(query, true)?.target).toBe("portal-finance-read");
    expect(findMoneyShortcut(query, false)).toBeUndefined();
  });
  it.each(["", "Kross", "Kross POS", "USD en facturas"])("keeps regular search results for %s", query => {
    expect(findMoneyShortcut(query, true)).toBeUndefined();
  });
});
