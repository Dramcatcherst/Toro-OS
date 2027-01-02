import { handleMetaBookingSearch } from "@/features/kross/meta-booking-search";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return handleMetaBookingSearch(request, {
    enabled: internalCapabilityEnabled("TORO_META_BOOKING_LINK_ENABLED"),
    key: process.env.TORO_META_BOOKING_LINK_KEY,
  });
}
