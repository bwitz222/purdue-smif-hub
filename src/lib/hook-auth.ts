// Shared gate for the three pg_cron webhooks under /api/public/hooks/.
//
// The caller (pg_cron) sends REFRESH_HOOK_SECRET in the `x-refresh-secret`
// header. The comparison runs over SHA-256 digests of both values with a
// constant-time loop, so response timing says nothing about how much of a guess
// matched (a plain !== returns at the first differing character). Web Crypto is
// used rather than node:crypto so route modules stay importable on any runtime.

const encoder = new TextEncoder();

async function sha256(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

/** Constant-time equality for two equal-length byte arrays. */
export function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/**
 * True only when REFRESH_HOOK_SECRET is configured and the request carries the
 * same value. Fails closed when the secret is unset.
 */
export async function hookSecretMatches(
  request: Request,
  expected: string | undefined = process.env.REFRESH_HOOK_SECRET,
): Promise<boolean> {
  const want = expected?.trim();
  const got = request.headers.get("x-refresh-secret")?.trim();
  if (!want || !got) return false;
  const [a, b] = await Promise.all([sha256(want), sha256(got)]);
  return timingSafeEqualBytes(a, b);
}

export function unauthorized(): Response {
  return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), {
    status: 401,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

/**
 * The hooks only accept POST. Without an explicit handler for other methods, a
 * GET fell through to the page router and returned the HTML app shell with 200.
 */
export function methodNotAllowed(): Response {
  return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
    status: 405,
    headers: { "Content-Type": "application/json", Allow: "POST", "Cache-Control": "no-store" },
  });
}
