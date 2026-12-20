"use client";

import { useSyncExternalStore } from "react";

/**
 * A shared one-second clock. Components read the current time from this store
 * instead of calling Date.now() during render, which keeps renders pure and
 * avoids reading the clock during prerendering (the server snapshot is 0).
 */
let current = 0;
let timer: number | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (timer === undefined) {
    current = Date.now();
    timer = window.setInterval(() => {
      current = Date.now();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}

/** Current epoch milliseconds, ticking every second while `active`. Returns 0 before mount. */
export function useNow(active = true): number {
  return useSyncExternalStore(
    active ? subscribe : noopSubscribe,
    () => (active ? current : 0),
    () => 0,
  );
}

function noopSubscribe() {
  return () => {};
}
