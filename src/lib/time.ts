/**
 * Timezone-aware date helpers.
 *
 * All instants are stored as UTC ISO strings. Calendar concepts (day, week)
 * are evaluated in a configurable IANA timezone, America/New_York by default,
 * so that a session logged at 11:30 PM Sunday Eastern is counted in the right
 * week even when the browser or server runs in another zone.
 *
 * Implemented with Intl only (no date library) to keep the client bundle small.
 */

export const DEFAULT_TIMEZONE = "America/New_York";

export interface ZonedParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number;
  minute: number;
  second: number;
  weekday: number; // 1 = Monday ... 7 = Sunday (ISO)
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function partsFormatter(timeZone: string): Intl.DateTimeFormat {
  let f = formatterCache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
    });
    formatterCache.set(timeZone, f);
  }
  return f;
}

const WEEKDAYS: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

/** Calendar fields of an instant as observed in `timeZone`. */
export function zonedParts(instant: Date | string | number, timeZone = DEFAULT_TIMEZONE): ZonedParts {
  const date = instant instanceof Date ? instant : new Date(instant);
  if (Number.isNaN(date.getTime())) throw new RangeError("Invalid date");
  const out: Record<string, string> = {};
  for (const p of partsFormatter(timeZone).formatToParts(date)) out[p.type] = p.value;
  return {
    year: Number(out.year),
    month: Number(out.month),
    day: Number(out.day),
    hour: Number(out.hour) % 24,
    minute: Number(out.minute),
    second: Number(out.second),
    weekday: WEEKDAYS[out.weekday] ?? 1,
  };
}

/** Offset in ms of `timeZone` from UTC at the given instant (positive east of UTC). */
export function timezoneOffsetMs(instant: number, timeZone = DEFAULT_TIMEZONE): number {
  const p = zonedParts(instant, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  const truncated = instant - (((instant % 1000) + 1000) % 1000);
  return asUtc - truncated;
}

/**
 * Converts a wall-clock time in `timeZone` to a UTC instant.
 * Uses two offset passes so it is correct around DST transitions.
 * For a non-existent local time (spring-forward gap) the result moves forward.
 */
export function zonedTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  timeZone = DEFAULT_TIMEZONE,
): Date {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  const offset1 = timezoneOffsetMs(guess, timeZone);
  let result = guess - offset1;
  const offset2 = timezoneOffsetMs(result, timeZone);
  if (offset2 !== offset1) result = guess - offset2;
  return new Date(result);
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** YYYY-MM-DD of the instant in `timeZone`. */
export function localDateKey(instant: Date | string | number, timeZone = DEFAULT_TIMEZONE): string {
  const p = zonedParts(instant, timeZone);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** Adds whole calendar days to a YYYY-MM-DD key (timezone-independent). */
export function addDaysToKey(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/**
 * Week key: the local date (YYYY-MM-DD) of the Monday that starts the week
 * containing the instant, evaluated in `timeZone`.
 */
export function weekKey(instant: Date | string | number, timeZone = DEFAULT_TIMEZONE): string {
  const p = zonedParts(instant, timeZone);
  return addDaysToKey(`${p.year}-${pad(p.month)}-${pad(p.day)}`, -(p.weekday - 1));
}

/** Month key YYYY-MM in `timeZone`. */
export function monthKey(instant: Date | string | number, timeZone = DEFAULT_TIMEZONE): string {
  const p = zonedParts(instant, timeZone);
  return `${p.year}-${pad(p.month)}`;
}

/** UTC bounds [start, end) of the week identified by `key`. */
export function weekBounds(key: string, timeZone = DEFAULT_TIMEZONE): { start: Date; end: Date } {
  const [y, m, d] = key.split("-").map(Number);
  const endKey = addDaysToKey(key, 7);
  const [ey, em, ed] = endKey.split("-").map(Number);
  return { start: zonedTimeToUtc(y, m, d, 0, 0, timeZone), end: zonedTimeToUtc(ey, em, ed, 0, 0, timeZone) };
}

/** Human label such as "Mon, Jan 12 – Sun, Jan 18, 2027" for a week key. */
export function formatWeekRange(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  const start = new Date(Date.UTC(y, m - 1, d));
  const end = new Date(Date.UTC(y, m - 1, d + 6));
  const f = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" });
  const fy = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric" });
  return `${f.format(start)} – ${fy.format(end)}`;
}

/** Formats an instant in `timeZone`, e.g. "Jan 12, 2:05 PM". */
export function formatDateTime(
  instant: Date | string | number,
  timeZone = DEFAULT_TIMEZONE,
  opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" },
): string {
  return new Intl.DateTimeFormat("en-US", { timeZone, ...opts }).format(new Date(instant));
}

/** "2h 05m" style duration from minutes. */
export function formatMinutes(totalMinutes: number): string {
  const sign = totalMinutes < 0 ? "-" : "";
  const abs = Math.round(Math.abs(totalMinutes));
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  if (h === 0) return `${sign}${m}m`;
  return `${sign}${h}h ${pad(m)}m`;
}

/** Hours with one decimal, e.g. 2.5. */
export function minutesToHours(minutes: number): number {
  return Math.round((minutes / 60) * 100) / 100;
}

/** "HH:MM:SS" from milliseconds, for timers. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

/** Value for an <input type="datetime-local"> showing `instant` in `timeZone`. */
export function toLocalInputValue(instant: Date | string | number, timeZone = DEFAULT_TIMEZONE): string {
  const p = zonedParts(instant, timeZone);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

/** Parses an <input type="datetime-local"> value as wall-clock time in `timeZone`. */
export function fromLocalInputValue(value: string, timeZone = DEFAULT_TIMEZONE): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!match) throw new RangeError("Expected YYYY-MM-DDTHH:MM");
  const [, y, mo, d, h, mi] = match.map(Number);
  return zonedTimeToUtc(y, mo, d, h, mi, timeZone);
}
