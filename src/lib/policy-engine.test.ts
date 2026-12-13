import { describe, expect, it } from "vitest";

import { evaluatePolicy } from "./policy-engine";

describe("TORO policy engine execution authority", () => {
  it("projects blocked actions to L4 without changing blocked behavior", () => {
    const decision = evaluatePolicy({
      action: "refund_payment",
      actionLevel: "execute_with_approval",
      risk: "Critical",
      externalImpact: true,
    });

    expect(decision.allowed).toBe(false);
    expect(decision.approval).toBe("Blocked");
    expect(decision.executionAuthorityLevel).toBe("L4");
  });

  it("projects external actions and high risk to L3", () => {
    expect(
      evaluatePolicy({
        action: "draft_external_change",
        actionLevel: "draft",
        risk: "Low",
        externalImpact: true,
      }).executionAuthorityLevel,
    ).toBe("L3");

    expect(
      evaluatePolicy({
        action: "review_high_risk",
        actionLevel: "analyze",
        risk: "High",
        externalImpact: false,
      }).executionAuthorityLevel,
    ).toBe("L3");
  });

  it("keeps read-only analysis at L1 and reversible preparation at L2", () => {
    expect(
      evaluatePolicy({
        action: "reconcile_records",
        actionLevel: "analyze",
        risk: "Medium",
        externalImpact: false,
      }).executionAuthorityLevel,
    ).toBe("L1");

    expect(
      evaluatePolicy({
        action: "prepare_internal_fields",
        actionLevel: "prepare_fields",
        risk: "Medium",
        externalImpact: false,
      }).executionAuthorityLevel,
    ).toBe("L2");
  });
});

// Untrusted AI outputs must pass the same deterministic policy checks.
describe("AI policy fail-closed safeguards", () => {
  const base = { action: "internal_draft", actionLevel: "draft", risk: "Low", externalImpact: false } as const;
  const blocked = { allowed: false, approval: "Blocked", executionAuthorityLevel: "L4" };
  it("AI46 rejects unknown action levels", () => {
    expect(evaluatePolicy({ ...base, actionLevel: "execute_anything" } as never)).toMatchObject(blocked);
  });
  it("AI47 rejects unknown risk classifications", () => {
    expect(evaluatePolicy({ ...base, risk: "no-risk" } as never)).toMatchObject(blocked);
  });
  it("AI48 rejects nonboolean external impact instead of coercing it", () => {
    for (const externalImpact of ["false", 0, null, undefined]) {
      expect(evaluatePolicy({ ...base, externalImpact } as never)).toMatchObject(blocked);
    }
  });
  it("AI49 never reports a blocked action level as allowed", () => {
    expect(evaluatePolicy({ ...base, actionLevel: "blocked" })).toMatchObject(blocked);
  });
  it("AI50 blocks normalized deny-list identifiers and invalid actions", () => {
    for (const action of [" Refund_Payment ", "SEND_WHATSAPP", " ", "", null, 123]) {
      expect(evaluatePolicy({ ...base, action } as never)).toMatchObject(blocked);
    }
  });
});
