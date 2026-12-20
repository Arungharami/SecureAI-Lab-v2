"use client";

import Link from "next/link";
import { createContext, useContext } from "react";
import { LoadingState, Notice } from "@/components/common/states";
import { WORK_CATEGORIES, type TaState, type WorkCategoryId } from "@/lib/ta/schema";
import { taStore, useTaState } from "@/lib/ta/store";

type Setter = (u: TaState | ((p: TaState) => TaState)) => void;

const TaContext = createContext<{ state: TaState; set: Setter } | null>(null);

/** Access the loaded TA state inside <TaWorkspace>. */
export function useTa() {
  const ctx = useContext(TaContext);
  if (!ctx) throw new Error("useTa must be used inside <TaWorkspace>");
  return ctx;
}

export function categoryLabel(id: WorkCategoryId): string {
  return WORK_CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

/**
 * Loads the browser-local TA workspace and shows its mode.
 * Data lives only in this browser; nothing is sent to a server.
 */
export function TaWorkspace({ children }: { children: React.ReactNode }) {
  const [state, set] = useTaState();
  if (!state) return <LoadingState />;
  const loadError = taStore.error();
  return (
    <TaContext.Provider value={{ state, set }}>
      {loadError && (
        <Notice tone="warning" title="Workspace data was reset" className="mb-4">
          {loadError}
        </Notice>
      )}
      {state.mode === "demo" ? (
        <Notice className="no-print mb-5" title="Demonstration data">
          You are viewing synthetic TA data stored only in this browser. Changes persist locally. To track real hours privately in this
          browser, start a clean workspace in <Link href="/settings">Settings</Link>. This is a personal tracker, not an official payroll or
          timekeeping system.
        </Notice>
      ) : (
        <Notice className="no-print mb-5" title="Personal workspace (this browser only)">
          Your data is stored only in this browser&apos;s local storage and is never uploaded. Export a backup from{" "}
          <Link href="/settings">Settings</Link>. Do not enter student names, grades or other protected records.
        </Notice>
      )}
      {children}
    </TaContext.Provider>
  );
}
