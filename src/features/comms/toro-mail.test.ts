import { describe, expect, it } from "vitest";

import type { ToroResolvedContext } from "../context/types";
import type { ToroMailboxBinding } from "./mailbox-bindings";
import type { ToroPersonalMailboxConnection } from "./personal-mailbox-guard";
import {
  projectToroMail,
  resolveOrganizationMailReadLink,
  TORO_MAIL_GOVERNANCE_CONTROLS,
  validateToroMailActionReceipt,
  type ToroMailAccount,
} from "./toro-mail";

const personalContext: ToroResolvedContext = {
  userId: "owner-1",
  email: null,
  displayName: "Owner",
  mode: "personal",
  orgId: null,
  membership: null,
  availableOrgIds: ["org-1"],
  allowedDataScopes: ["personal"],
  allowedTools: [
    { provider: "gmail", actions: ["read", "draft", "execute"], owner: "personal", orgId: null },
    { provider: "outlook-email", actions: ["read"], owner: "personal", orgId: null },
  ],
  canUsePersonalVault: true,
  canUseOrganizationData: false,
  requiresContextChoice: false,
};

const orgContext: ToroResolvedContext = {
  ...personalContext,
  mode: "organization",
  orgId: "org-1",
  membership: {
    orgId: "org-1",
    membershipId: "membership-1",
    membershipType: "owner",
    status: "active",
    roles: ["ADMIN"],
    employeeId: null,
    source: "organization_memberships",
  },
  allowedDataScopes: ["work_org"],
  allowedTools: [],
  canUsePersonalVault: false,
  canUseOrganizationData: true,
};

function personalConnection(
  provider: ToroPersonalMailboxConnection["provider"],
  runtimeVerified: boolean,
): ToroPersonalMailboxConnection {
  return {
    ownerUserId: "owner-1",
    provider,
    status: "connected",
    verificationStatus: "verified",
    runtimeVerified,
    readEnabled: true,
    modifyEnabled: true,
    draftEnabled: true,
    sendEnabled: false,
    settingsEnabled: false,
  };
}

const organizationBinding: ToroMailboxBinding = {
  id: "hotel-mail",
  orgId: "org-1",
  propertyId: null,
  channel: "email",
  provider: "gmail",
  endpointKind: "user_mailbox",
  normalizedEndpoint: "hotel@example.invalid",
  displayName: "Hotel",
  businessRole: "admin",
  authStatus: "connected",
  readEnabled: true,
  draftEnabled: false,
  sendEnabled: false,
  deleteEnabled: false,
  adminEnabled: false,
  ingestionStatus: "healthy",
  verificationStatus: "verified",
  lastSyncAt: "2026-10-15T12:00:00Z",
  lastEventAt: "2026-10-15T11:59:00Z",
  lastErrorCode: null,
  active: true,
};

const healthPolicy = { nowMs: Date.parse("2026-10-15T12:01:00Z"), maxSyncAgeMs: 120_000 };

const accounts: ToroMailAccount[] = [
  {
    kind: "personal",
    id: "personal-gmail",
    endpoint: "owner@gmail.invalid",
    displayName: "Personal Gmail",
    connection: personalConnection("gmail", true),
    connectorEvidence: { connectorSessionVerified: true, observedAt: "2026-10-15T12:00:00Z" },
  },
  {
    kind: "personal",
    id: "personal-outlook",
    endpoint: "owner@outlook.invalid",
    displayName: "Personal Outlook",
    connection: personalConnection("outlook", false),
    connectorEvidence: { connectorSessionVerified: true, observedAt: "2026-10-15T12:00:00Z" },
  },
  {
    kind: "personal",
    id: "other-person",
    endpoint: "other@gmail.invalid",
    displayName: "Other",
    connection: { ...personalConnection("gmail", true), ownerUserId: "other-user" },
    connectorEvidence: { connectorSessionVerified: true, observedAt: "2026-10-15T12:00:00Z" },
  },
  {
    kind: "organization",
    binding: organizationBinding,
    connectorEvidence: { connectorSessionVerified: true, observedAt: "2026-10-15T12:00:00Z" },
    runtimeAcceptanceVerified: false,
  },
];

