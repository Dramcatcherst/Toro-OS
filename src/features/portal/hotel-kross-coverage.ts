import type { HotelOperationsView } from "./hotel-operations";

export function summarizeKrossCoverage(kross: HotelOperationsView["kross"]) {
  const required = kross.items.filter(item => item.liveRequired === true);
  const fresh = required.filter(item => item.freshness === "fresh").length;
  const stale = required.filter(item => item.freshness === "stale").length;
  const unclassified = kross.items.filter(item => item.liveRequired === null).length;
  return {
    required: required.length, fresh, stale, unknown: required.length - fresh - stale,
    reference: kross.items.length - required.length - unclassified, unclassified,
    partialCoverage: kross.limitReached || unclassified > 0,
  };
}
