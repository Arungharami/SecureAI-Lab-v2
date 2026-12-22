"use client";

import { Menu, PanelLeftClose, PanelLeftOpen, Search, Timer } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createElement, useEffect, useState, useSyncExternalStore } from "react";
import { useNow } from "@/lib/use-now";
import { cn } from "cn";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { COURSE } from "@/content/course-identity";
import { ROUTES, SECTIONS, type RouteEntry } from "@/content/routes";
import { isTimerRunning, timerElapsedMs } from "@/lib/ta/hours";
import { useTaState } from "@/lib/ta/store";
import { formatClock } from "@/lib/time";
import { usePalette } from "./command-palette";
import { routeIcon } from "./icons";
import { ThemeToggle } from "./theme";

const COLLAPSE_KEY = "secureai.sidebar.collapsed";
const collapseListeners = new Set<() => void>();

function setCollapsed(v: boolean) {
  localStorage.setItem(COLLAPSE_KEY, v ? "1" : "0");
  collapseListeners.forEach((l) => l());
}

function useCollapsed(): boolean {
  return useSyncExternalStore(
    (l) => {
      collapseListeners.add(l);
      return () => collapseListeners.delete(l);
    },
    () => localStorage.getItem(COLLAPSE_KEY) === "1",
    () => false,
  );
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/ta" || href === "/professor" || href === "/student" || href === "/labs" || href === "/research" || href === "/admin") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({ route, collapsed, onNavigate }: { route: RouteEntry; collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = isActive(pathname, route.href);
  const link = (
    <Link
      href={route.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors",
        "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        active && "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
        collapsed && "justify-center px-0",
      )}
    >
      {createElement(routeIcon(route.icon), { className: cn("size-4 shrink-0", active ? "text-brand" : "text-muted-foreground"), "aria-hidden": true })}
      {!collapsed && <span className="truncate">{route.title}</span>}
      {!collapsed && route.status === "planned" && (
        <span className="ml-auto text-[10px] uppercase tracking-wide text-muted-foreground">Planned</span>
      )}
      {collapsed && <span className="sr-only">{route.title}</span>}
    </Link>
  );
  if (!collapsed) return link;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">
        {route.title}
        {route.status === "planned" ? " (planned)" : ""}
      </TooltipContent>
    </Tooltip>
  );
}

function SidebarNav({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  return (
    <nav aria-label="Workspace" className="flex flex-col gap-5 px-2 pb-6">
      {SECTIONS.filter((s) => s.id !== "public").map((section) => (
        <div key={section.id}>
          {!collapsed ? (
            <h2 className="mb-1 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {section.label}
            </h2>
          ) : (
            <div className="mx-auto mb-1 h-px w-6 bg-sidebar-border" aria-hidden />
          )}
          <ul className="space-y-0.5">
            {ROUTES.filter((r) => r.section === section.id && !r.hidden).map((r) => (
              <li key={r.href}>
                <NavLink route={r} collapsed={collapsed} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function TimerChip() {
  const [ta] = useTaState();
  const running = isTimerRunning(ta?.timer ?? null);
  const now = useNow(running);
  if (!ta?.timer) return null;
  return (
    <Button asChild variant="outline" size="sm" className="font-mono tabular-nums">
      <Link href="/ta/worklog" aria-label={`TA timer ${running ? "running" : "paused"}. Open work hours.`}>
        <Timer className={cn(running ? "text-brand" : "text-warning")} aria-hidden />
        {formatClock(running && now ? timerElapsedMs(ta.timer, new Date(now)) : ta.timer.accumulatedMs)}
        {!running && <span className="font-sans text-xs text-warning">Paused</span>}
      </Link>
    </Button>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const collapsed = useCollapsed();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openPalette } = usePalette();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setCollapsed(localStorage.getItem(COLLAPSE_KEY) !== "1");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-dvh">
      <aside
        data-slot="sidebar"
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-sidebar transition-[width] duration-200 md:flex",
          collapsed ? "w-14" : "w-64",
        )}
      >
        <div className={cn("flex h-14 items-center border-b px-3", collapsed && "justify-center px-0")}>
          <Link href="/" aria-label="SecureAI Lab home" className="rounded-md">
            <Logo compact={collapsed} />
          </Link>
        </div>
        {!collapsed && <div className="border-b px-4 py-3"><p className="text-xs font-semibold text-brand">{COURSE.codes}</p><p className="mt-1 text-xs text-muted-foreground">{COURSE.semester} · Independent prototype</p></div>}
        <div className="flex-1 overflow-y-auto pt-4">
          <SidebarNav collapsed={collapsed} />
        </div>
        <div className="border-t p-2">
          <Button
            variant="ghost"
            size={collapsed ? "icon" : "sm"}
            className={cn(!collapsed && "w-full justify-start")}
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-keyshortcuts="Control+B"
          >
            {collapsed ? <PanelLeftOpen aria-hidden /> : <PanelLeftClose aria-hidden />}
            {!collapsed && "Collapse"}
          </Button>
        </div>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 overflow-y-auto bg-sidebar p-0">
          <SheetHeader className="border-b">
            <SheetTitle>
              <Logo />
            </SheetTitle>
            <SheetDescription className="sr-only">Workspace navigation</SheetDescription>
          </SheetHeader>
          <div className="pt-4">
            <SidebarNav collapsed={false} onNavigate={() => setMobileOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          data-slot="topbar"
          className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-t-2 border-t-[#cc0000] bg-background/90 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/75 sm:px-5"
        >
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
            <Menu aria-hidden />
          </Button>
          <Link href="/" className="md:hidden" aria-label="SecureAI Lab home">
            <Logo compact />
          </Link>
          <Button
            variant="outline"
            className="h-8 w-full min-w-0 max-w-sm shrink justify-start gap-2 text-muted-foreground sm:w-72"
            onClick={openPalette}
            aria-keyshortcuts="Control+K"
          >
            <Search aria-hidden />
            <span className="truncate">Search pages and actions</span>
            <kbd className="ml-auto hidden rounded border bg-muted px-1.5 font-mono text-[10px] sm:inline">Ctrl K</kbd>
          </Button>
          <div className="ml-auto flex items-center gap-2">
            <TimerChip />
            <span className="hidden rounded-full border border-info/40 bg-info/10 px-2 py-0.5 text-xs font-medium text-info lg:inline">
              Prototype · synthetic demo data
            </span>
            <ThemeToggle />
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
