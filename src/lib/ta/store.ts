"use client";

import { createLocalStore, useLocalStore } from "@/lib/local-store";
import { taStateSchema, type TaState } from "./schema";
import { demoState } from "./seed";

/**
 * TA workspace store. Stored only in this browser's localStorage under one key.
 * It starts with synthetic demo data; the TA can switch to a clean personal
 * workspace, export a JSON backup, and import it again.
 */
export const taStore = createLocalStore("secureai.ta.v1", taStateSchema, () => demoState());

export function useTaState(): [TaState | null, (u: TaState | ((p: TaState) => TaState)) => void] {
  return useLocalStore(taStore);
}
