// Central source of the Qualtrics apply URL and of whether applications are open.
// Every CTA must append UTM parameters via applyUrl(placement) so the team can
// attribute signups by placement in Qualtrics' source data.
//
// While applications are closed, no CTA may send people to the form: an expired
// Qualtrics survey only says "this survey has already expired", which is what
// every Apply button on the site did after the Fall 2026 cycle. Use applyCta()
// rather than applyUrl() for any button; it falls back to an on-site page.

const APPLY_BASE_URL = "https://purdue.ca1.qualtrics.com/jfe/form/SV_1G5FfwJUc1cGJ2m";

/**
 * The current application window, as YYYY-MM-DD dates in Eastern time, inclusive.
 *
 * Each cycle: create the new Qualtrics form, put its URL in APPLY_BASE_URL, and
 * set the window here. Outside the window (or while this is null) every Apply
 * CTA turns into an on-site link, so the site never points at a closed form.
 * Null means no window is scheduled yet.
 */
export const APPLICATION_WINDOW: { opens: string; closes: string } | null = null;

export type ApplyPlacement =
  | "header-apply"
  | "mobile-menu"
  | "home-hero"
  | "home-cta"
  | "home-pillars"
  | "about-cta"
  | "recruiting-hero"
  | "learn-cta"
  | "apply-page-primary"
  | "finance-clubs-guide";

export function applyUrl(placement: ApplyPlacement): string {
  const params = new URLSearchParams({
    utm_source: "smif-site",
    utm_medium: "cta",
    utm_campaign: "apply",
    utm_content: placement,
  });
  return `${APPLY_BASE_URL}?${params.toString()}`;
}

/** Today's date in Eastern time as YYYY-MM-DD, so the window flips at local midnight. */
function easternDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function applicationsOpen(
  now: Date = new Date(),
  window: { opens: string; closes: string } | null = APPLICATION_WINDOW,
): boolean {
  if (!window) return false;
  const today = easternDate(now);
  return today >= window.opens && today <= window.closes;
}

export type ApplyCtaLink = {
  href: string;
  label: string;
  /** True for the Qualtrics form: open in a new tab with rel=noopener. */
  external: boolean;
};

/**
 * What an Apply button should do right now. Open: the tracked form, with the
 * given label. Closed: an on-site page that explains how and when to join
 * (/apply by default), with a label that does not promise an application.
 */
export function applyCta(
  placement: ApplyPlacement,
  labels: { open: string; closed?: string; closedHref?: string },
  now: Date = new Date(),
): ApplyCtaLink {
  if (applicationsOpen(now)) {
    return { href: applyUrl(placement), label: labels.open, external: true };
  }
  return {
    href: labels.closedHref ?? "/apply",
    label: labels.closed ?? "How to Join",
    external: false,
  };
}
