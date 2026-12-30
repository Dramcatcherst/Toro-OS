import "server-only";
import { NextResponse } from "next/server";
// Legacy credential forwarding retired. Kept only to reject old imports.
export async function dreamTeamLogin() {
  return NextResponse.json({state:"legacy_login_retired"},{status:410,headers:{"Cache-Control":"private, no-store"}});
}
