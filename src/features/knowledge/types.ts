export type KnowledgeLookup = {
  knowledgeKey: string;
  propertyId: string;
  expectedContext: { userId: string; orgId: string };
};

export type KnowledgeReadFailureReason =
  | "invalid_request" | "unauthenticated" | "scope_denied" | "authorization_changed"
  | "context_unavailable" | "membership_source_unavailable" | "property_scope_denied"
  | "row_scope_denied" | "audience_denied" | "visibility_denied" | "source_access_denied"
  | "source_unavailable" | "malformed_source" | "ambiguous_source" | "no_visible_match";

export type KnowledgeReadCoverage = {
  kind: "exact_key";
  complete: false;
  limit: 2;
  returnedCount: 0 | 1;
};

export type KnowledgeItem = {
  reference: string;
  knowledgeKey: string;
  knowledgeClass: string | null;
  title: string;
  scope: { orgId: string; propertyId: string };
  content: { es: string | null; en: string | null };
  provenance: {
    sourceSystem: string | null;
    sourceTable: string | null;
    sourceRecordId: string | null;
    rowUpdatedAt: string;
  };
  verification: {
    rowStatus: string;
    requiresHumanVerification: boolean;
    /** Calendar DATE from the source; it is not an instant. */
    lastVerifiedDate: string | null;
    extractedContent: "not_evaluated";
  };
  freshness: "unknown";
  validity: {
    effectiveFrom: string | null;
    effectiveTo: string | null;
    /** Requires a separate timezone/boundary policy before deriving currentness. */
    state: "unknown";
  };
  review: { nextReviewDate: string | null; state: "unknown" };
};

export type KnowledgeReadFailure = {
  state: "denied" | "unavailable" | "not_visible";
  reason: KnowledgeReadFailureReason;
  coverage: KnowledgeReadCoverage;
};

export type KnowledgeReadResult = KnowledgeReadFailure | {
  state: "ready";
  observedAt: string;
  item: KnowledgeItem;
  coverage: KnowledgeReadCoverage;
};
