import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import type { OwnerAttentionItem } from "@/features/attention/owner-attention";
import {
  formatAlertDelivery,
  directOperationalQueryDigest,
  prepareDirectOperationalQuery,
  type DirectOperationalQuery,
  type DirectQueryBinding,
  type DirectQueryContext,
  moduleAlertRoute,
  moduleAlertSignal,
  ownerAttentionSignal,
  prepareAlertDelivery,
  prepareToroMailAlertDelivery,
  validateAlertDeliveryReceipt,
  validateToroMailAlertDeliveryReceipt,
  roomBindingRole,
  type WhatsAppGroupBinding,
} from "./alert-delivery";

const ownerItem: OwnerAttentionItem = {
  key: "invoice-1", dedupeRef: "obligation-1", kind: "invoice",
  title: "Proveedor — factura pendiente", priority: "high", state: "unpaid",
  dueDate: "2026-10-14", amount: 100, currency: "USD", ownerAgent: "FIONA",
  humanOwner: "Gerencia", sourceSystem: "TORO Finance", sourceUrl: null, mailbox: null,
};

const verifiedManagementGroup: WhatsAppGroupBinding = {
  orgId: "org-hotel", scope: "organization", privacy: "restricted",
  id: "binding-management", channel: "whatsapp", provider: "openclaw", endpointKind: "group",
  businessRole: roomBindingRole("management"), authStatus: "connected", ingestionStatus: "healthy",
  verificationStatus: "verified", sendEnabled: true, active: true, lastEventAt: "2026-10-13T20:00:00Z",
  healthCheckedAt: "2026-10-13T20:00:00Z",
};

// A caller must supply its protected scope and health policy; an event is not a probe.
const messageBudget = { maxFieldBytes: 1024, maxMessageBytes: 4096 };
const deliveryContext = { messageBudget, orgId: "org-hotel", nowMs: Date.parse("2026-10-13T20:01:00Z"), maxHealthAgeMs: 120_000 };
const prepare = (signal = managementSignal(), bindings = [verifiedManagementGroup]) =>
  prepareAlertDelivery(signal, bindings, deliveryContext);

function managementSignal() {
  return ownerAttentionSignal(ownerItem, {
    orgId: "org-hotel",
    version: "7", summary: "La factura sigue pendiente de validación.",
    impact: "El servicio podría suspenderse.", requiredAction: "Validar evidencia y decidir el pago.",
    owner: "Gerencia", dueAt: "14 oct 2026 · 10:00 CR", sourceCutoff: "13 oct 2026 · 22:00 CR",
  });
}

