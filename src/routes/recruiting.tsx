import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Calendar, CalendarPlus, MapPin, Clock, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { jumpToSection } from "@/lib/jump-to";
import {
  socialMeta,
  canonical,
  breadcrumbLd,
  OG_RECRUITING,
  isEmittableEvent,
  jsonLd,
} from "@/lib/seo";
import { Reveal, RevealGroup, RevealItem } from "@/components/Reveal";
import { OnThisPage, type PageSection } from "@/components/OnThisPage";
import { BEHAVIORAL_CARDS, DAY_OF, TECHNICAL_CARDS, type PrepCardData } from "@/data/prep-guide";
import { applyCta } from "@/lib/apply-url";
import {
  CALENDAR,
  CALENDAR_CYCLE,
  NEXT_CYCLE,
  cycleIsOver,
  easternDateTime,
  eventDescription,
  eventEndMs,
  eventStartMs,
  generateICS,
  icsFileName,
  nextUpcomingEvent,
  parseEventTimes,
  toGoogleCalendarLink,
} from "@/lib/recruiting-calendar";

/**
 * Anchors for the in-page nav.
 *
 * This page is the longest on the site, and the prep guide is most of it, so
 * the nav reaches down to the h3 subsections inside it rather than stopping at
 * the two h2s, which would leave a two-item list pointing at a 600-line page.
 */
const SECTIONS: readonly PageSection[] = [
  { id: "calendar", label: "Calendar" },
  { id: "prep", label: "Prep guide" },
  { id: "behavioral", label: "Behavioral" },
  { id: "technical", label: "Technical" },
  { id: "day-of", label: "Day-of" },
  { id: "reading", label: "Reading" },
];

// The countdown is driven by CALENDAR: it counts down to the next event. Once
// every event has passed it shows a closed notice instead of a stale date. A
// plain-text fallback renders for no-JS and SSR.
function useCountdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now === null) return null;
  const next = nextUpcomingEvent(now);
  if (!next) return { expired: true as const };
  const diff = Math.max(0, eventStartMs(next) - now);
  return {
    expired: false as const,
    event: next,
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  };
}

function CountdownUnit({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="flex flex-1 sm:flex-none flex-col items-center border border-gold/30 bg-ink/40 px-4 py-3 min-w-[72px] hover-raise">
      <span className="font-display text-3xl font-bold text-gold tabular-nums md:text-4xl">
        {value}
      </span>
      <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-on-dark-secondary">
        {label}
      </span>
    </div>
  );
}

// SSR/no-JS fallback label: uses CALENDAR and the render-time clock to name a
// real upcoming event, so the resting HTML matches the live ticker after
// hydration. Falls back to a closed-cycle label.
function staticNextEventLabel(): { name: string; date: string; time: string; expired: boolean } {
  const next = nextUpcomingEvent(Date.now());
  if (next) return { name: next.name, date: next.date, time: next.time, expired: false };
  return { name: "", date: "", time: "", expired: true };
}

function Countdown() {
  const c = useCountdown();
  const pad = (n: number) => n.toString().padStart(2, "0");
  const fallback = staticNextEventLabel();

  // The whole cycle has passed. role="status" so assistive tech announces it.
  // Cycle-neutral on purpose: naming the finished cycle here read as if it
  // were the current one.
  if (c?.expired || (c === null && fallback.expired)) {
    return (
      <div
        role="status"
        className="mt-10 border border-gold/30 bg-ink/60 p-6 text-background md:p-8"
      >
        <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
          Applications Closed
        </div>
        <p className="mt-2 text-sm text-on-dark-secondary">
          Applications are closed. The next window is announced here and on Instagram.
        </p>
      </div>
    );
  }

  const headline = c?.event?.name ?? fallback.name;
  const sub = c?.event
    ? `${c.event.date} · ${c.event.time} ET`
    : `${fallback.date} · ${fallback.time} ET`;
  const srLabel = c
    ? `${c.days} days, ${c.hours} hours, ${c.minutes} minutes until ${headline}.`
    : `Next event: ${headline} on ${sub}.`;

  return (
    <div className="mt-10 border border-gold/30 bg-ink/60 p-6 text-background md:p-8">
      <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
        Next: {headline}
      </div>
      <p className="mt-1 text-sm text-on-dark-secondary">{sub}</p>
      {/* Accessible plain-text countdown, hidden visually. Always present
          so screen readers + no-JS users get a complete sentence. */}
      <span className="sr-only" aria-live="polite">
        {srLabel}
      </span>
      <div className="mt-5 flex flex-wrap gap-3" aria-hidden="true">
        <CountdownUnit value={c ? c.days : "--"} label="Days" />
        <CountdownUnit value={c ? pad(c.hours) : "--"} label="Hours" />
        <CountdownUnit value={c ? pad(c.minutes) : "--"} label="Minutes" />
        <CountdownUnit value={c ? pad(c.seconds) : "--"} label="Seconds" />
      </div>
    </div>
  );
}

