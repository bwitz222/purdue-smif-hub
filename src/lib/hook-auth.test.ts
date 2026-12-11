import { describe, it, expect } from "vitest";
import { hookSecretMatches, methodNotAllowed, timingSafeEqualBytes } from "./hook-auth";

const req = (secret?: string) =>
  new Request("https://example.test/api/public/hooks/refresh-quotes", {
    method: "POST",
    headers: secret === undefined ? {} : { "x-refresh-secret": secret },
  });

describe("hookSecretMatches", () => {
  it("accepts the exact secret, ignoring surrounding whitespace", async () => {
    expect(await hookSecretMatches(req("s3cret"), "s3cret")).toBe(true);
    expect(await hookSecretMatches(req(" s3cret "), "s3cret\n")).toBe(true);
  });

  it("rejects a wrong, empty or missing header", async () => {
    expect(await hookSecretMatches(req("s3cre"), "s3cret")).toBe(false);
    expect(await hookSecretMatches(req(""), "s3cret")).toBe(false);
    expect(await hookSecretMatches(req(), "s3cret")).toBe(false);
  });

  it("fails closed when the secret is not configured", async () => {
    expect(await hookSecretMatches(req("anything"), undefined)).toBe(false);
    expect(await hookSecretMatches(req(""), "")).toBe(false);
  });
});

describe("timingSafeEqualBytes", () => {
  it("compares bytes, including length", () => {
    expect(timingSafeEqualBytes(new Uint8Array([1, 2]), new Uint8Array([1, 2]))).toBe(true);
    expect(timingSafeEqualBytes(new Uint8Array([1, 2]), new Uint8Array([1, 3]))).toBe(false);
    expect(timingSafeEqualBytes(new Uint8Array([1]), new Uint8Array([1, 2]))).toBe(false);
  });
});

describe("methodNotAllowed", () => {
  it("is a 405 that advertises POST", () => {
    const res = methodNotAllowed();
    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toBe("POST");
  });
});