describe("TORO alert delivery routing", () => {
  it("keeps Owner Attention in the restricted management room", () => {
    const signal = managementSignal();
    expect(signal.room).toBe("management");
    expect(signal.privacy).toBe("restricted");
  });

  it("routes HR and utility module alerts through explicit policy", () => {
    expect(moduleAlertRoute("people_hr")).toEqual({ room: "people", privacy: "restricted" });
    expect(moduleAlertRoute("utilities_sustainability")).toEqual({ room: "operations", privacy: "internal" });
    expect(moduleAlertRoute("unknown")).toBeNull();
  });

  it("refuses a module without an approved room instead of guessing", () => {
    expect(() => moduleAlertSignal({
      orgId: "org-hotel",
      moduleKey: "unknown", alertKey: "a1", version: "1", priority: "high", title: "Alerta",
      summary: "Resumen", impact: "Impacto", requiredAction: "Acción", owner: "Responsable",
      dueAt: "Hoy", sourceSystem: "TORO", sourceCutoff: "Ahora", sourceRef: "ref-1",
    })).toThrow("no approved TORO room policy");
  });

  it("does not treat the verified phone binding as a group destination", () => {
    const candidate = prepare(managementSignal(), [{
      ...verifiedManagementGroup, id: "toro-interno", endpointKind: "phone",
    }]);
    expect(candidate.status).toBe("blocked");
    expect(candidate.destinationBindingId).toBeNull();
    expect(candidate.blockers).toEqual(["verified_group_binding_missing"]);
  });

  it("requires one observed, verified and healthy group binding", () => {
    const ready = prepare();
    expect(ready.status).toBe("ready");
    expect(ready.destinationBindingId).toBe("binding-management");
    const unobserved = prepare(managementSignal(), [{ ...verifiedManagementGroup, healthCheckedAt: null }]);
    expect(unobserved.status).toBe("blocked");
  });

  it("fails closed when more than one destination claims the same room", () => {
    const candidate = prepare(managementSignal(), [
      verifiedManagementGroup, { ...verifiedManagementGroup, id: "binding-management-2" },
    ]);
    expect(candidate.status).toBe("blocked");
    expect(candidate.blockers).toEqual(["ambiguous_group_binding"]);
  });

  it("formats an actionable message under 120 words", () => {
    const message = formatAlertDelivery(managementSignal(), messageBudget);
    for (const label of ["Qué pasó:", "Impacto:", "Acción:", "Responsable:", "Plazo:", "Fuente/corte:", "Referencia:"]) {
      expect(message).toContain(label);
    }
    expect(message.split(/\s+/).length).toBeLessThanOrEqual(120);
  });

  it("keys idempotency by destination, source alert and version", () => {
    const first = prepare();
    const next = prepare({ ...managementSignal(), version: "8" });
    expect(first.dedupeKey).not.toBe(next.dedupeKey);
    expect(first.dedupeKey).toMatch(/^alert-delivery-v2:[a-f0-9]{64}$/);
    expect(first.dedupeKey).toBe(prepare().dedupeKey);
  });

  it.each([
    { orgId: "org-other" }, { orgId: "" }, { scope: "private" as const },
    { scope: "shared" as const }, { privacy: "internal" as const },
  ])("blocks a destination outside the exact protected alert scope: %j", (change) => {
    const candidate = prepare(managementSignal(), [{ ...verifiedManagementGroup, ...change }]);
    expect(candidate.status).toBe("blocked");
    expect(candidate.destinationBindingId).toBeNull();
  });

  it("requires signal and protected context organizations to match", () => {
    for (const orgId of ["", "org-other"]) {
      const candidate = prepare({ ...managementSignal(), orgId });
      expect(candidate.status).toBe("blocked");
      expect(candidate.destinationBindingId).toBeNull();
    }
  });

  it.each([null, "not-a-date", "2000-01-01T00:00:00Z", "2026-10-13T20:01:01Z"])(
    "blocks missing, invalid, stale or future successful health checks: %s", (healthCheckedAt) => {
      expect(prepare(managementSignal(), [{ ...verifiedManagementGroup, healthCheckedAt }]).status).toBe("blocked");
    },
  );

  it("uses the trusted health window without treating message inactivity as failure", () => {
    expect(prepare(managementSignal(), [{ ...verifiedManagementGroup, lastEventAt: null }]).status).toBe("ready");
    expect(prepareAlertDelivery(managementSignal(), [verifiedManagementGroup], {
      ...deliveryContext, maxHealthAgeMs: 30_000,
    }).status).toBe("blocked");
    for (const maxHealthAgeMs of [0, -1, Number.NaN]) {
      expect(prepareAlertDelivery(managementSignal(), [verifiedManagementGroup], {
        ...deliveryContext, maxHealthAgeMs,
      }).status).toBe("blocked");
    }
  });

  it("rejects an impossible calendar date even when Date.parse normalizes it into the health window", () => {
    expect(prepareAlertDelivery(managementSignal(), [{
      ...verifiedManagementGroup, healthCheckedAt: "2026-02-31T20:00:00Z",
    }], { ...deliveryContext, nowMs: Date.parse("2026-03-03T20:01:00Z") }).status).toBe("blocked");
  });

  it("does not collide when delimiters move between source identity fields", () => {
    const first = prepare({ ...managementSignal(), sourceKey: "x:y", version: "z" });
    const second = prepare({ ...managementSignal(), sourceKey: "x", version: "y:z" });
    expect(first.dedupeKey).not.toBe(second.dedupeKey);
    expect(first.dedupeKey).not.toBe(prepare(
      { ...managementSignal(), sourceKey: "x:y", version: "z" },
      [{ ...verifiedManagementGroup, id: "other-binding" }],
    ).dedupeKey);
  });
});


