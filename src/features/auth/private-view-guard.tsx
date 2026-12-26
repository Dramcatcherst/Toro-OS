"use client";

import { useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

export const PRIVATE_VIEW_INVALIDATION_KEY = "toro_private_view_invalidation_v1";
export const PRIVATE_VIEW_LOCAL_INVALIDATION_EVENT = "toro:private-view-invalidation";

function publishInvalidation(kind: "logout" | "context") {
  try {
    window.localStorage.setItem(PRIVATE_VIEW_INVALIDATION_KEY,
      `${kind}:${Date.now()}:${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`);
  } catch {
    // Storage can be disabled. Full document navigation remains available.
  }
}

/** A content-free UI invalidation signal, never an identity or session grant. */
export function notifyPrivateViews() { publishInvalidation("logout"); }

/** Call only after the existing endpoint acknowledges a verified scope change. */
export function notifyPrivateContextChange() {
  publishInvalidation("context");
  // The initiating tab does not receive its own storage event. Its form will
  // navigate to the finite destination immediately after discarding this DOM.
  window.dispatchEvent(new Event(PRIVATE_VIEW_LOCAL_INVALIDATION_EVENT));
}

export function parsePrivateInvalidation(value: string | null, now: number): { kind: "context" | "logout"; at: number } | null {
  const signal = value?.match(/^(context|logout):([0-9]{1,16}):[a-z0-9-]+$/);
  if (!signal || !Number.isFinite(now)) return null;
  const at = Number(signal[2]);
  if (!Number.isSafeInteger(at) || at <= 0 || at > now) return null;
  return { kind: signal[1] === "context" ? "context" : "logout", at };
}

function newerDocumentSignal() {
  try {
    const value = window.localStorage.getItem(PRIVATE_VIEW_INVALIDATION_KEY);
    const signal = parsePrivateInvalidation(value, Date.now());
    const startedAt = window.performance?.timeOrigin;
    if (!signal || !Number.isFinite(startedAt) || startedAt <= 0) return null;
    const at = signal.at;
    // Storage is untrusted UI metadata. Unknown/future clocks never authorize
    // a reload loop or establish freshness; live invalidation still works.
    if (!Number.isSafeInteger(at) || at > Date.now() || at < Math.floor(startedAt)) return null;
    return signal.kind;
  } catch {
    // Native server checks remain authoritative when storage is unavailable.
    return null;
  }
}

/** Hide an arriving SSR subtree until its document signal has been checked. */
export function PrivateViewGuard({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<"pending" | "ready" | "invalidated">("pending");
  useEffect(() => {
    let disposed = false;
    let navigating = false;
    let discarded = false;
    const discard = () => { discarded = true; flushSync(() => setPhase("invalidated")); };
    const navigate = (kind: "context" | "logout") => {
      if (disposed || navigating) return;
      navigating = true;
      discard();
      if (kind === "context") window.location.reload();
      else window.location.replace("/login?next=/my-toro");
    };
    const storage = (event: StorageEvent) => {
      if (event.key !== PRIVATE_VIEW_INVALIDATION_KEY || !event.newValue) return;
      // A private-page reload could race the other tab's pending logout POST.
      // The login document never contains the old private page's server payload.
      const signal = parsePrivateInvalidation(event.newValue, Date.now());
      if (signal) navigate(signal.kind);
      else navigate("logout"); // Fail closed on malformed live invalidation.
    };
    const pagehide = () => { discard(); };
    const pageshow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      // Authentication and scope are checked anew by the existing server page.
      navigate("context");
    };
    window.addEventListener("storage", storage);
    window.addEventListener(PRIVATE_VIEW_LOCAL_INVALIDATION_EVENT, discard);
    window.addEventListener("pagehide", pagehide);
    window.addEventListener("pageshow", pageshow);
    // Subscribe before reading the snapshot so an intervening event cannot be
    // lost. Keep SSR hidden; flush outside the effect before any navigation.
    queueMicrotask(() => {
      if (disposed || navigating || discarded) return;
      const missed = newerDocumentSignal();
      if (missed) navigate(missed);
      else setPhase("ready");
    });
    return () => {
      disposed = true;
      window.removeEventListener("storage", storage);
      window.removeEventListener(PRIVATE_VIEW_LOCAL_INVALIDATION_EVENT, discard);
      window.removeEventListener("pagehide", pagehide);
      window.removeEventListener("pageshow", pageshow);
    };
  }, []);
  if (phase === "invalidated") return null;
  return <>
    <noscript><style>{"[data-toro-private-pending] { display: contents !important; }"}</style></noscript>
    <div data-toro-private-pending={phase === "pending" ? "" : undefined}
      style={{ display: phase === "ready" ? "contents" : "none" }}>{children}</div>
  </>;
}
