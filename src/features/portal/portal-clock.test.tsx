import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { PortalClock, subscribePortalClock } from "./portal-clock";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("provides a time-zone label in server-rendered HTML before reading a device clock", () => {
  expect(renderToStaticMarkup(<PortalClock />)).toContain("Hora CR");
});

it("shares one minute boundary and refreshes on returning from a hidden tab", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-08T05:59:58Z"));
  const page = Object.assign(new EventTarget(), { visibilityState: "visible" });
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", { setTimeout, clearTimeout });
  const displayed = vi.fn();
  const menu = vi.fn();
  const removeDisplayed = subscribePortalClock(displayed);
  const removeMenu = subscribePortalClock(menu);
  try {
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(2000);
    expect(menu).toHaveBeenCalledTimes(1);
    page.visibilityState = "hidden";
    page.dispatchEvent(new Event("visibilitychange"));
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(300_000);
    expect(menu).toHaveBeenCalledTimes(1);
    page.visibilityState = "visible";
    page.dispatchEvent(new Event("visibilitychange"));
    expect(menu).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(1);
    removeDisplayed();
    expect(vi.getTimerCount()).toBe(1);
  } finally {
    removeDisplayed();
    removeMenu();
  }
  expect(vi.getTimerCount()).toBe(0);
  page.dispatchEvent(new Event("visibilitychange"));
  expect(vi.getTimerCount()).toBe(0);
});