describe("C50-01 protected alert byte budget", () => {
  it("rejects giant tokens before a delivery can become ready", () => {
    const signal = { ...managementSignal(), title: "x".repeat(20_000) };
    expect(() => formatAlertDelivery(signal, messageBudget)).toThrow();
    expect(prepare(signal)).toMatchObject({ status: "blocked", destinationBindingId: null, message: "" });
    expect(prepare({ ...managementSignal(), sourceRef: "reference:" + "x".repeat(20_000) })).toMatchObject({
      status: "blocked", destinationBindingId: null, message: "",
    });
  });

  it("counts UTF-8 bytes and keeps complete provenance without word clipping", () => {
    const sourceRef = "fixture reference with more than eight words and an exact immutable identity";
    const signal = { ...managementSignal(), title: "🐂".repeat(257), sourceRef };
    expect(() => formatAlertDelivery(signal, messageBudget)).toThrow();
    const message = formatAlertDelivery({ ...signal, title: "🐂".repeat(256) }, messageBudget);
    expect(message).toContain(`Referencia: ${sourceRef}`);
    expect(Buffer.byteLength(message, "utf8")).toBeLessThanOrEqual(messageBudget.maxMessageBytes);
  });

  it("enforces the caller total budget even when individual fields fit", () => {
    const signal = managementSignal();
    const exact = Buffer.byteLength(formatAlertDelivery(signal, messageBudget), "utf8");
    expect(formatAlertDelivery(signal, { maxFieldBytes: 100, maxMessageBytes: exact })).toBeTruthy();
    expect(() => formatAlertDelivery(signal, { maxFieldBytes: 100, maxMessageBytes: exact - 1 })).toThrow();
    expect(prepareAlertDelivery(signal, [verifiedManagementGroup], {
      ...deliveryContext, messageBudget: { maxFieldBytes: 100, maxMessageBytes: exact - 1 },
    })).toMatchObject({ status: "blocked", destinationBindingId: null, message: "" });
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY, 1.5])("rejects an invalid protected budget: %s", (maxMessageBytes) => {
    expect(prepareAlertDelivery(managementSignal(), [verifiedManagementGroup], {
      ...deliveryContext, messageBudget: { maxFieldBytes: 10, maxMessageBytes },
    }).status).toBe("blocked");
  });
});


