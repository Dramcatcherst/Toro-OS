"use client";

import { useSyncExternalStore } from "react";
import { Clock3 } from "lucide-react";
import { TORO_TIME_ZONE } from "@/lib/reporting-policy";
import styles from "./portal.module.css";

const clock = new Intl.DateTimeFormat("es-CR", { timeZone: TORO_TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const getMinute = () => Math.floor(Date.now() / 60_000);
const getServerMinute = () => null;
const listeners = new Set<() => void>();
let timer: number | undefined;

function syncClock() {
  window.clearTimeout(timer);
  if (document.visibilityState !== "visible") return;
  const untilNextMinute = 60_000 - Date.now() % 60_000;
  timer = window.setTimeout(syncClock, untilNextMinute);
  for (const listener of listeners) listener();
}

export function subscribePortalClock(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    document.addEventListener("visibilitychange", syncClock);
    syncClock();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      document.removeEventListener("visibilitychange", syncClock);
      window.clearTimeout(timer);
    }
  };
}

export function PortalClock() {
  const minute = useSyncExternalStore(subscribePortalClock, getMinute, getServerMinute);
  const now = minute === null ? null : new Date(minute * 60_000);
  return <span className={styles.clock} title="Hora de Costa Rica">
    <Clock3 size={15} aria-hidden="true" />
    {now ? <time dateTime={now.toISOString()}>{clock.format(now)} CR</time> : <span>Hora CR</span>}
  </span>;
}
