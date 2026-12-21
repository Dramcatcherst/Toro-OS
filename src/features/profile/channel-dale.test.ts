import { routeEmployeeDale, classifyEmployeeReceipt } from "./employee-dale";
import { expect, it } from "vitest";
import { resolveChannelDale } from "./channel-dale";

type Context = Parameters<typeof resolveChannelDale>[2];
function fixture(transport: "portal" | "whatsapp"): Context {
  const subject = { kind: "person" as const, key: "alexandra_reception" };
  const channel = {
    transport, runtime: transport === "portal" ? "portal" as const : "openclaw" as const,
    channelAccountKey: transport, senderKeyDigest: (transport === "portal" ? "a" : "b").repeat(64),
  };
  const scope = { organizationId: "org", propertyIds: ["hotel"], subject };
  const expiresAt = "2027-01-01T00:00:00Z";
  return {
    request: { ...channel, now: "2026-12-20T12:00:00Z" },
    records: [{ ...channel, ...scope, bindingKey: transport, status: "verified",
      verifiedAt: "2026-12-01T00:00:00Z", expiresAt }],
    authority: { ...scope, active: true, roleProfile: "reception", allowedDataScopes: ["work_org"],
      capabilityIds: ["operations.read"], peopleAssistantAuthorized: false },
    device: { deviceKey: "terminal", deviceStatus: "verified", deviceExpiresAt: expiresAt },
    pending: [{ organizationId: "org", propertyId: "hotel", actorKey: subject.key,
      scope: "work_org", capability: "operations.read", assigned: true, revision: "3",
      currentRevision: "3", mode: "read", received: false, expiresAt }],
  };
}

const route = (c: Context) => resolveChannelDale(" dale ", "direct", c);
for (const transport of ["portal", "whatsapp"] as const) {
  it(transport + " routes a verified read", () => expect(route(fixture(transport))).toBe("read"));
  const cases: Record<string, (c: Context) => void> = {
    revoked: c => { c.records[0].status = "revoked"; },
    expired: c => { c.request.now = c.records[0].expiresAt; },
    ambiguous: c => { c.records = [...c.records, ...c.records]; },
    disabled: c => { c.authority.active = false; },
    device: c => { c.device.deviceStatus = "revoked"; },
    staleDevice: c => { c.device.deviceExpiresAt = c.request.now; },
    role: c => { c.authority.roleProfile = "owner_executive"; },
    identity: c => { c.authority.subject = { kind: "person", key: "other" }; },
    property: c => { c.authority.propertyIds = ["other"]; },
    capability: c => { c.authority.capabilityIds = []; },
    mixed: c => { c.pending = [...c.pending, { ...c.pending[0], actorKey: "other" }]; },
    wrongRuntime: c => {
      c.request.runtime = transport === "portal" ? "openclaw" : "portal";
      c.records[0].runtime = c.request.runtime;
    },
  };
  for (const [name, change] of Object.entries(cases)) {
    it(transport + " denies " + name, () => {
      const c = fixture(transport);
      change(c);
      expect(route(c)).toBe("deny");
    });
  }
}
it("routes to the existing receipt after changing channels", () => {
  const portal = fixture("portal");
  const wa = fixture("whatsapp");
  expect(route(portal)).toBe("read");
  wa.pending = [{ ...portal.pending[0], received: true }];
  expect(route(wa)).toBe("existing_receipt");
});
it("ignores quoted commands", () => {
  expect(resolveChannelDale("DALE", "quoted", fixture("whatsapp"))).toBe("ignore");
});

const scope = {
  employeeId: "employee", userId: "account", identityId: "binding",
  subjectKey: "alexandra_reception", roleCode: "EMPLOYEE", roleProfile: "reception",
  propertyId: "hotel", membershipActive: true, employmentCurrent: true,
};
const row = {
  status: "resolved", org_id: "org", employee_id: "employee", user_id: "account",
  identity_id: "binding", role_codes: ["EMPLOYEE"],
};
for (const transport of ["portal", "whatsapp"] as const) {
  const call = (change = {}, result: unknown = row) =>
    routeEmployeeDale("DALE", "direct", fixture(transport), { ...scope, ...change },
      async (_, args) => ({data: result, error: args.p_channel !== transport}));
  it(transport + " checks employee authority", async () => expect(await call()).toBe("read"));
  for (const delta of [{propertyId:""}, {propertyId:"other"}, {employmentCurrent:false},
    {membershipActive:false}, {subjectKey:"different"}, {roleProfile:"other"}]) {
    it(transport + " blocks scope " + JSON.stringify(delta), async () =>
      expect(await call(delta)).toBe("deny"));
  }
  for (const delta of [{employee_id:"other"}, {user_id:"other"}, {org_id:"other"},
    {identity_id:"other"}, {role_codes:[]}, {status:"denied"}]) {
    it(transport + " blocks RPC " + Object.keys(delta)[0], async () =>
      expect(await call({}, {...row, ...delta})).toBe("deny"));
  }
  it(transport + " fails closed on RPC outage", async () => {
    const result = await routeEmployeeDale("DALE","direct",fixture(transport),scope,
      async () => { throw new Error("offline"); });
    expect(result).toBe("deny");
  });
}
it.each([
  ["requested","pending"], ["executing","pending"], ["pending_approval","approval"],
  ["blocked","review"], ["failed","review"], ["verification_failed","review"],
  ["succeeded","review"], ["unknown","review"],
])("does not replay %s", (status, expected) => {
  expect(classifyEmployeeReceipt(status,null,Date.now())).toBe(expected);
});
it("requires verification in the past", () => {
  const now = Date.parse("2026-12-20T10:00:00Z");
  expect(classifyEmployeeReceipt("succeeded","2026-12-20T09:59:00Z",now)).toBe("verified");
  expect(classifyEmployeeReceipt("succeeded","2026-12-20T10:01:00Z",now)).toBe("review");
});