describe("TORO Mail governance baseline", () => {
  it("keeps exactly fifty stable, unique controls", () => {
    expect(TORO_MAIL_GOVERNANCE_CONTROLS).toHaveLength(50);
    expect(new Set(TORO_MAIL_GOVERNANCE_CONTROLS).size).toBe(50);
    expect(TORO_MAIL_GOVERNANCE_CONTROLS).toContain(
      "automation.bounded_safe_batches",
    );
  });

  it("covers identity, privacy, runtime, actions, evidence and automation", () => {
    const groups = new Set(
      TORO_MAIL_GOVERNANCE_CONTROLS.map((control) => control.split(".")[0]),
    );
    expect(groups).toEqual(new Set([
      "identity", "privacy", "runtime", "action", "evidence", "automation",
    ]));
  });
});

describe("TORO Mail account projection", () => {
  it("keeps personal and organization mailboxes in separate views", () => {
    expect(projectToroMail(personalContext, accounts, healthPolicy).map((item) => item.id)).toEqual([
      "personal-gmail", "personal-outlook",
    ]);
    expect(projectToroMail(orgContext, accounts, healthPolicy).map((item) => item.id)).toEqual([
      "hotel-mail",
    ]);
  });

  it("does not treat a ChatGPT connector session as TORO runtime OAuth", () => {
    const [gmail, outlook] = projectToroMail(personalContext, accounts, healthPolicy);
    expect(gmail).toMatchObject({ runtimeState: "runtime_verified", readable: true });
    expect(outlook).toMatchObject({ runtimeState: "connector_only", readable: false });
  });

  it("requires explicit organization runtime acceptance evidence", () => {
    const [hotel] = projectToroMail(orgContext, accounts, healthPolicy);
    expect(hotel.runtimeState).toBe("connector_only");

    const acceptedAccounts = accounts.map((account) =>
      account.kind === "organization"
        ? { ...account, runtimeAcceptanceVerified: true }
        : account,
    );
    expect(projectToroMail(orgContext, acceptedAccounts, healthPolicy)[0].runtimeState).toBe(
      "runtime_verified",
    );
  });

  it("does not expose personal accounts to an organization administrator", () => {
    const projections = projectToroMail(orgContext, accounts, healthPolicy);
    expect(projections).toHaveLength(1);
    expect(projections[0].scope).toBe("organization");
  });

  it("requires explicit action gates instead of advertising unrestricted control", () => {
    const [gmail] = projectToroMail(personalContext, accounts, healthPolicy);
    expect(gmail.actionPolicy).toEqual({
      labelAndArchive: "message_evidence_required",
      trash: "approval_and_readback_required",
      unsubscribe: "native_provider_review_required",
      send: "blocked",
      permanentDelete: "separate_human_gate",
    });
  });

  it("blocks personal mutations when the connection is read-only", () => {
    const readOnlyAccounts = accounts.map((account) =>
      account.kind === "personal" && account.id === "personal-gmail"
        ? {
            ...account,
            connection: { ...account.connection, modifyEnabled: false },
          }
        : account,
    );
    const [gmail] = projectToroMail(personalContext, readOnlyAccounts, healthPolicy);
    expect(gmail.actionPolicy).toMatchObject({
      labelAndArchive: "blocked",
      trash: "blocked",
      unsubscribe: "blocked",
    });
  });

  it("requires an actor-specific organization grant before offering send", () => {
    const sendAccounts = accounts.map((account) =>
      account.kind === "organization"
        ? {
            ...account,
            binding: { ...account.binding, sendEnabled: true },
            runtimeAcceptanceVerified: true,
          }
        : account,
    );
    expect(projectToroMail(orgContext, sendAccounts, healthPolicy)[0].actionPolicy.send).toBe(
      "blocked",
    );

    const grantedContext: ToroResolvedContext = {
      ...orgContext,
      allowedTools: [
        {
          provider: "gmail",
          actions: ["execute"],
          owner: "organization",
          orgId: "org-1",
        },
      ],
    };
    expect(
      projectToroMail(grantedContext, sendAccounts, healthPolicy)[0].actionPolicy.send,
    ).toBe("approval_and_readback_required");
  });

  it("withholds organizational mutations when runtime is unaccepted or the sync is stale, while preserving historical read access", () => {
    const grantedContext: ToroResolvedContext = {
      ...orgContext,
      allowedTools: [{ provider: "gmail", actions: ["execute"], owner: "organization", orgId: "org-1" }],
    };
    const writableAccounts: ToroMailAccount[] = [{
      kind: "organization", binding: { ...organizationBinding, sendEnabled: true, deleteEnabled: true },
      connectorEvidence: { connectorSessionVerified: true, observedAt: organizationBinding.lastSyncAt },
      runtimeAcceptanceVerified: false,
    }];
    const unaccepted = projectToroMail(grantedContext, writableAccounts, healthPolicy)[0];
    expect(unaccepted.actionPolicy.send).toBe("blocked");
    if (writableAccounts[0].kind === "organization") writableAccounts[0].runtimeAcceptanceVerified = true;
    const stale = projectToroMail(grantedContext, writableAccounts, { ...healthPolicy, nowMs: healthPolicy.nowMs + 120_000 })[0];
    expect(stale).toMatchObject({ runtimeState: "degraded", readable: true });
    expect(stale.actionPolicy).toMatchObject({ send: "blocked", labelAndArchive: "blocked", trash: "blocked" });
  });
});

