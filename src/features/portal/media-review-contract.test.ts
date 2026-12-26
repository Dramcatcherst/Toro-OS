import { describe, expect, it } from "vitest";
import { canDraftMediaCleanup, mediaReviewDraft, mediaReviewSavings, parseMediaReviewTags, readMediaReview } from "./media-review-contract";

const scope = { orgId: "org-synthetic", propertyId: "property-synthetic" };
const baseItem = { provider: "dropbox", account_ref: "test", status: "protect", labels: ["type:image", "review:protect"],
  quality: [], reasons: ["canonical_original"], potentialLogicalBytes: 0, provider_file_id: "original" };
const copy = { ...baseItem, status: "review_exact_copy", labels: ["type:image", "review:review_exact_copy"],
  reasons: ["identical_bytes_same_account"], potentialLogicalBytes: 63000,
  provider_file_id: "copy", retainedFileId: "original" };
const now = Date.parse("2026-12-20T13:00:00Z");
function report(items: unknown[] = [baseItem, copy]) {
  return { schemaVersion: 1, mode: "recommendations_only", scope: { org_id: scope.orgId, property_id: scope.propertyId },
    asOf: "2026-12-20T12:00:00.000Z", reviewed: items.length, measuredQuotaSavings: null, items };
}

describe("Media Master review inbox contract", () => {
  it("opens a pilot report and recomputes potential bytes from its validated recommendations", () => {
    const result = readMediaReview({ ...report(), byAccount: [{ potentialLogicalBytes: "9000000" }] }, scope);
    if (!result.ok) throw new Error(result.reason);
    expect(mediaReviewSavings(result.data.items)).toEqual([{ provider: "dropbox", account: "test", bytes: BigInt(63000) }]);
    expect(result.data.items.map(row => row.kind)).toEqual(["image", "image"]);
  });

  it("refuses other organizations or properties and unknown schemas", () => {
    expect(readMediaReview(report(), { ...scope, orgId: "other" })).toEqual({ ok: false, reason: "scope" });
    expect(readMediaReview(report(), { ...scope, propertyId: null })).toEqual({ ok: false, reason: "scope" });
    expect(readMediaReview({ ...report(), schemaVersion: 2 }, scope)).toEqual({ ok: false, reason: "format" });
    expect(readMediaReview({ ...report(), reviewed: 120 }, scope)).toEqual({ ok: false, reason: "format" });
  });

  it("rejects duplicate identities and removal estimates without the exact retained original in the same account", () => {
    expect(readMediaReview(report([baseItem, baseItem]), scope)).toEqual({ ok: false, reason: "identity" });
    expect(readMediaReview(report([copy]), scope)).toEqual({ ok: false, reason: "evidence" });
    expect(readMediaReview(report([baseItem, { ...copy, account_ref: "other" }]), scope)).toEqual({ ok: false, reason: "evidence" });
    expect(readMediaReview(report([{ ...baseItem, potentialLogicalBytes: 40 }]), scope)).toEqual({ ok: false, reason: "evidence" });
    expect(readMediaReview(report([baseItem, { ...copy, reasons: ["identical_bytes_same_account", "hold:legal"] }]), scope)).toEqual({ ok: false, reason: "evidence" });
  });

  it("exports operator decisions only and never reuses an expired or protected cleanup suggestion", () => {
    const result = readMediaReview(report(), scope);
    if (!result.ok) throw new Error(result.reason);
    const [original, duplicate] = result.data.items;
    const decisions = {
      [original.key]: { disposition: "review_cleanup" as const, tags: [] },
      [duplicate.key]: { disposition: "review_cleanup" as const, tags: ["  Copia   ", "copia"] },
      unknown: { disposition: "keep" as const, tags: ["ignore"] },
    };
    const draft = mediaReviewDraft(result.data, decisions, now);
    expect(draft.mode).toBe("review_draft");
    expect(draft.decisions).toEqual([{ provider: "dropbox", account_ref: "test", provider_file_id: "copy",
      disposition: "review_cleanup", tags: ["copia"] }]);
    expect(canDraftMediaCleanup(result.data, duplicate, now - 2 * 3600000)).toBe(false);
    expect(mediaReviewDraft(result.data, decisions, Date.parse("2027-02-01T00:00:00Z")).decisions).toEqual([]);
  });

  it("accepts bounded human tags and rejects markup, URLs and oversized tag lists", () => {
    expect(parseMediaReviewTags("  Álbum, archivo histórico, álbum ")).toEqual(["álbum", "archivo histórico"]);
    expect(parseMediaReviewTags("<html>")).toBeNull();
    expect(parseMediaReviewTags("https://example.org")).toBeNull();
    expect(parseMediaReviewTags("a,b,c,d,e,f,g,h,i")).toBeNull();
  });
});
