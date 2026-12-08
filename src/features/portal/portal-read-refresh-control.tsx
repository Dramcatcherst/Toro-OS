"use client";
import { useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Info, RefreshCw } from "lucide-react";
import { createPortalReadRefresh } from "./portal-read-refresh";
import styles from "./hotel-control-center.module.css";

export function PortalReadRefresh() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const pendingRef = useRef(false);
  const controller = useRef<ReturnType<typeof createPortalReadRefresh> | null>(null);
  useEffect(() => { pendingRef.current = pending; }, [pending]);
  useEffect(() => {
    const current = createPortalReadRefresh({
      now: () => performance.now(),
      ready: () => document.visibilityState === "visible" && navigator.onLine && !pendingRef.current,
      refresh: () => { pendingRef.current = true; startTransition(() => router.refresh()); },
      schedule: (callback, delay) => { const timer = window.setInterval(callback, delay); return () => window.clearInterval(timer); },
    });
    controller.current = current;
    const wake = () => { current.request(); };
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    window.addEventListener("focus", wake);
    return () => {
      current.stop(); controller.current = null;
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
      window.removeEventListener("focus", wake);
    };
  }, [router]);
  return <div className={styles.refresh}>
    <button type="button" disabled={pending} onClick={() => controller.current?.request(true)}>
      <RefreshCw size={14} aria-hidden="true" />{pending ? "Consultando…" : "Actualizar ahora"}
    </button>
    <details><summary aria-label="Cuándo se actualiza"><Info size={16} aria-hidden="true" /></summary>
      <p>Consulta cada 2 min con la página visible y conexión. También se consulta al volver a la ventana o recuperar conexión si ya pasaron 2 min.
        Puedes actualizar manualmente. Cada registro conserva su fecha de origen.</p>
    </details>
  </div>;
}
