import { describe, expect, it } from "vitest";

import type { CanonicalBrainReadSlice } from "./canonical-read";
import { BRAIN_READ_BOUNDS } from "./read-bounds";
import {
  buildCanonicalBrainLayout,
  buildCanonicalBrainProjection,
} from "./canonical-projection";

function makeSlice(): CanonicalBrainReadSlice {
  return {
    contractVersion: "stage-c-read-v1",
    generatedAt: "2026-09-23T12:00:00.000Z",
    scopeRef: "scope:aaaaaaaaaaaaaaaaaaaa",
    organization: {
      ref: "organization:bbbbbbbbbbbbbbbbbbbb",
      label: "Dreamcatcher Hotel",
      status: "active",
    },
    projects: Array.from({ length: 7 }, (_, index) => ({
      ref: `project:p${index}`,
      label: `Project ${index + 1}`,
      status: index === 0 ? "blocked" : "active",
      priority: index === 0 ? "P0" : "P2",
      businessArea: "Operations",
      moduleKey: "TORO_OPERATE",
      completionPct: 20 + index,
      needsRevalidation: index === 1,
      sourceSystem: "Supabase",
      updatedAt: "2026-09-23T10:00:00.000Z",
    })),
    sourceAuthority: Array.from({ length: 5 }, (_, index) => ({
      ref: `authority:a${index}`,
      domain: `domain-${index}`,
      officialSource: index === 0 ? "Kross" : `Source-${index}`,
      authorityLevel: "official",
      approvalRequired: index === 0,
      status: "active",
      lastReviewed: "2026-09-23",
    })),
    domainGovernance: Array.from({ length: 5 }, (_, index) => ({
      ref: `governance:g${index}`,
      domain: `domain-${index}`,
      criticality: index === 0 ? "high" : "medium",
      qualityTarget: 0.95,
      qualityScore: index === 0 ? 0.8 : 0.98,
      lastReviewedAt: "2026-09-23T09:00:00.000Z",
      nextReviewAt: "2026-09-24T09:00:00.000Z",
    })),
    krossHealth: Array.from({ length: 6 }, (_, index) => ({
      ref: `kross-health:k${index}`,
      sourceName: `Kross Source ${index + 1}`,
      snapshotKind: "operational",
      sourceAsOf: "2026-09-23T11:30:00.000Z",
      observedAt: "2026-09-23T11:31:00.000Z",
      liveRequired: true,
      freshness: index === 0 ? "stale" : "fresh",
      safeForCurrentState: index !== 0,
    })),
  };
}