function downloadICS() {
  if (typeof window === "undefined") return;
  const blob = new Blob([generateICS()], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = icsFileName();
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Events published as structured data: a confirmed time and venue (a "TBD"
 * start or location is invalid for event rich results), and not yet ended. A
 * past event marked EventScheduled is a stale claim search engines discount,
 * so finished events stay in the visible calendar only.
 */
function structuredEvents(nowMs: number) {
  return CALENDAR.filter((e) => isEmittableEvent(e, { endMs: eventEndMs(e), nowMs }));
}

export const Route = createFileRoute("/recruiting")({
  component: Recruiting,
  head: () => {
    const upcoming = structuredEvents(Date.now());
    return {
      meta: [
        { title: "Recruiting Calendar & Interview Prep | Purdue SMIF" },
        {
          name: "description",
          content:
            "How to join Purdue's student investment club: the recruiting calendar of callouts, coffee chats, and interviews, plus a full interview prep guide.",
        },
        ...socialMeta({
          title: "Recruiting Calendar & Interview Prep | Purdue SMIF",
          description:
            "Callouts, coffee chats, interviews, and a behavioral and technical interview prep guide for joining Purdue SMIF.",
          url: canonical("/recruiting"),
          image: OG_RECRUITING,
        }),
      ],
      links: [{ rel: "canonical", href: canonical("/recruiting") }],
      scripts: [
        ...(upcoming.length > 0
          ? [
              {
                type: "application/ld+json",
                children: jsonLd(
                  upcoming.map((e) => {
                    const times = parseEventTimes(e.time);
                    return {
                      "@context": "https://schema.org",
                      "@type": "Event",
                      name: `Purdue SMIF: ${e.name}`,
                      description: eventDescription(e),
                      // Date-only when the slot is still TBD: schema.org accepts a
                      // bare date, and it is the honest statement of what is known.
                      startDate: times ? easternDateTime(e.iso, times.start) : e.iso,
                      endDate: times ? easternDateTime(e.iso, times.end) : e.iso,
                      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
                      eventStatus: "https://schema.org/EventScheduled",
                      location: {
                        "@type": "Place",
                        name: e.location,
                        address: {
                          "@type": "PostalAddress",
                          addressLocality: "West Lafayette",
                          addressRegion: "IN",
                          addressCountry: "US",
                        },
                      },
                      organizer: { "@id": "https://www.purduesmif.org/#organization" },
                      url: "https://www.purduesmif.org/recruiting",
                    };
                  }),
                ),
              },
            ]
          : []),
        breadcrumbLd("Recruiting", "/recruiting"),
      ],
    };
  },
});

function GuideSummary({
  id,
  round,
  title,
  intro,
  cards,
  link,
}: {
  id: string;
  round: string;
  title: string;
  intro: string;
  cards: readonly PrepCardData[];
  link: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="h-px w-10 bg-gold" />
        <span className="font-mono text-xs text-gold-deep">{round}</span>
      </div>
      <h3 id={id} className="section-anchor mt-3 font-display text-2xl font-bold md:text-3xl">
        {title}
      </h3>
      <p className="mt-3 text-muted-foreground">{intro}</p>
      <ul className="mt-5 space-y-2 text-sm text-muted-foreground list-disc pl-5 marker:text-gold-deep">
        {cards.map((c) => (
          <li key={c.title}>{c.title}</li>
        ))}
      </ul>
      <p className="mt-5">{link}</p>
    </div>
  );
}

function Recruiting() {
  // SSR-safe "now" — null on server, set on client mount
  const [nowMs, setNowMs] = useState<number | null>(null);
  useEffect(() => {
    setNowMs(Date.now());
  }, []);
  const reduce = useReducedMotion();
  // Closed: no button may point at the expired application form. The calendar
  // and the how-to-join page are the useful next step instead.
  const cta = applyCta("recruiting-hero", { open: "Apply Now", closed: "How to Join" });
  // Before hydration nowMs is null; the server's clock decides the same way.
  const over = cycleIsOver(nowMs ?? Date.now());

  return (
    <>
      <section className="border-b border-border bg-ink text-background">
        <div className="container-prose py-24">
          {/* The eyebrow sits inside the h1 so the heading names the page's
              subject for search, while the display line stays the headline. */}
          <h1 className="max-w-3xl">
            <span className="animate-fade-in block font-body text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              Purdue SMIF recruiting
            </span>
            <span className="animate-fade-up mt-4 block font-display text-5xl font-bold md:text-6xl">
              Join the Fund.
            </span>
          </h1>
          <p className="animate-fade-up delay-100 mt-6 max-w-2xl text-lg text-background/70">
            Our recruiting calendar, plus a complete guide to preparing for both behavioral and
            technical interviews with SMIF.
          </p>
          <div className="animate-fade-up delay-200 mt-8 flex flex-wrap gap-3">
            {cta.external ? (
              <a
                href={cta.href}
                target="_blank"
                rel="noopener noreferrer"
                className="press group inline-flex items-center gap-2 bg-gold px-6 py-3 text-sm font-semibold text-ink hover:bg-gold-mid"
              >
                {cta.label} <ArrowRight className="h-4 w-4 arrow-slide" />
                <span className="sr-only">(opens application form in new tab)</span>
              </a>
            ) : (
              <Link
                to="/apply"
                className="press group inline-flex items-center gap-2 bg-gold px-6 py-3 text-sm font-semibold text-ink hover:bg-gold-mid"
              >
                {cta.label} <ArrowRight className="h-4 w-4 arrow-slide" />
              </Link>
            )}
            <a
              href="#prep"
              onClick={(e) => {
                if (jumpToSection("prep", { reduce })) e.preventDefault();
              }}
              className="press inline-flex items-center gap-2 border border-background/30 px-6 py-3 text-sm font-semibold text-background hover:border-gold hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              Jump to Prep Guide
            </a>
          </div>
          <Countdown />
        </div>
      </section>

      {/* Calendar */}
      <OnThisPage sections={SECTIONS} />

      <section
        id="calendar"
        aria-labelledby="calendar-h"
        className="container-prose py-20 section-anchor"
      >
        <Reveal className="flex items-end justify-between gap-6 border-b border-border pb-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-deep">
              {over ? `${CALENDAR_CYCLE} (past)` : CALENDAR_CYCLE}
            </span>
            <h2 id="calendar-h" className="mt-3 font-display text-3xl font-bold md:text-4xl">
              Recruiting Calendar
            </h2>
          </div>
          <span className="hidden md:inline font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            All times Eastern
          </span>
        </Reveal>

        {over ? (
          <div className="mt-6 border border-border bg-secondary/40 p-5 md:p-6">
            <p className="font-display text-lg font-bold text-ink">
              {NEXT_CYCLE} dates are coming.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              The next calendar of callouts, coffee chats, and interviews is posted here once it is
              set. The {CALENDAR_CYCLE} schedule below is kept for reference.
            </p>
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            Select any event to open it prefilled in Google Calendar, or download the full schedule
            below.
          </p>
        )}

        <div className="mt-6">
          <button
            type="button"
            onClick={downloadICS}
            className="press group inline-flex items-center gap-2 border border-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-ink hover:text-background cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 icon-pop" />
            Download {over ? `the ${CALENDAR_CYCLE} schedule` : "all events"} (.ics)
            <span className="sr-only">, {CALENDAR.length} events as a calendar file</span>
          </button>
        </div>

        <RevealGroup className="mt-8 divide-y divide-border border-b border-border">
          {CALENDAR.map((e) => {
            const isPast = nowMs !== null && eventEndMs(e) < nowMs;
            return (
              <RevealItem key={e.iso + e.name}>
                <a
                  href={toGoogleCalendarLink(e)}
                  target="_blank"
                  rel="noopener noreferrer"
                  // Past rows are marked with the "Past" tag and a gray date,
                  // not with opacity: any opacity on the row pulls the gold
                  // date below 4.5:1 (it measured 2.95:1 at 70%), and muted
                  // text below that again.
                  className="group row-rail block w-full text-left transition hover:bg-secondary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 px-2 -mx-2 cursor-pointer"
                >
                  {/* Mobile: single ≥44px stacked tap block with right-aligned add-to-cal affordance. */}
                  <div className="md:hidden flex items-start gap-3 py-4 min-h-[64px]">
                    <div className="flex-1 min-w-0">
                      <div
                        className={`flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] ${isPast ? "text-muted-foreground" : "text-gold-deep"}`}
                      >
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{e.date}</span>
                        {isPast && (
                          <span className="ml-1 inline-block px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-muted text-muted-foreground border border-border">
                            Past
                          </span>
                        )}
                      </div>
                      <div className="mt-1 font-display text-base font-bold leading-tight">
                        {e.name}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {e.time}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {e.location}
                        </span>
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center border border-border text-gold-deep group-hover:border-gold-deep group-active:bg-secondary/60"
                    >
                      <CalendarPlus className="h-4 w-4 icon-pop" />
                    </span>
                  </div>

                  {/* Desktop: existing 12-col grid. */}
                  <div className="hidden md:grid grid-cols-12 gap-4 py-5">
                    <div className="col-span-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                      <Calendar className="h-3.5 w-3.5 text-gold-deep" />
                      {e.date}
                    </div>
                    <div className="col-span-5 font-display text-lg font-bold">
                      <span className="inline-flex items-center gap-2">
                        {e.name}
                        <CalendarPlus
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-muted-foreground/60 transition-colors duration-200 group-hover:text-gold-deep"
                        />
                      </span>
                      {isPast && (
                        <span className="ml-2 inline-block px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-muted text-muted-foreground border border-border">
                          Past
                        </span>
                      )}
                    </div>
                    <div className="col-span-2 flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {e.time}
                    </div>
                    <div className="col-span-3 flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" />
                      {e.location}
                    </div>
                  </div>
                  {/* The row's visible text is its accessible name (WCAG 2.5.3,
                      label in name); an aria-label replacing it failed axe on
                      every row. The action is appended for screen readers. */}
                  <span className="sr-only">, add to Google Calendar (opens in new tab)</span>
                </a>
              </RevealItem>
            );
          })}
        </RevealGroup>

        <p className="mt-6 text-sm text-muted-foreground">
          Locations and times subject to change. Email{" "}
          <a
            href="mailto:smif26@purdue.edu"
            className="link-underline text-gold-deep font-medium hover:text-gold"
          >
            smif26@purdue.edu
          </a>{" "}
          to be added to our mailing list for updates.
        </p>
        <p className="mt-4 text-sm text-muted-foreground">
          New here? Read{" "}
          <Link to="/apply" className="link-underline text-gold-deep font-medium hover:text-ink">
            how to join Purdue SMIF
          </Link>
          , compare{" "}
          <Link
            to="/finance-clubs-at-purdue"
            className="link-underline text-gold-deep font-medium hover:text-ink"
          >
            finance clubs at Purdue
          </Link>
          , or see how{" "}
          <Link
            to="/stock-pitches"
            className="link-underline text-gold-deep font-medium hover:text-ink"
          >
            SMIF stock pitches work
          </Link>
          .
        </p>
      </section>

      {/* Prep Guide */}
      <section
        id="prep"
        aria-labelledby="prep-h"
        className="border-t border-border bg-secondary/40 section-anchor"
      >
        <div className="container-prose py-20">
          <Reveal>
            <h2 id="prep-h" className="font-display text-3xl font-bold md:text-4xl">
              Tips &amp; Tricks to Prep
            </h2>
          </Reveal>
          <Reveal delay={0.06}>
            <p className="mt-4 max-w-3xl text-muted-foreground">
              We recruit for curiosity, work ethic, and intellectual honesty, not pedigree. A
              finance background helps, but we've taken students from every major. The process is
              an application, a coffee chat with current members, and an interview round that
              covers both behavioral and technical questions. Use the guide below to walk in
              confident and prepared.
            </p>
          </Reveal>

          {/* The behavioral and technical guides each have their own page now. The
              ids stay on these summaries so older #behavioral and #technical links,
              and the in-page nav, still land here. */}
          <div className="mt-14 grid gap-12 md:grid-cols-2">
            <GuideSummary
              id="behavioral"
              round="Interview: behavioral questions"
              title="Behavioral Interview"
              intro="We want to understand who you are, why you're interested in markets, and how you work with others. Be specific, be honest, and have stories ready."
              cards={BEHAVIORAL_CARDS}
              link={
                <Link
                  to="/recruiting/behavioral-interview-prep"
                  className="link-underline font-bold text-gold-deep hover:text-ink"
                >
                  Read the full behavioral interview guide
                </Link>
              }
            />
            <GuideSummary
              id="technical"
              round="Interview: technical questions"
              title="Technical Interview"
              intro="You don't need to be an investment banking analyst already. We test fundamentals, market awareness, and your ability to defend an investment thesis."
              cards={TECHNICAL_CARDS}
              link={
                <Link
                  to="/recruiting/technical-interview-prep"
                  className="link-underline font-bold text-gold-deep hover:text-ink"
                >
                  Read the full technical interview guide
                </Link>
              }
            />
          </div>

          {/* Day-of */}
          <Reveal className="mt-14 border border-gold/30 bg-background p-6 md:p-8 hover-lift-sm">
            <h3 id="day-of" className="section-anchor font-display text-xl font-bold">
              Day-Of Checklist
            </h3>
            <ul className="mt-4 grid gap-2 text-sm text-muted-foreground md:grid-cols-2 list-disc pl-5 marker:text-gold-deep">
              {DAY_OF.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Reveal>

          {/* Reading list */}
          <Reveal className="mt-10 border border-border bg-background p-6 md:p-8 hover-lift-sm">
            <h3 id="reading" className="section-anchor font-display text-xl font-bold">
              Recommended Reading
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground list-disc pl-5 marker:text-gold-deep">
              <li>
                <span className="font-medium text-foreground">The Intelligent Investor</span>,
                Benjamin Graham: foundational value investing.
              </li>
              <li>
                <span className="font-medium text-foreground">One Up On Wall Street</span>, Peter
                Lynch: intuitive intro to stock picking.
              </li>
              <li>
                <span className="font-medium text-foreground">Investment Banking</span>, Rosenbaum
                &amp; Pearl: valuation reference.
              </li>
              <li>
                <span className="font-medium text-foreground">Damodaran Online</span>: free
                valuation resources from NYU Stern.
              </li>
              <li>
                <span className="font-medium text-foreground">Money Stuff</span>: Matt Levine's
                daily Bloomberg newsletter.
              </li>
            </ul>
          </Reveal>

          <p className="mt-10 text-sm text-muted-foreground">
            Questions? Reach out at{" "}
            <a
              href="mailto:smif26@purdue.edu"
              className="link-underline text-gold-deep font-medium hover:text-gold"
            >
              smif26@purdue.edu
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