describe("runtime JSON alert validation", () => {
const signal: Parameters<typeof prepareAlertDelivery>[0] = {
  orgId: "fixture-hotel", sourceKind: "module_alert", sourceKey: "fixture-water-1", version: "1",
  room: "operations", privacy: "internal", priority: "high", title: "Revisar suministro de agua",
  summary: "Caso sintético sin datos de huéspedes.", impact: "Preparación de una unidad de prueba.",
  requiredAction: "Comprobar y registrar resultado.", owner: "Responsable propuesto",
  dueAt: "Plazo propuesto por confirmar", sourceSystem: "Prueba TORO", sourceCutoff: "7 nov 2026 · 02:00 CR",
  sourceRef: "fixture:water:001",
};
const binding = {
  id: "fixture-group-operations", orgId: "fixture-hotel", scope: "organization", privacy: "internal",
  channel: "whatsapp", provider: "openclaw", endpointKind: "group", businessRole: roomBindingRole("operations"),
  authStatus: "connected", ingestionStatus: "healthy", verificationStatus: "verified",
  sendEnabled: true, active: true, lastEventAt: null, healthCheckedAt: "2026-11-07T08:00:00Z",
};
const context = {
  orgId: "fixture-hotel", nowMs: Date.parse("2026-11-07T08:01:00Z"), maxHealthAgeMs: 120000,
  messageBudget: {maxFieldBytes: 1024, maxMessageBytes: 4096},
};
const clone = <T,>(x: T): T => structuredClone(x);
const prepareRuntime = (s: unknown, b: unknown, c: unknown) => prepareAlertDelivery(s as Parameters<typeof prepareAlertDelivery>[0], b as Parameters<typeof prepareAlertDelivery>[1], c as Parameters<typeof prepareAlertDelivery>[2]);
const negativeCases: Array<[string, () => [unknown, unknown]]> = [
  ["AD20-01 null signal", () => [null, [binding]]],
  ["AD20-02 array signal", () => [[], [binding]]],
  ["AD20-03 unsupported origin", () => [{...signal, sourceKind:"external_freeform"}, [binding]]],
  ["AD20-04 unsupported room", () => [{...signal, room:"guests"}, [{...binding, businessRole:"room:guests"}]]],
  ["AD20-05 unsupported privacy", () => [{...signal, privacy:"public"}, [binding]]],
  ["AD20-06 unsupported priority", () => [{...signal, priority:"urgent"}, [binding]]],
  ["AD20-07 missing case identity", () => [{...signal, sourceKey:"  "}, [binding]]],
  ["AD20-08 missing version", () => [{...signal, version:"\t"}, [binding]]],
  ["AD20-09 missing subject", () => [{...signal, title:" "}, [binding]]],
  ["AD20-10 missing summary", () => [{...signal, summary:" "}, [binding]]],
  ["AD20-11 missing impact", () => [{...signal, impact:" "}, [binding]]],
  ["AD20-12 missing next action", () => [{...signal, requiredAction:" "}, [binding]]],
  ["AD20-13 missing responsible role", () => [{...signal, owner:" "}, [binding]]],
  ["AD20-14 missing due statement", () => [{...signal, dueAt:" "}, [binding]]],
  ["AD20-15 missing source system", () => [{...signal, sourceSystem:" "}, [binding]]],
  ["AD20-16 missing source cutoff", () => [{...signal, sourceCutoff:" "}, [binding]]],
  ["AD20-17 missing source reference", () => [{...signal, sourceRef:" "}, [binding]]],
  ["AD20-18 blank destination identity", () => [signal, [{...binding, id:" "}]]],
  ["AD20-19 string active flag", () => [signal, [{...binding, active:"false"}]]],
  ["AD20-20 string send flag", () => [signal, [{...binding, sendEnabled:"false"}]]],
];
for (const [name, scenario] of negativeCases) {
  it(name, () => {
    const [s,b] = scenario();
    const result = prepareRuntime(clone(s), clone(b), clone(context));
    assert.equal(result.status, "blocked");
    assert.equal(result.destinationBindingId, null);
  });
}
it("compatibility: valid alert remains ready, localized dates and opaque refs preserved", () => {
  const r = prepareRuntime(clone(signal), [clone(binding)], clone(context));
  assert.equal(r.status, "ready");
  assert.equal(r.destinationBindingId, binding.id);
  assert.ok(r.message.includes(signal.dueAt));
  assert.ok(r.message.includes(signal.sourceCutoff));
  assert.ok(r.message.includes(signal.sourceRef));
  assert.match(r.dedupeKey,/^alert-delivery-v2:[a-f0-9]{64}$/);
  assert.equal(r.dedupeKey,prepareRuntime(clone(signal),[clone(binding)],clone(context)).dedupeKey);
  assert.notEqual(r.dedupeKey,prepareRuntime({...signal,version:"2"},[clone(binding)],clone(context)).dedupeKey);
});
it("isolation: other organization, private scope and phone cannot become the group", () => {
  for (const change of [{orgId:"fixture-other"},{scope:"private"},{endpointKind:"phone"},{privacy:"invalid"}]) {
    assert.equal(prepareRuntime(signal,[{...binding,...change}],context).status,"blocked");
  }
});
it("health: stale, future, impossible and traffic-only checks fail closed", () => {
  for (const healthCheckedAt of [null,"2026-11-07T07:00:00Z","2026-11-07T08:02:00Z","2026-02-31T00:00:00Z","not-a-date"]) {
    assert.equal(prepareRuntime(signal,[{...binding,healthCheckedAt}],context).status,"blocked");
  }
});
it("ambiguity: two eligible groups never select one arbitrarily", () => {
  const r=prepareRuntime(signal,[binding,{...binding,id:"fixture-second"}],context);
  assert.equal(r.status,"blocked"); assert.equal(r.destinationBindingId,null);
});
it("budgets: UTF-8 field and total limits retained", () => {
  assert.throws(()=>formatAlertDelivery({...signal,title:"🐂".repeat(257)},context.messageBudget));
  const message=formatAlertDelivery(signal,context.messageBudget);
  const bytes=Buffer.byteLength(message,"utf8");
  assert.throws(()=>formatAlertDelivery(signal,{maxFieldBytes:100,maxMessageBytes:bytes-1}));
});
it("malformed collection and members block without an unexpected exception", () => {
  for(const bindings of [null,{},[null],[false],[[]]]) {
    const r=prepareRuntime(signal,bindings,context);
    assert.equal(r.status,"blocked");assert.equal(r.destinationBindingId,null);
  }
});
it("invalid context cannot select a destination", () => {
  for(const c of [null,{}, {...context,nowMs:NaN},{...context,maxHealthAgeMs:0},{...context,orgId:"fixture-other"}]) {
    const r=prepareRuntime(signal,[binding],c);
    assert.equal(r.status,"blocked");assert.equal(r.destinationBindingId,null);
  }
});
it("required fields cannot be removed or replaced by JSON nonstrings", () => {
  for(const field of Object.keys(signal)) {
    for(const bad of [undefined,null,0,false,{},[]]) {
      const r=prepareRuntime({...signal,[field]:bad},[binding],context);
      assert.equal(r.status,"blocked",field);assert.equal(r.destinationBindingId,null);
    }
  }
});
it("rejected signal never leaves a renderable message", () => {
  for(const change of [{owner:" "},{priority:"invalid"},{room:"invalid"}]) {
    const r=prepareRuntime({...signal,...change},[binding],context);
    assert.equal(r.message,"");
  }
});

it("keeps Owner Attention restricted to management", () => {
 const r = prepareRuntime({...signal,sourceKind:"owner_attention"},[binding],context);
 assert.equal(r.status,"blocked"); assert.equal(r.destinationBindingId,null); assert.equal(r.message,"");
});
it("excludes invalid non-JSON identities from dedupe serialization", () => {
  const cycle: Record<string, unknown> = {}; cycle.self = cycle;
  for (const value of [BigInt(1), cycle]) {
    for (const field of ["sourceKind", "sourceKey", "version"]) {
      const r = prepareRuntime({...signal, [field]: value}, [binding], context);
      assert.equal(r.status, "blocked"); assert.equal(r.destinationBindingId, null);
    }
    assert.equal(prepareRuntime(signal, [binding], {...context, orgId: value}).status, "blocked");
  }
});

});


