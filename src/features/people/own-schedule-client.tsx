"use client";
import { useEffect, useState } from "react";
import { decodeOwnScheduleResponse } from "./own-schedule-response";
import { OwnSchedulePanel } from "./own-schedule-panel";
import { dateInScheduleZone, type OwnScheduleView } from "./own-schedule";
import { TORO_TIME_ZONE } from "@/lib/reporting-policy";

export function OwnScheduleClient() {
  const [view, setView] = useState<OwnScheduleView | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const from = dateInScheduleZone(new Date(), TORO_TIME_ZONE);
    const end = new Date(from + "T00:00:00Z");
    end.setUTCDate(end.getUTCDate() + 6);
    const to = end.toISOString().slice(0, 10);
    async function read() {
      try {
        const response = await fetch("/api/people/own-schedule?" + new URLSearchParams({ from, to }), {
          cache: "no-store", credentials: "same-origin", signal: controller.signal,
        });
        const data = await response.json();
        if (controller.signal.aborted) return;
        if (response.ok) setView(decodeOwnScheduleResponse(data, from, to));
        else setView({ state: response.status === 401 || response.status === 403 || response.status === 409
          ? "denied" : response.status === 400 ? "invalid_period" : "unavailable" });
      } catch {
        if (!controller.signal.aborted) setView({ state: "unavailable" });
      }
    }
    void read();
    return () => controller.abort();
  }, []);
  return view ? <OwnSchedulePanel view={view} /> : <p role="status">Consultando mi horario…</p>;
}
