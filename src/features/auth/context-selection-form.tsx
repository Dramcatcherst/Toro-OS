"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import type { PortalView } from "@/features/portal/portal-navigation-state";
import { contextSelectionDestination, type ContextSelectionIntent } from "./context-selection-response";
import { notifyPrivateContextChange } from "./private-view-guard";
import { withAuthBudget } from "./request-budget";
import { portalContextReviewHref } from "./safe-next";
import styles from "./auth.module.css";

type ContextSelectionFormProps = {
  intent: ContextSelectionIntent;
  returnView?: PortalView | null;
  className?: string;
  children: ReactNode;
};

export function ContextSelectionForm({ intent, returnView, className, children }: ContextSelectionFormProps) {
  const inFlight = useRef(false);
  const requiresReview = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reviewPath = portalContextReviewHref(returnView ?? null);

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
      if (returnView) body.set("returnView", returnView);
      const destination = await withAuthBudget(15_000, async signal => {
        const response = await fetch("/api/brain/context/selection", {
          method: "POST", credentials: "same-origin", redirect: "error",
          headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
          body: body.toString(), signal,
        });
        if (!response.ok || response.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
          throw new Error("selection_not_confirmed");
        }
        const verified = contextSelectionDestination(await response.json(), intent);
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
    <fieldset disabled={pending || error !== null} className="m-0 min-w-0 border-0 p-0 disabled:opacity-60">{children}</fieldset>
    {pending ? <p role="status" className="mt-2 text-sm">Verificando contexto…</p> : null}
    {error ? <div className="mt-2">
      <p id="context-selection-error" role="alert" className={styles.error}>{error}</p>
      <a href={reviewPath} className={styles.secondaryAction}>Revisar contexto</a>
    </div> : null}
  </form>;
}
