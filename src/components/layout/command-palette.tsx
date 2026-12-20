"use client";

import { Keyboard, Moon, Pause, Play, Square } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ROUTES, SECTIONS, STATUS_LABELS } from "@/content/routes";
import { isTimerRunning, pauseTimer, resumeTimer, startTimer, stopTimer } from "@/lib/ta/hours";
import { useTaState } from "@/lib/ta/store";
import { newId } from "@/lib/local-store";
import { routeIcon } from "./icons";
import { toggleTheme } from "./theme";

interface PaletteContextValue {
  openPalette: () => void;
  openShortcuts: () => void;
}

const PaletteContext = createContext<PaletteContextValue>({ openPalette: () => {}, openShortcuts: () => {} });

export function usePalette() {
  return useContext(PaletteContext);
}

export const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ["Ctrl", "K"], label: "Open command palette (⌘K on macOS)" },
  { keys: ["Ctrl", "B"], label: "Collapse or expand the sidebar" },
  { keys: ["Shift", "?"], label: "Show keyboard shortcuts" },
  { keys: ["Alt", "T"], label: "Start or pause the TA timer" },
  { keys: ["Esc"], label: "Close dialogs and exit full-screen lab mode" },
];

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const router = useRouter();
  const [ta, setTa] = useTaState();

  const timerAction = useCallback(
    (action: "toggle" | "stop") => {
      setTa((s) => {
        const now = new Date();
        if (action === "stop") {
          if (!s.timer) return s;
          const session = stopTimer(s.timer, now, newId("s"));
          return { ...s, timer: null, sessions: session ? [...s.sessions, session] : s.sessions };
        }
        if (!s.timer) return { ...s, timer: startTimer(now, { category: "grading" }) };
        return { ...s, timer: isTimerRunning(s.timer) ? pauseTimer(s.timer, now) : resumeTimer(s.timer, now) };
      });
    },
    [setTa],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (!mod && e.key === "?" && !isTypingTarget(e.target)) {
        e.preventDefault();
        setShortcutsOpen(true);
      } else if (e.altKey && !mod && e.code === "KeyT" && !isTypingTarget(e.target)) {
        e.preventDefault();
        timerAction("toggle");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [timerAction]);

  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  const ctx = useMemo(() => ({ openPalette: () => setOpen(true), openShortcuts: () => setShortcutsOpen(true) }), []);
  const running = isTimerRunning(ta?.timer ?? null);

  return (
    <PaletteContext.Provider value={ctx}>
      {children}
      <CommandDialog open={open} onOpenChange={setOpen} title="Search SecureAI Lab" description="Jump to a page or run an action">
        <CommandInput placeholder="Search pages and actions…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Actions">
            <CommandItem onSelect={() => run(() => timerAction("toggle"))}>
              {running ? <Pause aria-hidden /> : <Play aria-hidden />}
              {ta?.timer ? (running ? "Pause TA timer" : "Resume TA timer") : "Start TA timer (grading)"}
              <CommandShortcut>Alt T</CommandShortcut>
            </CommandItem>
            {ta?.timer && (
              <CommandItem onSelect={() => run(() => timerAction("stop"))}>
                <Square aria-hidden /> Stop timer and save session
              </CommandItem>
            )}
            <CommandItem onSelect={() => run(toggleTheme)}>
              <Moon aria-hidden /> Toggle light or dark theme
            </CommandItem>
            <CommandItem onSelect={() => run(() => setShortcutsOpen(true))}>
              <Keyboard aria-hidden /> Keyboard shortcuts
              <CommandShortcut>?</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          {SECTIONS.map((section) => (
            <CommandGroup key={section.id} heading={section.label}>
              {ROUTES.filter((r) => r.section === section.id).map((r) => {
                const Icon = routeIcon(r.icon);
                return (
                  <CommandItem
                    key={r.href}
                    value={`${r.title} ${r.description} ${r.href}`}
                    onSelect={() => run(() => router.push(r.href))}
                  >
                    <Icon aria-hidden />
                    <span className="truncate">{r.title}</span>
                    {r.status !== "functional" && <CommandShortcut>{STATUS_LABELS[r.status]}</CommandShortcut>}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
      <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Keyboard shortcuts</DialogTitle>
            <DialogDescription>Shortcuts are ignored while typing in a field, except the command palette.</DialogDescription>
          </DialogHeader>
          <ul className="divide-y text-sm">
            {SHORTCUTS.map((s) => (
              <li key={s.label} className="flex items-center justify-between gap-4 py-2">
                <span>{s.label}</span>
                <span className="flex gap-1">
                  {s.keys.map((k) => (
                    <kbd key={k} className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
                      {k}
                    </kbd>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </PaletteContext.Provider>
  );
}
