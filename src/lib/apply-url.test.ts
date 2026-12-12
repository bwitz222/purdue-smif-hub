import { describe, it, expect } from "vitest";
import { applicationsOpen, applyCta, APPLICATION_WINDOW } from "./apply-url";

const WIN = { opens: "2027-01-12", closes: "2027-01-30" };

describe("applicationsOpen", () => {
  it("is closed when no window is scheduled", () => {
    expect(applicationsOpen(new Date("2027-01-20T15:00:00Z"), null)).toBe(false);
  });

  it("is open on both boundary days, in Eastern time", () => {
    // 04:59 UTC on Jan 12 is still Jan 11 in New York.
    expect(applicationsOpen(new Date("2027-01-12T04:59:00Z"), WIN)).toBe(false);
    expect(applicationsOpen(new Date("2027-01-12T05:00:00Z"), WIN)).toBe(true);
    expect(applicationsOpen(new Date("2027-01-31T04:59:00Z"), WIN)).toBe(true);
    expect(applicationsOpen(new Date("2027-01-31T05:00:00Z"), WIN)).toBe(false);
  });
});

describe("applyCta", () => {
  it("never links to the form while applications are closed", () => {
    if (APPLICATION_WINDOW) return; // only meaningful while no window is set
    const cta = applyCta("header-apply", { open: "Apply" });
    expect(cta.external).toBe(false);
    expect(cta.href).toBe("/apply");
    expect(cta.href).not.toContain("qualtrics");
  });
});