describe("buildCanonicalBrainProjection", () => {
  it("maps the safe read slice into the shared Visual Brain contract", () => {
    const projection = buildCanonicalBrainProjection(makeSlice());

    expect(projection.synthetic).toBe(false);
    expect(projection.mode).toBe("workspace");
    expect(projection.context.organizationRef).toBe(
      "organization:bbbbbbbbbbbbbbbbbbbb",
    );
    expect(projection.nodes[0]).toMatchObject({
      kind: "organization",
      label: "Dreamcatcher Hotel",
    });
  });


  it("maps the real NOW project state to Active rather than Review", () => {
    const slice = makeSlice();
    slice.projects[0] = { ...slice.projects[0], status: "NOW" };
    const projected = buildCanonicalBrainProjection(slice).nodes.find(
      (node) => node.id === "project:p0",
    );
    expect(projected).toMatchObject({
      status: "Active",
      verification: "verified",
    });
  });

  it("does not interpret a future project update as current provenance", () => {
    const slice = makeSlice();
    slice.projects[0] = {
      ...slice.projects[0],
      updatedAt: "2026-09-23T12:00:00.001Z",
    };
    const projected = buildCanonicalBrainProjection(slice).nodes.find(
      (node) => node.id === "project:p0",
    );
    expect(projected?.freshness).toBe("unknown");

    slice.projects[0].updatedAt = "2026-09-23T11:59:59.999Z";
    expect(buildCanonicalBrainProjection(slice).nodes.find(
      (node) => node.id === "project:p0",
    )?.freshness).toBe("current");
  });

  it("treats invalid governance next-review timestamps as unknown, not current", () => {
    const slice = makeSlice();
    slice.domainGovernance[0] = {
      ...slice.domainGovernance[0],
      nextReviewAt: "not-a-date",
    };
    expect(buildCanonicalBrainProjection(slice).nodes.find(
      (node) => node.id === "governance:g0",
    )).toMatchObject({
      freshness: "unknown",
      status: "Review",
    });
  });

  it("keeps the focused projection under the Stage B visual budget", () => {
    const projection = buildCanonicalBrainProjection(makeSlice());

    expect(projection.nodes).toHaveLength(19);
    expect(projection.edges).toHaveLength(18);
    expect(projection.partial).toBe(true);
    expect(projection.nodes.length).toBeLessThanOrEqual(40);
    expect(projection.edges.length).toBeLessThanOrEqual(80);
  });

  it("maps unsafe Kross health to visible degraded/high-risk state", () => {
    const projection = buildCanonicalBrainProjection(makeSlice());
    const kross = projection.nodes.find(
      (node) => node.id === "kross-health:k0",
    );

    expect(kross).toMatchObject({
      kind: "connector",
      status: "Review",
      risk: "High",
      verification: "unverified",
      freshness: "stale",
      health: "degraded",
    });
  });

  it("maps revalidation and governance quality without inventing live truth", () => {
    const projection = buildCanonicalBrainProjection(makeSlice());

    expect(
      projection.nodes.find((node) => node.id === "project:p1"),
    ).toMatchObject({
      verification: "unverified",
      risk: "Medium",
    });

    expect(
      projection.nodes.find((node) => node.id === "governance:g0"),
    ).toMatchObject({
      verification: "partially_verified",
      status: "Review",
      risk: "High",
    });
  });


  it("never promotes deferred Kross sources or stale claims based on the registry safe flag alone", () => {
    const cases = [
      { label: "deferred source", overrides: { liveRequired: false } },
      { label: "stale source", overrides: { freshness: "stale" } },
      { label: "aging source", overrides: { freshness: "aging" } },
      { label: "unknown freshness", overrides: { freshness: null } },
      { label: "old source timestamp", overrides: { sourceAsOf: "2026-09-23T05:59:59.999Z" } },
      { label: "old observation timestamp", overrides: { observedAt: "2026-09-23T05:59:59.999Z" } },
      { label: "future source timestamp", overrides: { sourceAsOf: "2026-09-23T12:00:00.001Z" } },
      { label: "future observation timestamp", overrides: { observedAt: "2026-09-23T12:00:00.001Z" } },
      { label: "missing source time", overrides: { sourceAsOf: null } },
      { label: "missing observation time", overrides: { observedAt: null } },
      { label: "inverted timestamps", overrides: { observedAt: "2026-09-23T11:29:00.000Z" } },
      { label: "registry says unsafe", overrides: { safeForCurrentState: false } },
    ];

    for (const { label, overrides } of cases) {
      const slice = makeSlice();
      slice.krossHealth[1] = { ...slice.krossHealth[1], ...overrides };
      const node = buildCanonicalBrainProjection(slice).nodes.find(
        (item) => item.id === "kross-health:k1",
      );

      expect(node, label).toMatchObject({
        kind: "connector",
        status: "Review",
        risk: "High",
        verification: "unverified",
        health: "degraded",
      });
    }
  });

  it("marks only a current, direct-supporting live-required Kross health source as ready", () => {
    const slice = makeSlice();
    const current = buildCanonicalBrainProjection(slice).nodes.find(
      (item) => item.id === "kross-health:k1",
    );

    expect(current).toMatchObject({
      status: "Ready",
      risk: "Low",
      verification: "verified",
      freshness: "current",
      health: "healthy",
    });

    // The six-hour maximum documented in the first-live-read gate is inclusive.
    slice.krossHealth[1] = {
      ...slice.krossHealth[1],
      sourceAsOf: "2026-09-23T06:00:00.000Z",
      observedAt: "2026-09-23T06:01:00.000Z",
    };
    expect(buildCanonicalBrainProjection(slice).nodes.find(
      (item) => item.id === "kross-health:k1",
    )?.status).toBe("Ready");

    slice.krossHealth[1].sourceAsOf = "2026-09-23T05:59:59.999Z";
    expect(buildCanonicalBrainProjection(slice).nodes.find(
      (item) => item.id === "kross-health:k1",
    )?.status).toBe("Review");
  });


  it("recognizes a reviewed approved source rule as Ready policy, not as executable connector", () => {
    const slice = makeSlice();
    slice.sourceAuthority[0] = { ...slice.sourceAuthority[0], status: "approved" };
    const projection = buildCanonicalBrainProjection(slice);
    const rule = projection.nodes.find((n) => n.id === "authority:a0");
    expect(rule).toMatchObject({
      kind: "knowledge", status: "Ready", verification: "verified",
      capabilities: { canExecute: false, actionCeiling: "observe" },
    });
    expect(projection.sources.find((s) => s.sourceSystem === "Kross")).toMatchObject({
      authoritative: true, verification: "verified",
    });
  });

  it("fails closed for inactive and unreviewed source authority, even when the source name is official", () => {
    const retired = makeSlice();
    retired.sourceAuthority[0] = { ...retired.sourceAuthority[0], status: "retired" };
    const projection = buildCanonicalBrainProjection(retired);
    expect(projection.nodes.find((n) => n.id === "authority:a0")).toMatchObject({
      status: "Review", verification: "unverified",
    });
    expect(projection.sources.find((s) => s.sourceSystem === "Kross")).toMatchObject({
      authoritative: false, verification: "unverified",
    });

    const unreviewed = makeSlice();
    unreviewed.sourceAuthority[0] = {
      ...unreviewed.sourceAuthority[0], status: "approved", lastReviewed: null,
    };
    const pending = buildCanonicalBrainProjection(unreviewed);
    expect(pending.nodes.find((n) => n.id === "authority:a0")).toMatchObject({
      status: "Review", verification: "unverified",
    });
    expect(pending.sources.find((s) => s.sourceSystem === "Kross")).toMatchObject({
      authoritative: false, verification: "unverified",
    });
  });

  it("cannot promote a quality score with unknown governance freshness to Ready", () => {
    const slice = makeSlice();
    slice.domainGovernance[1] = {
      ...slice.domainGovernance[1], lastReviewedAt: null, nextReviewAt: null,
    };
    const projection = buildCanonicalBrainProjection(slice);
    expect(projection.nodes.find((n) => n.id === "governance:g1")).toMatchObject({
      freshness: "unknown", status: "Review",
    });
  });

  it("produces bounded rows for the existing graph renderer", () => {
    const projection = buildCanonicalBrainProjection(makeSlice());
    const layout = buildCanonicalBrainLayout(projection);

    expect(layout["organization:bbbbbbbbbbbbbbbbbbbb"]).toEqual({
      x: 50,
      y: 8,
    });

    expect(
      Object.values(layout).every(
        (point) => point.x >= 0 && point.x <= 100 && point.y >= 0 && point.y <= 100,
      ),
    ).toBe(true);
  });
  it("caps search by the shared read contract without claiming total coverage", () => {
    const slice = makeSlice();
    slice.projects = Array.from({ length: 30 }, (_, i) => ({ ...slice.projects[0], ref: "project:p" + i }));
    slice.krossHealth = Array.from({ length: 30 }, (_, i) => ({ ...slice.krossHealth[0], ref: "kross-health:k" + i }));
    slice.sourceAuthority = Array.from({ length: 30 }, (_, i) => ({ ...slice.sourceAuthority[0], ref: "authority:a" + i }));
    slice.domainGovernance = Array.from({ length: 30 }, (_, i) => ({ ...slice.domainGovernance[0], ref: "governance:g" + i }));
    const result = buildCanonicalBrainProjection(slice, { purpose: "search" });

    expect(result.nodes.filter(node => node.kind === "organization")).toHaveLength(BRAIN_READ_BOUNDS.organization.limit);
    expect(result.nodes.filter(node => node.id.startsWith("project:"))).toHaveLength(BRAIN_READ_BOUNDS.projects.limit);
    expect(result.nodes.filter(node => node.id.startsWith("kross-health:"))).toHaveLength(BRAIN_READ_BOUNDS.krossHealth.limit);
    expect(result.nodes.filter(node => node.id.startsWith("authority:"))).toHaveLength(BRAIN_READ_BOUNDS.sourceAuthority.limit);
    expect(result.nodes.filter(node => node.id.startsWith("governance:"))).toHaveLength(BRAIN_READ_BOUNDS.domainGovernance.limit);
    expect(result.partial).toBe(true);
  });
});
