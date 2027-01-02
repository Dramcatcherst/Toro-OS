"use client";
import { useEffect, useRef } from "react";
import styles from "./electricity.module.css";
const key = "toro.electricity.display.v1";
function show(el: HTMLDivElement, size: string, layout: string) {
  const parent = el.closest<HTMLElement>("#electricidad");
  if (!parent) return;
  parent.style.fontSize = Number(size) / 100 + "rem";
  parent.dataset.layout = layout;
}
export function Display({ en }: { en: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const zoom = useRef<HTMLInputElement>(null);
  const layout = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    const host = box.current,
      size = zoom.current,
      mode = layout.current;
    if (!host || !size || !mode) return;
    try {
      const saved = localStorage
        .getItem(key)
        ?.match(/^(90|100|110|120|130|140|150)-(auto|grid|rows)$/);
      if (saved) {
        size.value = saved[1];
        mode.value = saved[2];
        show(host, size.value, mode.value);
      }
    } catch {
      /* Storage is optional. */
    }
    if (window.location.hash === "#electricidad") {
      const frame = requestAnimationFrame(() =>
        document
          .getElementById("electricidad")
          ?.scrollIntoView({ block: "start" }),
      );
      return () => cancelAnimationFrame(frame);
    }
  }, []);
  function change() {
    const host = box.current,
      size = zoom.current,
      mode = layout.current;
    if (!host || !size || !mode) return;
    show(host, size.value, mode.value);
    try {
      localStorage.setItem(key, size.value + "-" + mode.value);
    } catch {
      /* Session only. */
    }
  }
  return (
    <div ref={box} className={styles.controls}>
      <label>
        A{" "}
        <input
          ref={zoom}
          type="range"
          min="90"
          max="150"
          step="10"
          defaultValue={100}
          aria-label={en ? "Text size" : "Tamaño del texto"}
          onChange={change}
        />
        <b>A</b>
      </label>
      <select
        ref={layout}
        defaultValue="auto"
        aria-label={en ? "Meter layout" : "Vista de medidores"}
        onChange={change}
      >
        <option value="auto">Auto</option>
        <option value="rows">{en ? "Rows" : "Filas"}</option>
        <option value="grid">{en ? "Cards" : "Cuadros"}</option>
      </select>
      <a
        href={
          "/portal?view=money&informes=electricidad" +
          (en ? "" : "&idioma=en") +
          "#electricidad"
        }
        hrefLang={en ? "es" : "en"}
      >
        {en ? "ES" : "EN"}
      </a>
    </div>
  );
}
