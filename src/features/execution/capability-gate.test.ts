import { describe, expect, it } from "vitest";

import { evaluateToroCapabilityGate } from "./capability-gate";

const safePolicy = {
  allowed: true,
  approval: "None" as const,
  executionAuthorityLevel: "L2" as const,
  reason: "fixture",
};

describe("evaluateToroCapabilityGate", () => {
  it("blocks organization capabilities from personal context", () => {
    expect(evaluateToroCapabilityGate({
      contextMode: "personal",
      capabilityOwner: "organization",
      membershipActive: true,
      capabilityMode: "write",
      requestedMode: "write",
      sourceFresh: true,
      connectorHealthy: true,
      policy: safePolicy,
    })).toMatchObject({
      state: "blocked",
      reasonCode: "cross_scope",
      executable: false,
    });
  });

  it("requires active organization membership", () => {
    expect(evaluateToroCapabilityGate({
      contextMode: "organization",
      capabilityOwner: "organization",
      membershipActive: false,
      capabilityMode: "read",
      requestedMode: "read",
      sourceFresh: true,
      connectorHealthy: true,
      policy: safePolicy,
    })).toMatchObject({
      state: "blocked",
      reasonCode: "inactive_membership",
    });
  });

  it("turns a requested write into explicit simulation when that is the ceiling", () => {
    expect(evaluateToroCapabilityGate({
      contextMode: "organization",
      capabilityOwner: "organization",
      membershipActive: true,
      capabilityMode: "simulate",
      requestedMode: "write",
      sourceFresh: true,
      connectorHealthy: true,
      policy: safePolicy,
    })).toEqual({
      state: "simulate",
      reasonCode: "simulation_only",
      effectiveMode: "simulate",
      allowed: true,
      executable: false,
    });
  });

  it("blocks writes when authority is stale", () => {
    expect(evaluateToroCapabilityGate({
      contextMode: "organization",
      capabilityOwner: "organization",
      membershipActive: true,
      capabilityMode: "write",
      requestedMode: "write",
      sourceFresh: false,
      connectorHealthy: true,
      policy: safePolicy,
    })).toMatchObject({
      state: "blocked",
      reasonCode: "stale_authority",
    });
  });

  it("blocks writes when the connector is unhealthy", () => {
    expect(evaluateToroCapabilityGate({
      contextMode: "organization",
      capabilityOwner: "organization",
      membershipActive: true,
      capabilityMode: "write",
      requestedMode: "write",
      sourceFresh: true,
      connectorHealthy: false,
      policy: safePolicy,
    })).toMatchObject({
      state: "blocked",
      reasonCode: "connector_unhealthy",
    });
  });

  it("pauses a permitted write when policy requires human approval", () => {
    expect(evaluateToroCapabilityGate({
      contextMode: "organization",
      capabilityOwner: "organization",
      membershipActive: true,
      capabilityMode: "write",
      requestedMode: "write",
      sourceFresh: true,
      connectorHealthy: true,
      policy: {
        allowed: true,
        approval: "Owner approval",
        executionAuthorityLevel: "L3",
        reason: "fixture",
      },
    })).toEqual({
      state: "approval_required",
      reasonCode: "approval_required",
      effectiveMode: "write",
      allowed: true,
      executable: false,
    });
  });

  it("allows a fresh healthy write only when every gate permits it", () => {
    expect(evaluateToroCapabilityGate({
      contextMode: "organization",
      capabilityOwner: "organization",
      membershipActive: true,
      capabilityMode: "write",
      requestedMode: "write",
      sourceFresh: true,
      connectorHealthy: true,
      policy: safePolicy,
    })).toEqual({
      state: "ready",
      reasonCode: "ok",
      effectiveMode: "write",
      allowed: true,
      executable: true,
    });
  });

  it("allows a read from fresh cached authority even when the live connector is unhealthy", () => {
    expect(evaluateToroCapabilityGate({
      contextMode: "organization",
      capabilityOwner: "organization",
      membershipActive: true,
      capabilityMode: "read",
      requestedMode: "read",
      sourceFresh: true,
      connectorHealthy: false,
      policy: safePolicy,
    })).toMatchObject({
      state: "ready",
      executable: false,
    });
  });
});


