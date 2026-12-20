"use client";

import { createLocalStore, useLocalStore } from "@/lib/local-store";
import { defaultReadinessState, readinessStateSchema } from "@/lib/ta/readiness";

/** Browser-local readiness tracker. Never sent to a server. */
export const readinessStore = createLocalStore("secureai.readiness.v1", readinessStateSchema, defaultReadinessState);

export function useReadinessState() {
  return useLocalStore(readinessStore);
}
