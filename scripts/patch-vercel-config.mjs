#!/usr/bin/env node
// Post-build patch for .vercel/output/config.json (Vercel Build Output API v3).
//
// Why: Nitro emits a pre-filesystem route
//   { "src": "/assets/(.*)", "headers": { "cache-control": "public, max-age=31536000, immutable" } }
// Routes before { "handle": "filesystem" } apply to every request, including ones
// for files that do not exist. So a request for a hashed asset that is missing
// (deploy skew, an old HTML page, a bot) got a 404 marked immutable for a year,
// and Cloudflare cached that 404 in place of the site's only stylesheet.
//
// What this does:
//  1. Removes that pre-filesystem /assets cache route.
//  2. Adds the immutable header in the "hit" phase instead, so it only rides on
//     files that exist. This is what Vercel's own Remix builder does
//     (packages/remix/src/build-legacy.ts: "Cache headers are set here so they
//     only apply to files that exist, preventing 404 responses from being cached
//     with immutable headers").
//  3. Answers a missing /assets file with a bare 404 and cache-control: no-store,
//     before the catch-all sends it to the server function (which would render
//     the whole HTML app for a missing .css).
//  4. Marks every pre-filesystem header-only route "continue": true. Without it,
//     routing stops at the first match, so a static file matched by a cache rule
//     never received the security headers from the "/(.*)" rule.
//
// Idempotent: running it twice leaves the file unchanged. Fails loudly if the
// config does not look the way this script expects, so a Nitro upgrade that
// changes the output cannot silently skip the fix.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const IMMUTABLE = "public, max-age=31536000, immutable";
export const ASSETS_SRC = "^/assets/(.*)$";
const CATCH_ALL_DEST = "/__server";

const isAssetsSrc = (src) => src === "/assets/(.*)" || src === ASSETS_SRC;
const isHeaderOnly = (r) =>
  !r.handle && r.headers && r.dest === undefined && r.status === undefined;

export function patchVercelConfig(input) {
  if (!input || !Array.isArray(input.routes)) {
    throw new Error("config.json has no routes array");
  }
  const routes = input.routes.map((r) => ({ ...r }));

  const fsIdx = routes.findIndex((r) => r.handle === "filesystem");
  if (fsIdx < 0) throw new Error('no { "handle": "filesystem" } route found');

  const alreadyPatched = routes.some((r) => r.handle === "hit");
  const pre = routes.slice(0, fsIdx);
  const rest = routes.slice(fsIdx);

  const preAssetsIdx = pre.findIndex((r) => isAssetsSrc(r.src) && isHeaderOnly(r));
  if (!alreadyPatched && preAssetsIdx < 0) {
    throw new Error(
      "expected a pre-filesystem /assets/(.*) cache-control route; Nitro output changed",
    );
  }

  // 1 + 4: drop the pre-filesystem /assets cache route; header-only routes continue.
  const newPre = pre
    .filter((r) => !(isAssetsSrc(r.src) && isHeaderOnly(r)))
    .map((r) => (isHeaderOnly(r) ? { ...r, continue: true } : r));

  // Split the remainder into the filesystem phase and any later phases.
  const nextHandle = rest.findIndex((r, i) => i > 0 && r.handle);
  const fsPhase = nextHandle < 0 ? rest : rest.slice(0, nextHandle);
  const laterPhases = nextHandle < 0 ? [] : rest.slice(nextHandle);

  // 3: missing assets 404 with no-store, before the catch-all.
  const catchAllIdx = fsPhase.findIndex((r) => r.dest === CATCH_ALL_DEST);
  if (catchAllIdx < 0) throw new Error(`no catch-all route to ${CATCH_ALL_DEST} found`);
  const has404 = fsPhase.some((r) => isAssetsSrc(r.src) && r.status === 404);
  if (!has404) {
    fsPhase.splice(catchAllIdx, 0, {
      src: ASSETS_SRC,
      status: 404,
      headers: { "cache-control": "no-store" },
    });
  }

  // 2: immutable only on filesystem hits.
  const hitIdx = laterPhases.findIndex((r) => r.handle === "hit");
  const hitRoute = { src: ASSETS_SRC, headers: { "cache-control": IMMUTABLE }, continue: true };
  if (hitIdx < 0) {
    laterPhases.push({ handle: "hit" }, hitRoute);
  } else {
    const end = laterPhases.findIndex((r, i) => i > hitIdx && r.handle);
    const phase = laterPhases.slice(hitIdx + 1, end < 0 ? undefined : end);
    if (!phase.some((r) => isAssetsSrc(r.src))) {
      laterPhases.splice(hitIdx + 1, 0, hitRoute);
    }
  }

  return { ...input, routes: [...newPre, ...fsPhase, ...laterPhases] };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const path = process.argv[2] ?? ".vercel/output/config.json";
  let raw;
  try {
    raw = readFileSync(path, "utf8");
  } catch (e) {
    console.error(`[patch-vercel-config] cannot read ${path}: ${e.message}`);
    process.exit(1);
  }
  try {
    const patched = patchVercelConfig(JSON.parse(raw));
    writeFileSync(path, JSON.stringify(patched, null, 2) + "\n");
    console.log(`[patch-vercel-config] patched ${path}`);
  } catch (e) {
    console.error(`[patch-vercel-config] ${e.message}`);
    process.exit(1);
  }
}
