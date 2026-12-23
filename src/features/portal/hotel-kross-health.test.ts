import { describe, expect, it } from "vitest";
import { HOTEL_OPERATIONS_SCOPE, projectHotelKrossHealth } from "./hotel-operations";
const now = "2026-12-23T19:10:00Z";
const row = {
  id: null, org_id: HOTEL_OPERATIONS_SCOPE.orgId, property_id: HOTEL_OPERATIONS_SCOPE.propertyId,
  source_name: "Synthetic current source", snapshot_kind: "arrivals_departures_snapshot",
  source_as_of: "2026-12-23T19:00:00Z", observed_at: "2026-12-23T19:01:00Z",
  live_required: true, freshness_status: "fresh", safe_for_current_state: true,
  use_as_current_state: true, max_expected_age: "01:00:00",
};
describe("projectHotelKrossHealth admission", () => {
  it.each([
    { use_as_current_state: false }, { use_as_current_state: undefined },
    { max_expected_age: null }, { max_expected_age: undefined },
    { max_expected_age: "00:05:00" },
    { snapshot_kind: "forecast_aggregate_staging" },
    { freshness_status: "unbounded" },
    { live_required: false },
    { observed_at: "2026-12-23T18:59:00Z" },
    { observed_at: "2026-12-23T19:11:00Z" },
  ])("keeps invalid, legacy or forecast evidence informational %j", override => {
    const result = projectHotelKrossHealth([{ ...row, ...override }], now);
    expect(result.items[0]?.freshness).toBe("unknown");
    expect(result.occupancy).toBeNull();
  });
  it("keeps prior day data stale rather than claiming today's operation", () => {
    expect(projectHotelKrossHealth([{ ...row, source_as_of: "2026-12-22T19:34:00Z" }], now).items[0]?.freshness).toBe("stale");
  });
  it("supports a truly admitted source without fabricating occupancy", () => {
    const result = projectHotelKrossHealth([row], now);
    expect(result.items[0]?.freshness).toBe("fresh");
    expect(result.occupancy).toBeNull();
  });
});
