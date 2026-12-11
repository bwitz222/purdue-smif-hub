import { describe, it, expect } from "vitest";
import {
  CALENDAR,
  cycleIsOver,
  easternOffset,
  eventEndMs,
  foldIcsLine,
  generateICS,
  parseEventTimes,
  type CalendarEvent,
} from "./recruiting-calendar";

const octets = (s: string) => new TextEncoder().encode(s).length;

describe("foldIcsLine", () => {
  it("leaves a short line alone", () => {
    expect(foldIcsLine("SUMMARY:Callout")).toBe("SUMMARY:Callout");
  });

  it("folds at 75 octets with a leading space on each continuation", () => {
    const line = `DESCRIPTION:${"x".repeat(200)}`;
    const folded = foldIcsLine(line);
    const parts = folded.split("\r\n");
    expect(parts.length).toBeGreaterThan(1);
    for (const part of parts) expect(octets(part)).toBeLessThanOrEqual(75);
    parts.slice(1).forEach((p) => expect(p.startsWith(" ")).toBe(true));
    // Unfolding (drop CRLF + one space) restores the original line exactly.
    expect(folded.replace(/\r\n /g, "")).toBe(line);
  });

  it("never splits a multi-byte character", () => {
    const line = `SUMMARY:${"é–".repeat(60)}`;
    const folded = foldIcsLine(line);
    for (const part of folded.split("\r\n")) expect(octets(part)).toBeLessThanOrEqual(75);
    expect(folded.replace(/\r\n /g, "")).toBe(line);
  });
});

describe("generateICS", () => {
  const ics = generateICS(CALENDAR, new Date("2026-08-01T12:00:00Z"));
  const lines = ics.split("\r\n");

  it("keeps every physical line within 75 octets", () => {
    for (const l of lines) expect(octets(l)).toBeLessThanOrEqual(75);
  });

  it("defines the America/New_York zone its TZIDs reference", () => {
    expect(ics).toContain("BEGIN:VTIMEZONE\r\nTZID:America/New_York");
    expect(ics).toContain("DTSTART;TZID=America/New_York:");
  });

  it("emits one VEVENT per calendar entry", () => {
    expect(lines.filter((l) => l === "BEGIN:VEVENT")).toHaveLength(CALENDAR.length);
  });
});

describe("Eastern time", () => {
  it("uses EDT in summer and EST in winter", () => {
    expect(easternOffset("2026-08-25")).toBe("-04:00");
    expect(easternOffset("2027-01-20")).toBe("-05:00");
  });

  it("parses en dash ranges", () => {
    expect(parseEventTimes("7:30 – 8:30 PM")).toEqual({
      start: { h: 19, m: 30 },
      end: { h: 20, m: 30 },
    });
  });

  it("ends an event at its end time in Eastern", () => {
    const e: CalendarEvent = {
      iso: "2026-08-25",
      date: "Tue, Aug 25",
      name: "Callout",
      time: "7:30 – 8:30 PM",
      location: "Rawls",
    };
    expect(eventEndMs(e)).toBe(Date.parse("2026-08-26T00:30:00Z"));
  });
});

describe("cycleIsOver", () => {
  it("is false before the last event ends and true after", () => {
    const last = CALENDAR[CALENDAR.length - 1];
    expect(cycleIsOver(eventEndMs(last) - 1)).toBe(false);
    expect(cycleIsOver(eventEndMs(last) + 1)).toBe(true);
  });
});
