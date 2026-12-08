import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { summarizePortalMail } from "@/features/comms/portal-mail-summary";
import { PortalMailPanel } from "./portal-mail-panel";

const cut = "2026-11-01T02:30:00Z";
const example = (followup_state: string) => ({ mailbox: "alias@example.org", followup_state });

it("counts cases from all recognized states and never exposes record contents", () => {
  const cases = ["needs_reply", "draft_ready", "review", "waiting_on_them", "resolved", "responded", "no_reply_needed", "unrecognized"].map(example);
  const rows = [
    ...cases.map(row => ({ ...row, subject: "private sentinel", source_url: "https://example.org/private" })),
    { mailbox: "invalid mailbox", followup_state: "needs_reply" }, { mailbox: null, followup_state: "draft_ready" },
  ];
  const summary = summarizePortalMail(rows, cut, rows.length);
  expect(summary).toEqual({ asOf: cut, withMailbox: 8, rowsRead: 10, limitReached: true,
    counts: { needsReply: 1, draftReady: 1, review: 1, waiting: 1, closed: 3, unclassified: 1 } });
  const html = renderToStaticMarkup(<PortalMailPanel summary={summary} canOpenGmail={false} />);
  for (const visible of ["4 seguimientos abiertos", "Borrador registrado", "Por responder", "En espera de respuesta", "Por revisar", "Estado sin clasificar", "alcanzó su límite", "Costa Rica", "sincronización del buzón está sin verificar"]) expect(html).toContain(visible);
  for (const privateValue of ["example", "private sentinel", "unrecognized", "https://mail.google.com"]) expect(html).not.toContain(privateValue);
});

it("keeps native navigation distinct from aggregate access and selects no account", () => {
  const html = renderToStaticMarkup(<PortalMailPanel summary={null} canOpenGmail />);
  expect(html).toContain('href="https://mail.google.com/"');
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html).toContain('referrerPolicy="no-referrer"');
  expect(html).toContain("cuenta de trabajo");
  expect(html).toContain("no están disponibles para esta sesión");
  expect(html).not.toContain("0 registros");
  expect(renderToStaticMarkup(<PortalMailPanel summary={null} canOpenGmail={false} />)).toBe("");
});

it("describes an empty bounded read without implying an empty live inbox", () => {
  const html = renderToStaticMarkup(<PortalMailPanel summary={summarizePortalMail([], cut, 100)} canOpenGmail={false} />);
  expect(html).toContain("Sin estados abiertos reconocidos en los registros consultados");
  expect(html).toContain("0 registros de comunicaciones");
  expect(html).not.toContain("alcanzó su límite");
});
