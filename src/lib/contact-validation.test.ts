import { describe, it, expect } from "vitest";
import { isAllowedContactOrigin, validateInquiry } from "./contact-validation";

describe("isAllowedContactOrigin", () => {
  it("allows the site, this project's Vercel hosts and localhost", () => {
    for (const o of [
      "https://www.purduesmif.org",
      "https://purduesmif.org",
      "https://purdue-smif-hub.vercel.app",
      "https://purdue-smif-hub-git-claude-x-team.vercel.app",
      "http://localhost:8080",
      "http://127.0.0.1:4173",
    ]) {
      expect(isAllowedContactOrigin(o), o).toBe(true);
    }
  });

  it("lets requests without an Origin through to the other checks", () => {
    expect(isAllowedContactOrigin(null)).toBe(true);
    expect(isAllowedContactOrigin(undefined)).toBe(true);
  });

  it("rejects other origins, lookalikes and plain http on the real domain", () => {
    for (const o of [
      "https://evil.example",
      "https://purduesmif.org.evil.example",
      "https://other-app.vercel.app",
      "http://www.purduesmif.org",
      "null",
      "not a url",
    ]) {
      expect(isAllowedContactOrigin(o), o).toBe(false);
    }
  });
});

describe("validateInquiry", () => {
  it("accepts a complete inquiry and rejects a short message", () => {
    const base = { topic: "Alumni", name: "A", email: "a@b.co" };
    expect(validateInquiry({ ...base, message: "x".repeat(20) }).ok).toBe(true);
    expect(validateInquiry({ ...base, message: "short" }).ok).toBe(false);
  });
});