describe("TORO Mail action receipts", () => {
  const receipt = {
    receiptId: "mail-receipt-1",
    accountId: "personal-gmail",
    action: "trash" as const,
    requestedAt: "2026-10-15T12:00:00Z",
    completedAt: "2026-10-15T12:01:00Z",
    providerObjectIdsHash: "sha256:synthetic",
    beforeReadback: "not_in_trash:2",
    afterReadback: "in_trash:2",
    approvalReceiptId: "approval-1",
    outcome: "succeeded" as const,
  };

  it("accepts a bounded mutation only with approval and before/after readback", () => {
    expect(validateToroMailActionReceipt(receipt)).toEqual({ valid: true, errors: [] });
  });

  it("fails closed when a mutation lacks approval or provider readback", () => {
    const result = validateToroMailActionReceipt({
      ...receipt,
      approvalReceiptId: null,
      afterReadback: null,
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toEqual(expect.arrayContaining([
      "missing_after_readback",
      "missing_approval_receipt",
    ]));
  });

  it("never turns a receipt into permanent-delete authority", () => {
    const result = validateToroMailActionReceipt({ ...receipt, action: "permanent_delete" });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("permanent_delete_requires_separate_human_flow");
  });
});

describe("organization mail read routing", () => {
  const context: ToroResolvedContext = {
    ...orgContext,
    allowedTools: [{ owner: "organization", orgId: "org-1", provider: "gmail", actions: ["read"] }],
  };
  const binding = { ...organizationBinding, propertyId: "site-1" };
  const expected = { bindingId: binding.id, propertyId: "site-1", provider: "gmail", profileId: "p1" };
  const target = { provider: "gmail", profileId: "p1", endpoint: " HOTEL@example.invalid ", linkId: "a" };
  const other = { provider: "gmail", profileId: "p2", endpoint: "other@example.invalid", linkId: "b" };
  const resolve = (links: typeof target[]) => resolveOrganizationMailReadLink(context, binding, expected, links);

  it("routes the same profile in either order and resolves a rotated handle again", () => {
    expect(resolve([other, target])).toBe("a");
    expect(resolve([target, other])).toBe("a");
    expect(resolve([other, { ...target, linkId: "new" }])).toBe("new");
    expect(resolve([other])).toBeNull();
    expect(resolve([])).toBeNull();
  });

  it("rejects duplicate, conflicting and incomplete readbacks in either order", () => {
    for (const conflict of [
      { ...target, linkId: "c" }, { ...other, endpoint: target.endpoint },
      { ...other, profileId: target.profileId }, { ...other, linkId: target.linkId },
    ]) {
      expect(resolve([target, conflict])).toBeNull();
      expect(resolve([conflict, target])).toBeNull();
    }
    for (const patch of [
      { endpoint: other.endpoint }, { profileId: other.profileId }, { provider: "outlook-email" },
      { linkId: "" }, { linkId: "*" }, { linkId: " bad" }, { endpoint: "invalid" },
    ]) expect(resolve([{ ...target, ...patch }])).toBeNull();
  });

  it("requires the exact scope, verified binding and an organizational read grant", () => {
    for (const patch of [
      { propertyId: null }, { propertyId: "site-2" }, { orgId: "org-2" }, { id: "other" },
      { verificationStatus: "partial" as const }, { authStatus: "revoked" as const },
      { active: false }, { readEnabled: false }, { ingestionStatus: "paused" as const },
    ]) {
      expect(resolveOrganizationMailReadLink(context, { ...binding, ...patch }, expected, [target])).toBeNull();
    }
    for (const denied of [orgContext, personalContext, { ...context, requiresContextChoice: true }]) {
      expect(resolveOrganizationMailReadLink(denied, binding, expected, [target])).toBeNull();
    }
    expect(resolveOrganizationMailReadLink(context, organizationBinding, { ...expected, propertyId: null }, [target])).toBe("a");
    expect(resolveOrganizationMailReadLink(context, binding, { ...expected, profileId: "*" }, [{ ...target, profileId: "*" }])).toBeNull();
  });
});
