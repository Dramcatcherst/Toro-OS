import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ToroResolvedContext } from "@/features/context/types";
import type { UsersAccessView } from "./users-access";

export async function readUsersAccessWithClient(context: ToroResolvedContext, client: SupabaseClient): Promise<UsersAccessView> {
  void context;
  void client;
  return { state: "denied" };
}
export async function loadUsersAccess(context: ToroResolvedContext): Promise<UsersAccessView> {
  void context;
  return { state: "denied" };
}
