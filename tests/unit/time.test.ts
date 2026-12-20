import { describe, expect, it } from "vitest";
import {
  addDaysToKey,
  formatClock,
  formatMinutes,
  fromLocalInputValue,
  localDateKey,
  toLocalInputValue,
  weekBounds,
  weekKey,
  zonedTimeToUtc,
} from "@/lib/time";

describe("timezone helpers (America/New_York)", () => {
  it("converts wall-clock time to UTC in winter (EST, UTC-5)", () => {
    expect(zonedTimeToUtc(2027, 1, 12, 9, 0).toISOString()).toBe("2027-01-12T14:00:00.000Z");
  });

  it("converts wall-clock time to UTC in summer (EDT, UTC-4)", () => {
    expect(zonedTimeToUtc(2027, 7, 1, 9, 0).toISOString()).toBe("2027-07-01T13:00:00.000Z");
  });

  it("handles the spring-forward DST day (2027-03-14)", () => {
    // 1:30 AM EST exists; 3:30 AM EDT exists.
    expect(zonedTimeToUtc(2027, 3, 14, 1, 30).toISOString()).toBe("2027-03-14T06:30:00.000Z");
    expect(zonedTimeToUtc(2027, 3, 14, 3, 30).toISOString()).toBe("2027-03-14T07:30:00.000Z");
  });

  it("assigns a late Sunday-night Eastern session to the week that started on Monday", () => {
    // Sunday 2027-01-17 23:30 EST = Monday 04:30 UTC.
    const instant = "2027-01-18T04:30:00.000Z";
    expect(localDateKey(instant)).toBe("2027-01-17");
    expect(weekKey(instant)).toBe("2027-01-11");
  });

  it("week bounds span exactly Monday 00:00 to next Monday 00:00 Eastern", () => {
    const { start, end } = weekBounds("2027-01-11");
    expect(start.toISOString()).toBe("2027-01-11T05:00:00.000Z");
    expect(end.toISOString()).toBe("2027-01-18T05:00:00.000Z");
  });

  it("week containing the DST change is 167 hours long", () => {
    const { start, end } = weekBounds("2027-03-08");
    expect((end.getTime() - start.getTime()) / 3600000).toBe(167);
  });

  it("respects other timezones when configured", () => {
    expect(weekKey("2027-01-18T04:30:00.000Z", "UTC")).toBe("2027-01-18");
  });

  it("adds days across month and year boundaries", () => {
    expect(addDaysToKey("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDaysToKey("2027-03-01", -1)).toBe("2027-02-28");
  });

  it("round-trips datetime-local input values", () => {
    const d = fromLocalInputValue("2027-02-03T14:45");
    expect(d.toISOString()).toBe("2027-02-03T19:45:00.000Z");
    expect(toLocalInputValue(d)).toBe("2027-02-03T14:45");
  });

  it("formats durations", () => {
    expect(formatMinutes(125)).toBe("2h 05m");
    expect(formatMinutes(45)).toBe("45m");
    expect(formatClock(3_725_000)).toBe("01:02:05");
  });
});
