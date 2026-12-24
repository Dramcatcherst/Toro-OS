import { describe, expect, it } from "vitest";
import { handleMetaBookingSearch } from "./meta-booking-search";

const key = "a".repeat(48);
const config = { enabled: true, key, now: new Date("2027-01-01T02:00:00Z") };
const search = {
  from: "2026-12-31", to: "2027-01-03", adults: 2, children: 0, rooms: 1, lang: "en",
};

function request(body: unknown, suppliedKey = key, contentType = "application/json") {
  return new Request("https://example.test/api/connectors/meta/booking-search", {
    method: "POST",
    headers: { "content-type": contentType, "x-toro-meta-key": suppliedKey },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("Meta booking search bridge", () => {
  it("fails closed when disabled or missing a valid server key", async () => {
    expect((await handleMetaBookingSearch(request(search), { ...config, enabled: false })).status).toBe(404);
    expect((await handleMetaBookingSearch(request(search), { ...config, key: "short" })).status).toBe(404);
    expect((await handleMetaBookingSearch(request(search), { ...config, key: undefined })).status).toBe(404);
  });

  it("rejects missing and incorrect keys before reading the body", async () => {
    for (const supplied of ["", "b".repeat(48), "a".repeat(129)]) {
      expect((await handleMetaBookingSearch(request(search, supplied), config)).status).toBe(401);
    }
  });

  it("rejects non-JSON, malformed, oversized and extra personal data", async () => {
    expect((await handleMetaBookingSearch(request(search, key, "text/plain"), config)).status).toBe(415);
    expect((await handleMetaBookingSearch(request("{"), config)).status).toBe(400);
    expect((await handleMetaBookingSearch(request("x".repeat(4097)), config)).status).toBe(413);
    expect((await handleMetaBookingSearch(request({ ...search, phone: "test" }), config)).status).toBe(422);
    expect((await handleMetaBookingSearch(request({ ...search, adults: "2" }), config)).status).toBe(422);
  });

  it("returns a public link without claiming availability or a price", async () => {
    const response = await handleMetaBookingSearch(request(search), config);
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    const result = await response.json();
    expect(result).toMatchObject({ state: "ready", availability: "not_checked" });
    expect(Object.keys(result).sort()).toEqual(["availability", "state", "url"]);
    const url = new URL(result.url);
    expect(url.origin).toBe("https://dreamcatcherhotel.kross.travel");
    expect(url.searchParams.get("kross_lang")).toBe("en");
  });

  it("requires child ages and routes groups to reception", async () => {
    const missing = await handleMetaBookingSearch(request({ ...search, children: 1 }), config);
    expect(await missing.json()).toEqual({ state: "needs_input", missing: ["childAges"] });
    const ready = await handleMetaBookingSearch(request({ ...search, children: 2, childAges: [0, 17] }), config);
    expect(new URL((await ready.json()).url).searchParams.get("guests_rooms")).toBe("2,2,0,17;");
    const group = await handleMetaBookingSearch(request({ ...search, rooms: 2 }), config);
    expect(await group.json()).toEqual({ state: "reception", reason: "group_or_multiple_rooms" });
    const largerGroup = await handleMetaBookingSearch(request({ ...search, children: 7, childAges: Array(7).fill(5) }), config);
    expect(await largerGroup.json()).toEqual({ state: "reception", reason: "group_or_multiple_rooms" });
  });

  it("uses the property's date and rejects past or reversed stays", async () => {
    const past = await handleMetaBookingSearch(request({ ...search, from: "2026-12-30" }), config);
    expect(await past.json()).toEqual({ state: "needs_input", missing: ["from"] });
    const reversed = await handleMetaBookingSearch(request({ ...search, to: "2026-12-31" }), config);
    expect(await reversed.json()).toEqual({ state: "needs_input", missing: ["to"] });
  });
});