describe("TORO Mail to OpenClaw alert routing", () => {
  const prepareMail = (input: Parameters<typeof prepareToroMailAlertDelivery>[0], bindings: WhatsAppGroupBinding[]) =>
    prepareToroMailAlertDelivery(input, bindings, deliveryContext);
  const hash = `sha256:${"a".repeat(64)}`;
  const mailAlert = {
    orgId: "org-hotel",
    scope: "organization" as const,
    accountId: "hotel-mail",
    providerMessageIdHash: hash,
    privacyReviewed: true,
    alertClass: "guest_service" as const,
    version: "1",
    priority: "high" as const,
    title: "Seguimiento de huésped",
    summary: "El caso requiere revisión humana.",
    impact: "La respuesta está pendiente.",
    requiredAction: "Verificar el caso y preparar respuesta.",
    owner: "Recepción",
    dueAt: "Hoy",
    sourceSystem: "Gmail hotel",
    sourceCutoff: "16 oct 2026 · 08:00 CR",
  };
  const receptionBinding: WhatsAppGroupBinding = {
    ...verifiedManagementGroup,
    id: "binding-reception",
    privacy: "internal",
    businessRole: roomBindingRole("reception"),
  };

  it("routes hotel guest-service mail only to a verified reception group", () => {
    const decision = prepareMail(mailAlert, [receptionBinding]);
    expect(decision).toMatchObject({
      status: "ready",
      target: "reception_group",
      blockers: [],
    });
    expect(decision.candidate?.destinationBindingId).toBe("binding-reception");
  });

  it("routes hotel financial evidence to restricted management", () => {
    const decision = prepareMail({
      ...mailAlert,
      alertClass: "financial_evidence",
      title: "Comprobante por verificar",
      owner: "Gerencia",
    }, [verifiedManagementGroup]);
    expect(decision).toMatchObject({
      status: "ready",
      target: "management_group",
      candidate: { privacy: "restricted", room: "management" },
    });
  });

  it("never leaks personal or third-party mail into hotel groups", () => {
    const decision = prepareMail({
      ...mailAlert,
      scope: "personal",
      orgId: null,
      alertClass: "security",
    }, [verifiedManagementGroup, receptionBinding]);
    expect(decision).toEqual({
      status: "blocked",
      target: "owner_direct",
      candidate: null,
      blockers: ["verified_owner_direct_binding_missing"],
    });
  });

  it("forwards the protected organization, health window and message budget to the shared delivery guard", () => {
    const wrongOrg = prepareMail({ ...mailAlert, orgId: "org-other" }, [receptionBinding]);
    expect(wrongOrg.status).toBe("blocked");
    expect(wrongOrg.candidate?.destinationBindingId).toBeNull();
    for (const context of [
      { ...deliveryContext, nowMs: deliveryContext.nowMs + 120_000 },
      { ...deliveryContext, messageBudget: { maxFieldBytes: 10, maxMessageBytes: 30 } },
    ]) {
      const decision = prepareToroMailAlertDelivery(mailAlert, [receptionBinding], context);
      expect(decision.status).toBe("blocked");
      expect(decision.candidate?.destinationBindingId).toBeNull();
    }
  });

  it("keeps malformed scope and truthy privacy strings out of hotel groups", () => {
    for (const patch of [{ scope: "unknown" }, { orgId: null }, { privacyReviewed: "false" }, { alertClass: "unknown" }]) {
      const decision = prepareMail({ ...mailAlert, ...patch } as never, [receptionBinding]);
      expect(decision.status).toBe("blocked");
      expect(decision.candidate?.destinationBindingId ?? null).toBeNull();
    }
  });

  it("requires privacy review and a hashed provider reference", () => {
    const decision = prepareMail({
      ...mailAlert,
      privacyReviewed: false,
      providerMessageIdHash: "raw-provider-id",
    }, [receptionBinding]);
    expect(decision).toEqual({
      status: "blocked",
      target: "reception_group",
      candidate: null,
      blockers: ["privacy_review_required", "hashed_source_reference_required"],
    });
  });

  it("treats provider acceptance as distinct from verified delivery", () => {
    const decision = prepareMail(mailAlert, [receptionBinding]);
    const accepted = validateToroMailAlertDeliveryReceipt(decision, {
      receiptId: "receipt-1",
      dedupeKey: decision.candidate!.dedupeKey,
      destinationBindingId: "binding-reception",
      providerStatus: "accepted",
      attemptedAt: "2026-10-16T14:00:00Z",
      deliveredAt: null,
      readbackAt: null,
    }, undefined, Date.parse("2026-10-16T14:00:03Z"));
    expect(accepted).toEqual({ valid: true, deliveryVerified: false, errors: [] });

    const attempt = { ...decision.candidate!, attemptedAt: "2026-10-16T14:00:00Z", providerMessageHash: "b".repeat(64) };
    const delivered = validateToroMailAlertDeliveryReceipt(decision, {
      receiptId: "receipt-2",
      providerMessageHash: attempt.providerMessageHash,
      dedupeKey: decision.candidate!.dedupeKey,
      destinationBindingId: "binding-reception",
      providerStatus: "delivered",
      attemptedAt: "2026-10-16T14:00:00Z",
      deliveredAt: "2026-10-16T14:00:01Z",
      readbackAt: "2026-10-16T14:00:02Z",
    }, attempt, Date.parse("2026-10-16T14:00:03Z"));
    expect(delivered).toEqual({ valid: true, deliveryVerified: true, errors: [] });
    const observed = { receiptId: "receipt-observed", dedupeKey: attempt.dedupeKey, destinationBindingId: "binding-reception",
      providerStatus: "delivered" as const, attemptedAt: attempt.attemptedAt, deliveredAt: attempt.attemptedAt,
      readbackAt: attempt.attemptedAt, providerMessageHash: attempt.providerMessageHash };
    for (const otherAttempt of [undefined, { ...attempt, dedupeKey: "unrelated" }, { ...attempt, destinationBindingId: "another-room" }]) {
      expect(validateToroMailAlertDeliveryReceipt(decision, observed, otherAttempt, Date.parse("2026-10-16T14:00:03Z")))
        .toMatchObject({ valid: false, deliveryVerified: false });
    }
  });
});

