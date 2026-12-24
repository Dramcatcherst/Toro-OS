import { expect, it } from "vitest";
import { routeDale } from "./dale-routing";

const expiry = "2027-01-01T00:00:00Z";
const actor = {
  subject: { kind: "person" as const, key: "u1" }, organizationId: "org",
  propertyIds: ["hotel"], allowedDataScopes: ["rooms"], capabilityIds: ["inspect"],
  bindingExpiresAt: expiry,
};
const step = {
  actorKey: "u1", organizationId: "org", propertyId: "hotel", scope: "rooms",
  capability: "inspect", assigned: true, expiresAt: expiry, revision: "2",
  currentRevision: "2", mode: "read" as const, received: false,
};
const now = Date.parse("2026-12-20T00:00:00Z");
type Step = Parameters<typeof routeDale>[3][number];
const run = (delta: Partial<Step>) => routeDale(" dale ", "direct", actor, [{ ...step, ...delta }], now);
it("reads only the scoped step", () => expect(run({})).toBe("read"));
it("requires writer checks", () => expect(run({mode:"standard"})).toBe("check_writer"));
it("never approves", () => expect(run({mode:"approval"})).toBe("explicit_approval_required"));
it("reuses receipts", () => expect(run({received:true})).toBe("existing_receipt"));
it("refreshes stale steps", () => expect(run({revision:"1"})).toBe("refresh"));
for (const delta of [{actorKey:"u2"},{organizationId:"other"},{propertyId:"other"},
  {scope:"finance"},{capability:"write"},{assigned:false},{expiresAt:"invalid"}]) {
  it("denies " + Object.keys(delta)[0], () => expect(run(delta)).toBe("deny"));
}
for (const origin of ["relay","timer","quoted"] as const) {
  it("ignores " + origin, () => expect(routeDale("DALE",origin,actor,[step],now)).toBe("ignore"));
}
it("rejects expired binding", () => expect(routeDale("DALE","direct",actor,[step],Date.parse(expiry))).toBe("deny"));
it("requires identity", () => expect(routeDale("DALE","direct",null,[step],now)).toBe("deny"));
it("clarifies ambiguity", () => expect(routeDale("DALE","direct",actor,[step,step],now)).toBe("clarify"));
it("does not imply global direction", () => expect(routeDale("DALE","direct",actor,[],now)).toBe("lookup_authorized_next"));

it("refreshes a stale step even if a prior receipt exists", () => expect(run({revision:"1",received:true})).toBe("refresh"));
