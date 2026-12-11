"use client";

import type { UsersAccessView } from "@/features/identity/users-access";

type ReadyView = Extract<UsersAccessView, { state: "ready" }>;
type Entry = ReadyView["data"]["entries"][number];

export type UsersAccessFilters = {
  search?: string;
  membershipStatus?: string;
  roleCode?: string;
  page?: number;
};

/** RED-only seam for local filtering; no source read or authorization occurs here. */
export function selectUsersAccessPage(entries: readonly Entry[], filters: UsersAccessFilters = {}): {
  entries: Entry[]; matched: number; page: number; totalPages: number;
} {
  void entries;
  void filters;
  return { entries: [], matched: 0, page: 1, totalPages: 1 };
}

/** Intentionally empty until the behavior suite has produced the expected RED. */
export function PortalUsersAccessPanel(props: { view: UsersAccessView | null }) {
  void props;
  return null;
}
