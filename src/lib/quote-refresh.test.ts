import { describe, it, expect } from "vitest";
import {
  MIN_ATTEMPT_GAP_MS,
  missingSymbols,
  needsRefresh,
  shouldAdvanceSession,
} from "./quote-refresh.server";
import { cacheAgeMs, heldSymbols } from "./quotes.functions";
import { holdings } from "@/data/holdings";

const HOUR = 3_600_000;
// Fri 2026-12-11 18:00 UTC: the latest completed session is Thu 2026-12-10.
const NOW = Date.parse("2026-12-11T18:00:00Z");

describe("needsRefresh", () => {
  it("never calls the provider twice within the minimum gap, even for an empty cache", () => {
    expect(
      needsRefresh({ ageMs: Infinity, sessionDate: null, lastAttemptMs: NOW - 60_000, now: NOW }),
    ).toBe(false);
    expect(
      needsRefresh({
        ageMs: Infinity,
        sessionDate: null,
        lastAttemptMs: NOW - MIN_ATTEMPT_GAP_MS - 1,
        now: NOW,
      }),
    ).toBe(true);
  });

  it("refreshes a stale cache once the gap has passed", () => {
    expect(
      needsRefresh({ ageMs: 7 * HOUR, sessionDate: "2026-12-10", lastAttemptMs: 0, now: NOW }),
    ).toBe(true);
  });

  it("leaves a fresh, current cache alone", () => {
    expect(
      needsRefresh({ ageMs: HOUR, sessionDate: "2026-12-10", lastAttemptMs: 0, now: NOW }),
    ).toBe(false);
  });
});

describe("session marker", () => {
  it("advances only when every requested symbol was repriced", () => {
    expect(shouldAdvanceSession(["AAA", "BBB"], [{ symbol: "AAA" }, { symbol: "BBB" }])).toBe(true);
    expect(shouldAdvanceSession(["AAA", "BBB"], [{ symbol: "AAA" }])).toBe(false);
    expect(shouldAdvanceSession([], [])).toBe(false);
    expect(missingSymbols(["AAA", "BBB"], [{ symbol: "AAA" }])).toEqual(["BBB"]);
  });
});

describe("live quotes symbol set", () => {
  it("comes from the server's holdings, deduplicated", () => {
    const symbols = heldSymbols(holdings);
    expect(symbols.length).toBeGreaterThan(0);
    expect(new Set(symbols).size).toBe(symbols.length);
    expect(symbols).toEqual([...new Set(holdings.map((h) => h.symbol))]);
  });

  it("measures age by the oldest held row, Infinity when one is missing", () => {
    const rows = [
      { symbol: "AAA", fetched_at: new Date(NOW - HOUR).toISOString() },
      { symbol: "BBB", fetched_at: new Date(NOW - 3 * HOUR).toISOString() },
      { symbol: "ZZZZ", fetched_at: new Date(NOW - 99 * HOUR).toISOString() },
    ];
    expect(cacheAgeMs(["AAA", "BBB"], rows, NOW)).toBe(3 * HOUR);
    expect(cacheAgeMs(["AAA", "CCC"], rows, NOW)).toBe(Infinity);
  });
});
