"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Building2 } from "lucide-react";
import { parsePortalReturnView, portalContextReviewHref } from "@/features/auth/safe-next";
import { portalAvailableViews, resolvePortalView, type PortalView } from "./portal-navigation-state";
import styles from "./portal.module.css";

/** The return preference follows native URL navigation; it never grants access. */
export function PortalContextLink({ overview, scopeLabel, initialView = "today", allowedViews }: {
  overview: boolean;
  scopeLabel: string;
  initialView?: PortalView;
  allowedViews?: PortalView[];
}) {
  const params = useSearchParams();
  const value = (key: string) => {
    const values = params?.getAll(key) ?? [];
    return values.length === 1 ? values[0] : values.length ? values : undefined;
  };
  const returnView = overview
    ? params ? resolvePortalView({ view: value("view"), tab: value("tab") }, allowedViews ? new Set(allowedViews) : portalAvailableViews(true)) : initialView
    : parsePortalReturnView(value("returnView"));
  return <Link href={portalContextReviewHref(returnView)} prefetch={false} className={styles.scope} aria-label={`Mi contexto: ${scopeLabel}`}>
    <Building2 size={16} aria-hidden="true" />{scopeLabel}
  </Link>;
}
