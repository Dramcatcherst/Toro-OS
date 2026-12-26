export const BRAIN_READ_BOUNDS = {
  organization: { source: "public.organizations", limit: 1 },
  projects: { source: "operations.projects", limit: 25 },
  sourceAuthority: { source: "integrations.source_authority_rules", limit: 25 },
  domainGovernance: { source: "integrations.domain_governance", limit: 25 },
  krossHealth: { source: "integrations.kross_snapshot_health", limit: 25 },
} as const;
