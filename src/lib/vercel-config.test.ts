import { describe, it, expect } from "vitest";
import { patchVercelConfig, IMMUTABLE, ASSETS_SRC } from "../../scripts/patch-vercel-config.mjs";

type Route = Record<string, unknown>;

// Shape of the config Nitro's Vercel preset emitted for this site (trimmed).
const SECURITY = { "x-content-type-options": "nosniff", "x-frame-options": "SAMEORIGIN" };
const nitroOutput = () => ({
  version: 3,
  routes: [
    { headers: { "cache-control": "public, s-maxage=300" }, src: "/" },
    { headers: { "cache-control": "public, max-age=86400" }, src: "/og-home.jpg" },
    { headers: { "cache-control": IMMUTABLE }, src: "/assets/(.*)" },
    { headers: SECURITY, src: "/(.*)" },
    { handle: "filesystem" },
    { src: "/(.*)", dest: "/__server" },
  ] as Route[],
});

describe("patchVercelConfig", () => {
  const out = patchVercelConfig(nitroOutput()).routes;
  const fsIdx = out.findIndex((r) => r.handle === "filesystem");
  const hitIdx = out.findIndex((r) => r.handle === "hit");

  it("removes the immutable header from the pre-filesystem phase", () => {
    const pre = out.slice(0, fsIdx);
    expect(pre.some((r) => JSON.stringify(r).includes("immutable"))).toBe(false);
  });

  it("sets immutable only in the hit phase", () => {
    expect(hitIdx).toBeGreaterThan(fsIdx);
    expect(out[hitIdx + 1]).toEqual({
      src: ASSETS_SRC,
      headers: { "cache-control": IMMUTABLE },
      continue: true,
    });
  });

  it("answers missing assets with an uncached 404 before the server catch-all", () => {
    const missIdx = out.findIndex((r) => r.status === 404);
    const catchAll = out.findIndex((r) => r.dest === "/__server");
    expect(missIdx).toBeGreaterThan(fsIdx);
    expect(missIdx).toBeLessThan(catchAll);
    expect(out[missIdx]).toEqual({
      src: ASSETS_SRC,
      status: 404,
      headers: { "cache-control": "no-store" },
    });
  });

  it("lets header-only routes accumulate so assets get the security headers", () => {
    const pre = out.slice(0, fsIdx);
    expect(pre.every((r) => r.continue === true)).toBe(true);
    expect(pre.find((r) => r.src === "/(.*)")?.headers).toEqual(SECURITY);
  });

  it("is idempotent", () => {
    const once = patchVercelConfig(nitroOutput());
    expect(patchVercelConfig(once)).toEqual(once);
  });

  it("fails loudly when the expected routes are missing", () => {
    expect(() => patchVercelConfig({ routes: [{ handle: "filesystem" }] })).toThrow();
    expect(() =>
      patchVercelConfig({
        routes: [{ src: "/assets/(.*)", headers: {} }, { handle: "filesystem" }],
      }),
    ).toThrow(/catch-all/);
  });
});