describe("current authority contract compatibility",()=>{
  const input=()=>({contextMode:"organization" as const,capabilityOwner:"organization" as const,
    membershipActive:true,capabilityMode:"write" as const,requestedMode:"write" as const,
    sourceFresh:true,connectorHealthy:true,policy:safePolicy});
  it.each([
    {capabilityMode:"unknown"},{requestedMode:"unknown"},{contextMode:"unknown"},
    {sourceFresh:"true"},{connectorHealthy:1},{policy:null},
    {policy:{...safePolicy,executionAuthorityLevel:"unknown"}},
    {policy:{...safePolicy,approval:"unknown"}},
  ])("rejects malformed input %j",patch=>{
    expect(evaluateToroCapabilityGate({...input(),...patch} as Parameters<typeof evaluateToroCapabilityGate>[0]))
      .toMatchObject({state:"blocked",reasonCode:"invalid_input",allowed:false,executable:false});
  });
  it.each(["L0","L1","L4"] as const)("cannot derive write execution from %s",level=>{
    expect(evaluateToroCapabilityGate({...input(),policy:{...safePolicy,executionAuthorityLevel:level}}))
      .toMatchObject({state:"blocked",executable:false});
  });
  it("keeps L3 behind human approval even when the supplied approval label is None",()=>{
    expect(evaluateToroCapabilityGate({...input(),policy:{...safePolicy,executionAuthorityLevel:"L3"}}))
      .toMatchObject({state:"approval_required",executable:false});
  });
  it("rejects a stale cached read and never confers live provider authority",()=>{
    const read={...input(),capabilityMode:"read" as const,requestedMode:"read" as const};
    expect(evaluateToroCapabilityGate({...read,sourceFresh:false})).toMatchObject({state:"blocked",reasonCode:"stale_authority"});
    expect(evaluateToroCapabilityGate(read)).toMatchObject({state:"ready",executable:false});
  });
});


describe("independent mutation capabilities — PR121 review",()=>{
  const policy={allowed:true,approval:"None" as const,executionAuthorityLevel:"L2" as const,reason:"fixture"};
  const base={contextMode:"organization" as const,capabilityOwner:"organization" as const,
    membershipActive:true,sourceFresh:true,connectorHealthy:true,policy};
  it.each([
    ["approve","write"],["admin","write"],["admin","approve"],
    ["write","approve"],["write","admin"],["approve","admin"],
    ["simulate","approve"],["simulate","admin"],
    ["approve","read"],["admin","read"],
  ] as const)("does not infer %s grants %s",(capabilityMode,requestedMode)=>{
    expect(evaluateToroCapabilityGate({...base,capabilityMode,requestedMode}))
      .toMatchObject({state:"blocked",reasonCode:"insufficient_capability",allowed:false,executable:false});
  });
  it.each(["write","approve","admin"] as const)("preserves distinct explicitly granted %s subject to policy",mode=>{
    expect(evaluateToroCapabilityGate({...base,capabilityMode:mode,requestedMode:mode}))
      .toMatchObject({state:"ready",effectiveMode:mode,allowed:true,executable:true});
    expect(evaluateToroCapabilityGate({...base,capabilityMode:mode,requestedMode:mode,
      policy:{...policy,executionAuthorityLevel:"L3",approval:"Owner approval"}}))
      .toMatchObject({state:"approval_required",executable:false});
  });
  it("keeps simulation a preparation-only alternative to a write",()=>{
    expect(evaluateToroCapabilityGate({...base,capabilityMode:"simulate",requestedMode:"write"}))
      .toMatchObject({state:"simulate",executable:false});
  });
});
