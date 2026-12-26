"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import type { PortalView } from "@/features/portal/portal-navigation-state";
import { contextSelectionDestination, type ContextSelectionIntent } from "./context-selection-response";
import { notifyPrivateContextChange } from "./private-view-guard";
import { withAuthBudget } from "./request-budget";
import { isPortalV18NavigationPath } from "./portal-paths";
import { portalContextReviewHref } from "./safe-next";
import styles from "./auth.module.css";

type ContextSelectionFormProps = {
  intent: ContextSelectionIntent;
  returnView?: PortalView | null;
  returnV18?: string | null;
  className?: string;
  children: ReactNode;
};

export function ContextSelectionForm({ intent, returnView, returnV18, className, children }: ContextSelectionFormProps) {
  const inFlight = useRef(false);
  const requiresReview = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const v18Path = returnV18 && isPortalV18NavigationPath(returnV18) ? returnV18 : null;
  const reviewPath = v18Path ?? portalContextReviewHref(returnView ?? null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || requiresReview.current) return;
    inFlight.current = true;
    setPending(true);
    try {
      const data = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
      const body = new URLSearchParams({ intent });
      if (intent === "select") {
        const organizationId = data.get("organizationId");
        if (typeof organizationId !== "string") throw new Error("missing_selection");
        body.set("organizationId", organizationId);
      }
      if (returnV18 && (!v18Path || returnView)) throw new Error("invalid_return");
      if (returnView) body.set("returnView", returnView);
      if (v18Path) body.set("returnV18", v18Path);
      const destination = await withAuthBudget(15_000, async signal => {
        const response = await fetch("/api/brain/context/selection", {
          method: "POST", credentials: "same-origin", redirect: "error",
          headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
          body: body.toString(), signal,
        });
        if (!response.ok || response.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
          throw new Error("selection_not_confirmed");
        }
        const verified = contextSelectionDestination(await response.json(), intent, v18Path);
        if (!verified) throw new Error("selection_not_confirmed");
        return verified;
      });
      // Fetch has received the same-origin cookie response. Never broadcast
      // on click, HTTP failure, an uncertain response, or a mere return URL.
      notifyPrivateContextChange();
      window.location.replace(destination);
    } catch {
      requiresReview.current = true;
      setError("No pudimos confirmar el cambio. Revisa el contexto antes de volver a elegir.");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return <form method="post" action="/api/brain/context/selection" className={className}
    onSubmit={onSubmit} aria-busy={pending} aria-describedby={error ? "context-selection-error" : undefined}>
    <input type="hidden" name="intent" value={intent} />
    {returnView ? <input type="hidden" name="returnView" value={returnView} /> : null}
    {v18Path ? <input type="hidden" name="returnV18" value={v18Path} /> : null}
    <fieldset disabled={pending || error !== null} className="m-0 min-w-0 border-0 p-0 disabled:opacity-60">{children}</fieldset>
    {pending ? <p role="status" className="mt-2 text-sm">Verificando contexto…</p> : null}
    {error ? <div className="mt-2">
      <p id="context-selection-error" role="alert" className={styles.error}>{error}</p>
      <a href={reviewPath} className={styles.secondaryAction}>Revisar contexto</a>
    </div> : null}
  </form>;
}
