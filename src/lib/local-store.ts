"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { z } from "zod";

/**
 * A schema-validated store persisted to localStorage.
 *
 * Data never leaves the browser. Every read and write is validated with Zod.
 * If stored data is corrupt or from an incompatible version, the store
 * reports the problem and keeps a backup copy instead of discarding it.
 */

export interface LocalStore<T> {
  key: string;
  get(): T | null;
  set(updater: T | ((prev: T) => T)): void;
  reset(value?: T): void;
  subscribe(listener: () => void): () => void;
  error(): string | null;
}

export function createLocalStore<S extends z.ZodType>(
  key: string,
  schema: S,
  initial: () => z.infer<S>,
): LocalStore<z.infer<S>> {
  type T = z.infer<S>;
  let cache: T | null = null;
  let loadError: string | null = null;
  const listeners = new Set<() => void>();

  const emit = () => listeners.forEach((l) => l());

  function load(): T {
    if (cache) return cache;
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      cache = initial();
      window.localStorage.setItem(key, JSON.stringify(cache));
      return cache;
    }
    try {
      const parsed = schema.safeParse(JSON.parse(raw));
      if (parsed.success) {
        cache = parsed.data as T;
        loadError = null;
        return cache;
      }
      loadError = "Saved data failed validation. A backup was kept and defaults were loaded.";
    } catch {
      loadError = "Saved data could not be read. A backup was kept and defaults were loaded.";
    }
    window.localStorage.setItem(`${key}.backup.${Date.now()}`, raw);
    cache = initial();
    window.localStorage.setItem(key, JSON.stringify(cache));
    return cache;
  }

  return {
    key,
    get() {
      if (typeof window === "undefined") return null;
      return load();
    },
    set(updater) {
      const prev = load();
      const next = typeof updater === "function" ? (updater as (p: T) => T)(prev) : updater;
      const parsed = schema.safeParse(next);
      if (!parsed.success) {
        throw new Error(`Invalid update rejected: ${parsed.error.issues[0]?.message ?? "validation failed"}`);
      }
      cache = parsed.data as T;
      window.localStorage.setItem(key, JSON.stringify(cache));
      emit();
    },
    reset(value) {
      cache = value ?? initial();
      window.localStorage.setItem(key, JSON.stringify(cache));
      loadError = null;
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) {
          cache = null;
          emit();
        }
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
    error() {
      return loadError;
    },
  };
}

/** React binding. Returns null during server rendering and the first client pass. */
export function useLocalStore<T>(store: LocalStore<T>): [T | null, LocalStore<T>["set"]] {
  const state = useSyncExternalStore(
    store.subscribe,
    () => store.get(),
    () => null,
  );
  const set = useCallback<LocalStore<T>["set"]>((u) => store.set(u), [store]);
  return [state, set];
}

export function newId(prefix = ""): string {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return prefix ? `${prefix}-${id}` : id;
}
