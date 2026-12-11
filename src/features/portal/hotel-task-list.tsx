"use client";

import type { HotelOperationsView, HotelTask } from "./hotel-operations";
import { hotelTaskCoverage, portalCaseFromTask } from "./portal-case";
import { PortalWorkList } from "./portal-work-list";

/** Compatibility adapter over the same case list; never truncates before filtering. */
export function HotelTaskList({ items, source, readAt = null }: {
  items: HotelTask[]; source?: HotelOperationsView["tasks"]; readAt?: string | null;
}) {
  return <PortalWorkList work={{ items: items.map(item => portalCaseFromTask(item, readAt)), sources: [{
    kind: "task", label: "Tareas registradas", state: "ready", readAt,
    coverage: source ? hotelTaskCoverage(source, items.length) : { rowsRead: null, visible: items.length, limitReached: null, total: null },
    note: "Estado registrado en TORO; no certifica ejecución o inspección física.",
  }] }} />;
}
