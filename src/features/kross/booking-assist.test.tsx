import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { KrossBookingAssist } from "./booking-assist";
import { parseBookingAssistPrefill } from "./booking-assist-prefill";

const initial = {
  from: "2026-11-08",
  to: "2026-11-10",
  adults: 2,
  children: 1,
  currency: "CRC" as const,
};

describe("KrossBookingAssist", () => {
  it("renders the preserved arrival and occupancy while asking to correct a reversed prefill", () => {
    const parsed = parseBookingAssistPrefill(new URLSearchParams("from=2026-11-10&to=2026-11-08&adults=4&children=2&currency=CRC"));
    const html = renderToStaticMarkup(<KrossBookingAssist initial={parsed} localToday="2026-11-01" />);
    const inputs = [...html.matchAll(/<input\b[^>]*>/g)].map(match => match[0]);
    expect(inputs[0]).toContain('value="2026-11-10"');
    expect(inputs[1]).toContain('value=""');
    expect(inputs[2]).toContain('value="4"');
    expect(inputs[3]).toContain('value="2"');
    expect(html).not.toContain("Abrir búsqueda mediante enlace");
  });

  it("renders a usable official link independently of the popup for a valid search", () => {
    const html = renderToStaticMarkup(<KrossBookingAssist initial={{ ...initial, children: 0 }} localToday="2026-11-01" />);
    const anchor = html.match(/<a\b([^>]*)>Abrir búsqueda mediante enlace<\/a>/);

    expect(anchor).not.toBeNull();
    const attributes = anchor![1];
    const href = attributes.match(/href="([^"]+)"/)?.[1].replaceAll("&amp;", "&");
    const url = new URL(href!);
    expect(url.origin + url.pathname).toBe("https://dreamcatcherhotel.kross.travel/book/step1");
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      from: initial.from,
      to: initial.to,
      adults: "2",
      children: "0",
      rooms: "1",
      currency: "CRC",
    });
    expect(attributes).toContain('target="_blank"');
    expect(attributes).toContain('rel="noopener noreferrer"');
    expect(html).toContain("Si no se abre una pestaña, usa este enlace.");
  });

  it("asks for each child's age before offering an official link", () => {
    const html = renderToStaticMarkup(<KrossBookingAssist initial={{ ...initial, children: 2 }} localToday="2026-11-01" />);
    expect(html).toContain("Edad del menor 1");
    expect(html).toContain("Edad del menor 2");
    expect(html).not.toContain("Abrir búsqueda mediante enlace");
    expect(html).not.toContain('href="https://dreamcatcherhotel.kross.travel/');
  });

  it("uses the requested language in the official link", () => {
    const html = renderToStaticMarkup(<KrossBookingAssist initial={{ ...initial, children: 0, lang: "en" }} localToday="2026-11-01" />);
    expect(html).toContain("kross_lang=en");
  });

  it.each([
    { ...initial, from: "" },
    { ...initial, to: "2026-11-07" },
    { ...initial, adults: 0 },
  ])("does not offer the official link for an invalid search: %j", (invalid) => {
    const html = renderToStaticMarkup(<KrossBookingAssist initial={invalid} localToday="2026-11-01" />);

    expect(html).not.toContain("Abrir búsqueda mediante enlace");
    expect(html).not.toContain('href="https://dreamcatcherhotel.kross.travel/');
  });
});

it("does not offer a search link for a past arrival", () => {
  const html = renderToStaticMarkup(<KrossBookingAssist initial={initial} localToday="2026-11-09" />);
  expect(html).not.toContain("Abrir búsqueda mediante enlace");
});
