import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

function readColumns(): number {
  const value = getComputedStyle(document.documentElement).getPropertyValue(
    "--columns",
  );
  // At least 1, so a missing value cannot break row grouping.
  return Math.max(1, Number.parseInt(value, 10) || 1);
}

/** The current column count, which CSS owns (see globals.css). */
export function useColumns(): number {
  return useSyncExternalStore(subscribe, readColumns, () => 1);
}
