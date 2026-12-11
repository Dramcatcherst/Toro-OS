import type { ToroCanonicalRole, ToroResolvedContext } from "@/features/context/types";

export type UsersAccessEntry = {
  user_id: string;
  display_name: string | null;
  employee_link: "linked" | "unlinked" | "ambiguous";
  membership_status: "active" | "invited" | "suspended" | "offboarded" | "missing" | "ambiguous" | "unknown";
  membership_current: boolean;
  role_codes: ToroCanonicalRole[];
};
export type UsersAccessData = {
  schema_version: 1; org_id: string; actor_id: string; actor_membership_id: string;
  retrieved_at: string; limit: 100; has_more: boolean; entries: UsersAccessEntry[];
  verification: "membership_and_roles_only";
};
export type UsersAccessView =
  | { state: "ready"; data: UsersAccessData }
  | { state: "denied" }
  | { state: "unavailable"; reason?: "connection_pending" | "response_unverified" };

type OrganizationContext = ToroResolvedContext & { orgId: string; membership: NonNullable<ToroResolvedContext["membership"]> };

// Initial RED seam: implementation follows the observed failing behavior suite.
export function canRequestUsersAccess(context: ToroResolvedContext | null): context is OrganizationContext {
  void context;
  return false;
}
export function canReadUsersAccess(context: ToroResolvedContext | null): context is OrganizationContext {
  void context;
  return false;
}
