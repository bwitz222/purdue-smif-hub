import { createServerFn } from "@tanstack/react-start";

type Quote = { symbol: string; price: number; changePct: number };

export type QuotePayload = {
  quotes: Record<string, Quote>;
  /** When the cache was last written (epoch ms), not the session it holds. */
  cachedAt: number;
  /** The trading session the prices belong to (YYYY-MM-DD), once recorded. */
  sessionDate: string | null;
};

// When the cache is stale or behind the latest completed session, the visitor's
// own request refreshes it, but we cap the wait so a slow provider never blocks
// the response. If the timeout wins, the refresh still finishes in the
// background and the next request is fresh. The refresh logic itself lives in
// quote-refresh.server.ts, shared with the nightly cron hook.
const REFRESH_TIMEOUT_MS = 6000;

type Row = { symbol: string; price: number; change_pct: number; fetched_at: string };

function toPayload(rows: Row[], sessionDate: string | null): QuotePayload {
  const quotes: Record<string, Quote> = {};
  let newest = 0;
  for (const r of rows) {
    quotes[r.symbol] = {
      symbol: r.symbol,
      price: Number(r.price),
      changePct: Number(r.change_pct),
    };
    const ts = new Date(r.fetched_at).getTime();
    if (ts > newest) newest = ts;
  }
  return {
    quotes,
    cachedAt: newest > 0 ? newest : Date.now(),
    sessionDate,
  };
}

/** The symbols the fund holds; the only ones this endpoint ever reads or refreshes. */
export function heldSymbols(holdings: readonly { symbol: string }[]): string[] {
  return [...new Set(holdings.map((h) => h.symbol))];
}

/**
 * Age of the cache for the held set: the age of its OLDEST row, and Infinity if
 * any held symbol has no row at all (a newly bought position needs a refresh).
 */
export function cacheAgeMs(
  symbols: readonly string[],
  rows: readonly { symbol: string; fetched_at: string }[],
  now: number,
): number {
  if (symbols.length === 0) return 0;
  const bySymbol = new Map(rows.map((r) => [r.symbol, new Date(r.fetched_at).getTime()]));
  let oldest = Infinity;
  for (const s of symbols) {
    const t = bySymbol.get(s);
    if (t === undefined || !isFinite(t)) return Infinity;
    oldest = Math.min(oldest, t);
  }
  return now - oldest;
}

// Read-only snapshot of quote_cache for SSR loaders. Never touches the
// provider (no self-heal, no timeout risk on the SSR path); the client-side
// getLiveQuotes query takes over after hydration and owns refreshing.
export const getCachedQuotes = createServerFn({ method: "GET" }).handler(
  async (): Promise<QuotePayload> => {
    // Degrade, never throw. This runs in the /holdings route loader, so a
    // rejection here 500s the entire page even though the page ships a static
    // baseline (shares and cost basis from src/data/holdings.ts) that renders
    // fine without live prices. A stale or missing service-role key has taken
    // this path in production before; the right outcome is the baseline table.
    const { QUOTE_SESSION_KEY, readMeta, sessionDateFromMeta } =
      await import("@/lib/quote-refresh.server");
    let rows: Row[] = [];
    let sessionDate: string | null = null;
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { holdings } = await import("@/data/holdings");
      // Held positions only: quote_cache can still hold rows for sold positions.
      const res = await supabaseAdmin
        .from("quote_cache")
        .select("symbol, price, change_pct, fetched_at")
        .in("symbol", heldSymbols(holdings));
      if (res.error) throw res.error;
      rows = res.data ?? [];
      const meta = await readMeta(supabaseAdmin, [QUOTE_SESSION_KEY]);
      sessionDate = sessionDateFromMeta(meta[QUOTE_SESSION_KEY]);
    } catch (err) {
      console.error("[quotes] cached-quote read failed, serving baseline:", err);
    }
    return toPayload(rows, sessionDate);
  },
);

// Public POST: anyone can call it, and it runs with the service-role client. So
// it must not let the caller choose what to fetch or write. It used to take a
// ticker list from the browser: an uncached ticker made the cache look
// infinitely old and forced a Polygon call on every request (draining the free
// tier and blocking the scheduled refresh), and a real ticker the fund does not
// hold moved the "prices as of" date without repricing any holding. The symbol
// list now comes from the server's own holdings. The input is still accepted, so
// pages cached before this change keep working, but it is ignored.
export const getLiveQuotes = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => {
    void data;
    return {};
  })
  .handler(async (): Promise<QuotePayload> => {
    const { holdings } = await import("@/data/holdings");
    const symbols = heldSymbols(holdings);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const {
      COOLDOWN_KEY,
      QUOTE_ATTEMPT_KEY,
      QUOTE_SESSION_KEY,
      needsRefresh,
      readMeta,
      refreshQuoteCache,
      sessionDateFromMeta,
      writeMeta,
    } = await import("@/lib/quote-refresh.server");

    // Read the persistent cache. We always have this to serve immediately, and
    // re-read it after a successful refresh so the same request returns fresh data.
    const readCache = async () => {
      const [{ data: rows }, meta] = await Promise.all([
        supabaseAdmin
          .from("quote_cache")
          .select("symbol, price, change_pct, fetched_at")
          .in("symbol", symbols),
        readMeta(supabaseAdmin, [COOLDOWN_KEY, QUOTE_SESSION_KEY, QUOTE_ATTEMPT_KEY]),
      ]);
      return { rows: (rows ?? []) as Row[], meta };
    };

    let { rows, meta } = await readCache();
    const now = Date.now();
    const ageMs = cacheAgeMs(symbols, rows, now);
    // Trim defensively: pasted secrets sometimes carry stray whitespace, which
    // makes the constructed URL throw "Malformed input to a URL function".
    const apiKey = process.env.POLYGON_API_KEY?.trim();

    const due = needsRefresh({
      ageMs,
      sessionDate: sessionDateFromMeta(meta[QUOTE_SESSION_KEY]),
      lastAttemptMs: meta[QUOTE_ATTEMPT_KEY],
      now,
    });
    if (apiKey && due && now >= meta[COOLDOWN_KEY]) {
      // Self-heal: pg_cron is the primary refresh path, but nothing depends on it
      // firing. Either the cache is old, or it is behind the latest completed
      // session (the provider may have released a newer close since the last
      // run), so this visit refreshes it. Awaited so the visitor gets fresh
      // prices, capped by REFRESH_TIMEOUT_MS; on timeout the refresh still
      // completes in the background.
      await writeMeta(supabaseAdmin, QUOTE_ATTEMPT_KEY, now).catch(() => {});
      const refresh = refreshQuoteCache(supabaseAdmin, symbols, apiKey).catch((e) => {
        console.error("[quotes] refresh failed:", e);
        return null;
      });
      const finished = await Promise.race([
        refresh.then(() => true),
        new Promise<boolean>((resolve) => setTimeout(() => resolve(false), REFRESH_TIMEOUT_MS)),
      ]);
      if (finished) ({ rows, meta } = await readCache());
    }

    return toPayload(rows, sessionDateFromMeta(meta[QUOTE_SESSION_KEY]));
  });