describe("WhatsApp provider delivery readback", () => {
  const attempt = { status: "ready", dedupeKey: "fixture-case", destinationBindingId: "fixture-room",
    providerMessageHash: "e".repeat(64), attemptedAt: "2026-12-02T23:59:59.123456Z" };
  const receipt = { receiptId: "fixture-readback", dedupeKey: attempt.dedupeKey, destinationBindingId: attempt.destinationBindingId,
    providerStatus: "delivered", attemptedAt: "2026-12-02T17:59:59.123456-06:00", deliveredAt: "2026-12-02T23:59:59.123457Z",
    readbackAt: "2026-12-03T00:00:00.000000Z", providerMessageHash: attempt.providerMessageHash };
  const observed = Date.parse("2026-12-03T00:00:01Z");
  it("accepts the same attempt through offsets and a change of business date", () => {
    expect(validateAlertDeliveryReceipt(attempt, receipt, observed)).toEqual({ valid: true, deliveryVerified: true, errors: [] });
  });
  it.each([
    ["wrong submission", { attemptedAt: "2026-12-02T23:59:59.123455Z" }],
    ["wrong provider message", { providerMessageHash: "a".repeat(64) }],
    ["missing provider reference", { providerMessageHash: null }],
    ["foreign destination", { destinationBindingId: "other" }],
    ["another work unit", { dedupeKey: "other" }],
    ["missing receipt id", { receiptId: 12 }],
    ["unrecognized status", { providerStatus: "queued" }],
    ["impossible date", { deliveredAt: "2026-11-31T00:00:00Z" }],
    ["missing offset", { deliveredAt: "2026-12-02T23:59:59" }],
    ["delivery before attempt by a microsecond", { deliveredAt: "2026-12-02T23:59:59.123455Z" }],
    ["readback before delivery by a microsecond", { readbackAt: "2026-12-02T23:59:59.123456Z" }],
    ["future readback", { readbackAt: "2026-12-03T00:00:02Z" }],
    ["legacy local timestamp without readback", { readbackAt: null }],
    ["status conflicts with delivery time", { providerStatus: "failed" }],
  ])("rejects %s", (_, patch) => {
    expect(validateAlertDeliveryReceipt(attempt, { ...receipt, ...patch }, observed)).toMatchObject({ valid: false, deliveryVerified: false });
  });
  it.each(["failed", "accepted"])("records %s without certifying delivery", (providerStatus) => {
    const result = validateAlertDeliveryReceipt(attempt, { ...receipt, providerStatus, deliveredAt: null }, observed);
    expect(result).toEqual({ valid: true, deliveryVerified: false, errors: [] });
  });
  it("uses distinct operator exit codes and keeps identifiers out of the transcript", () => {
    const directory = mkdtempSync(join(tmpdir(), "toro-alert-receipt-"));
    try {
      const original = join(directory, "attempt.json");
      const readback = join(directory, "observed.json");
      const at = "2020-01-01T00:00:00Z";
      writeFileSync(original, JSON.stringify({ ...attempt, attemptedAt: at }));
      for (const [status, code] of [["delivered", 0], ["accepted", 2], ["failed", 2], ["unexpected", 1]] as const) {
        writeFileSync(readback, JSON.stringify({ ...receipt, attemptedAt: at, readbackAt: at,
          providerStatus: status, deliveredAt: status === "delivered" ? at : null }));
        const run = spawnSync(process.execPath, ["scripts/comms/verify-alert-receipt.mjs", original, readback], { encoding: "utf8" });
        expect(run.status).toBe(code);
        expect(JSON.parse(run.stdout).deliveryVerified).toBe(code === 0);
        for (const privateValue of [directory, receipt.receiptId, attempt.dedupeKey, attempt.destinationBindingId, attempt.providerMessageHash]) {
          expect(run.stdout + run.stderr).not.toContain(privateValue);
        }
      }
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
  it("rejects an unready origin, an uncorrelated legacy receipt and malformed observations", () => {
    for (const [a, r] of [[null, receipt], [{ ...attempt, status: "blocked" }, receipt], [{ ...attempt, providerMessageHash: null }, receipt],
      [{ ...attempt, attemptedAt: null }, receipt], [attempt, null]]) {
      expect(validateAlertDeliveryReceipt(a, r, observed)).toMatchObject({ valid: false, deliveryVerified: false });
    }
    expect(validateAlertDeliveryReceipt(attempt, receipt, NaN).valid).toBe(false);
  });
});


describe("evidence-first direct operational query preparation", () => {
  const query: DirectOperationalQuery = {
    orgId: "fixture-org", objectKey: "fixture-obligation", periodKey: "fixture-period",
    version: "v1", purpose: "confirm-status", recipientUserId: "fixture-user",
    recipientEmployeeId: "fixture-employee", privacy: "restricted",
    title: "Consulta de prueba", observedFact: "Se encontró un aviso, no una liquidación.",
    sourceRef: "fixture:source", sourceCutoff: "2026-12-10T20:00:00Z",
    missingDecision: "¿Cuál es el estado?", dueLabel: "Fecha contractual de prueba",
    options: ["Pagado — referencia", "Pendiente — fecha prevista", "En revisión — motivo"],
  };
  const binding: DirectQueryBinding = {
    id: "fixture-direct-binding", orgId: query.orgId, userId: query.recipientUserId,
    employeeId: query.recipientEmployeeId, accountBindingId: "fixture-account",
    scope: "organization", privacy: "restricted", channel: "whatsapp", provider: "openclaw",
    endpointKind: "direct", verificationStatus: "verified", membershipStatus: "active",
    employmentStatus: "active", revokedAt: null, verifiedAt: "2026-12-10T19:00:00Z",
    healthCheckedAt: "2026-12-10T20:00:00Z", authStatus: "connected", sendEnabled: true, active: true,
  };
  const context: DirectQueryContext = {
    orgId: query.orgId, accountBindingId: binding.accountBindingId,
    nowMs: Date.parse("2026-12-10T20:01:00Z"), maxHealthAgeMs: 120000,
    maxSourceAgeMs: 120000, messageBudget: {maxFieldBytes: 1024, maxMessageBytes: 4096},
    currentObjectVersion: query.version, approvedContentDigest: directOperationalQueryDigest(query),
    authorizationRef: "fixture-approval", actorAuthorized: true, decisionStillOpen: true,
    humanTakeover: false, priorAttemptState: "none", runtimeAccepted: true,
  };
  const prepare = (q = query, bs: DirectQueryBinding[] = [binding], c = context) =>
    prepareDirectOperationalQuery(q, bs, c);
  it("prepares a bounded numbered question, not an accepted delivery", () => {
    const result = prepare();
    expect(result.status).toBe("prepared");
    expect(result.destinationBindingId).toBe(binding.id);
    expect(result.message).toContain("1. Pagado");
    expect(result.message).toContain("3. En revisión");
    expect(result.message).toContain(query.sourceRef);
    expect(validateAlertDeliveryReceipt(result, {}).valid).toBe(false);
  });
  it.each([
    ["maintenance", ["Resuelto — evidencia", "En curso — ETA", "Bloqueado — causa"]],
    ["purchasing", ["Recibido completo", "Parcial — faltante", "No recibido"]],
    ["systems", ["Comprobado", "Falla reproducida", "No verificable"]],
  ] as const)("supports %s without a hotel-specific or financial dependency", (purpose, options) => {
    const q = {...query, purpose, options: [...options]};
    expect(prepare(q, [binding], {...context, approvedContentDigest: directOperationalQueryDigest(q)}).status).toBe("prepared");
  });
  it("keeps a stable logical key after relink and changes it for a new material revision", () => {
    expect(prepare().dedupeKey).toBe(prepare(query, [{...binding, id: "replacement"}]).dedupeKey);
    const q = {...query, version: "v2"};
    expect(prepare(q, [binding], {...context, currentObjectVersion: "v2", approvedContentDigest: directOperationalQueryDigest(q)}).dedupeKey).not.toBe(prepare().dedupeKey);
  });
  it.each([
    {actorAuthorized: false}, {approvedContentDigest: "wrong"}, {currentObjectVersion: "v2"},
    {decisionStillOpen: false}, {humanTakeover: true}, {priorAttemptState: "exists" as const},
    {priorAttemptState: "unknown" as const}, {runtimeAccepted: false}, {maxSourceAgeMs: 1000},
    {orgId: "other"}, {accountBindingId: "other"}, {maxHealthAgeMs: 1000},
  ])("blocks changed authority, source, replay or runtime: %j", (change) => {
    expect(prepare(query, [binding], {...context, ...change})).toMatchObject({
      status: "blocked", destinationBindingId: null, message: "", dedupeKey: null,
    });
  });
  it.each([
    {orgId: "other"}, {userId: "other"}, {employeeId: "other"}, {scope: "private" as const},
    {privacy: "internal" as const}, {endpointKind: "group"}, {verificationStatus: "unverified"},
    {membershipStatus: "inactive"}, {employmentStatus: "terminated"}, {revokedAt: context.nowMs.toString()},
    {healthCheckedAt: null}, {verifiedAt: "2026-12-10T20:02:00Z"}, {sendEnabled: false}, {active: false},
  ])("rejects unsafe direct destination: %j", (change) => {
    expect(prepare(query, [{...binding, ...change}]).status).toBe("blocked");
  });
  it("rejects ambiguous active identity and never falls back to a group", () => {
    expect(prepare(query, [binding, {...binding, id: "second"}]).blockers).toEqual(["direct_query_binding_ambiguous"]);
    expect(prepare(query, []).blockers).toEqual(["direct_query_binding_missing"]);
  });
  it("rejects edited approved text, malformed options and over-budget messages", () => {
    expect(prepare({...query, observedFact: "changed"}).status).toBe("blocked");
    expect(prepare({...query, options: ["same", "same"]}).status).toBe("blocked");
    expect(prepare({...query, options: ["one\n2. injected", "two"]}).status).toBe("blocked");
    expect(prepare(query, [binding], {...context, messageBudget: {maxFieldBytes: 100, maxMessageBytes: 100}}).status).toBe("blocked");
  });
});
