import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink, BookOpen, Users, TrendingUp } from "lucide-react";
import { socialMeta, canonical, breadcrumbLd, OG_APPLY, jsonLd } from "@/lib/seo";
import { Reveal, RevealGroup, RevealItem } from "@/components/Reveal";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

import { applicationsOpen, applyCta } from "@/lib/apply-url";

export const Route = createFileRoute("/apply")({
  component: Apply,
  head: () => ({
    meta: [
      { title: "Apply to Join: Purdue Student Managed Investment Fund" },
      {
        name: "description",
        content:
          "How to join Purdue's student investment club: when applications open, what we look for, the timeline, and how SMIF differs from other finance clubs at Purdue.",
      },
      ...socialMeta({
        title: "Apply to Join Purdue SMIF",
        description:
          "When applications open, what we look for, the timeline, and FAQ for joining the Purdue Student Managed Investment Fund.",
        url: canonical("/apply"),
        image: OG_APPLY,
      }),
    ],
    links: [{ rel: "canonical", href: canonical("/apply") }],
    scripts: [
      {
        type: "application/ld+json",
        children: jsonLd({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
      breadcrumbLd("Apply", "/apply"),
    ],
  }),
});

const LOOKING_FOR = [
  {
    Icon: BookOpen,
    title: "Intellectual curiosity",
    body: "We want students who read 10-Ks for fun and can defend a thesis under pressure. Major doesn't matter: engineering, finance, ag econ, CS, liberal arts.",
  },
  {
    Icon: Users,
    title: "Collaborative rigor",
    body: "Pitches are defended live before the committee. The best analysts come prepared, listen well, and update their views when the evidence demands it.",
  },
  {
    Icon: TrendingUp,
    title: "Long-term commitment",
    body: "We invest in analysts who plan to stick around. Promotion paths to sector lead, portfolio manager, and co-president are real.",
  },
];

const TIMELINE = [
  { n: "01", title: "Submit application", body: "Qualtrics form, ~10 minutes." },
  { n: "02", title: "Coffee chat", body: "Informal conversation with current members." },
  // One interview round covering both behavioral and technical questions, the
  // same process /recruiting and the two interview prep guides describe.
  { n: "03", title: "Interview", body: "Behavioral and technical questions, plus a markets question." },
  { n: "04", title: "Decision", body: "Offers extended within two weeks of interview close." },
];

const FAQ = [
  {
    q: "Is SMIF a finance club or an investment club?",
    a: "Both, in the sense students usually mean: SMIF is a student organization at the Daniels School of Business that recruits by application each semester. The difference from most finance clubs at Purdue is that the portfolio holds real university capital rather than a simulated book, so every position is researched, debated, and voted on before it is entered.",
  },
  {
    q: "How is SMIF different from other finance clubs at Purdue?",
    a: "Real money and a formal process. Analysts join a sector team, publish written research, and defend pitches before a committee vote. Current holdings and performance against the S&P 500 are published on this site. Members progress from analyst to senior analyst to portfolio manager and the executive board.",
  },
  {
    q: "Can I be in SMIF and other clubs at the same time?",
    a: "Yes, and most analysts are. Plan on about six hours a week for SMIF between the full fund meeting, your sector team meeting, and independent research, then budget your other commitments around that.",
  },
  {
    q: "Do I need finance experience to apply?",
    a: "No. We train every analyst from scratch on financial statement analysis, valuation, and pitch construction. About a third of our analysts come from non-business majors.",
  },
  {
    q: "What's the time commitment?",
    a: "Plan on ~6 hours per week: one full fund meeting, one sector team meeting, plus independent research. Sector leads and PMs invest more.",
  },
  {
    q: "Is SMIF only for finance majors?",
    a: "No. We actively recruit from engineering, CS, agriculture, science, and liberal arts. Diversity of thought makes the portfolio better.",
  },
  {
    q: "How competitive is the application?",
    a: "We typically receive 100-150 applications per recruiting cycle and accept 15-25 analysts. Pre-recruiting events matter; attendance signals fit.",
  },
  {
    q: "Can freshmen apply?",
    a: "Yes. Freshmen, sophomores, and juniors are all welcome. Seniors should reach out directly if interested.",
  },
  {
    q: "What happens after I'm accepted?",
    a: "Analyst onboarding includes a one-week bootcamp on accounting, valuation, and the pitch template. You're paired with a senior mentor and join a sector team in week two.",
  },
];

function Apply() {
  // While closed, the primary button leads to the recruiting calendar, never to
  // the expired form ("this survey has already expired").
  const open = applicationsOpen();
  const cta = applyCta("apply-page-primary", {
    open: "Open Application Portal",
    closed: "See the recruiting calendar",
    closedHref: "/recruiting",
  });
  return (
    <>
      {/* Hero */}
      <section className="bg-ink text-background">
        <div className="container-prose py-28 max-w-3xl">
          <Reveal>
            <span className="rule-gold mb-6" />
            <h1
              className="font-display text-5xl font-bold md:text-6xl"
              style={{ lineHeight: "1.02" }}
            >
              How to join Purdue SMIF
            </h1>
            <p className="mt-4 text-xl text-gold">We can't wait to meet you.</p>
            {/* Status-neutral on purpose: "Applications are open" was hardcoded
                here while /recruiting (which derives open/closed from the
                event calendar) said the cycle had closed. The calendar owns
                the dates; this page links to it. */}
            {!open && (
              <p
                role="status"
                className="mt-6 inline-block border border-gold/40 px-4 py-2 text-sm font-semibold uppercase tracking-[0.18em] text-gold"
              >
                Applications are closed
              </p>
            )}
            <p className="mt-6 max-w-2xl text-lg text-on-dark-secondary">
              Applications go through the official portal during each recruiting window; the{" "}
              <Link to="/recruiting" className="link-underline text-background hover:text-gold">
                recruiting calendar
              </Link>{" "}
              has the current dates. Below: what we look for, how the process works, and answers to
              the questions we hear most often.
            </p>
          </Reveal>
        </div>
      </section>

      {/* What we look for */}
      <section className="bg-background border-t border-border py-28">
        <div className="container-prose">
          <Reveal className="max-w-2xl mb-14">
            <span className="rule-gold mb-5 block" />
            <span className="text-xs font-semibold uppercase tracking-[0.32em] text-gold-deep block mb-4">
              What we look for
            </span>
            <h2
              className="font-display font-bold text-ink"
              style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
            >
              The bar is high.{" "}
              <br />
              The path is open.
            </h2>
          </Reveal>
          <RevealGroup className="grid md:grid-cols-3 border-t border-border" stagger={0.1}>
            {LOOKING_FOR.map(({ Icon, title, body }) => (
              <RevealItem
                key={title}
                className="border-b md:border-b-0 md:border-r border-border last:border-r-0 p-8 lg:p-10"
              >
                <Icon className="h-6 w-6 text-gold-deep mb-6" />
                <h3 className="font-display text-2xl font-semibold text-ink mb-3">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{body}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-secondary/40 border-t border-border py-28">
        <div className="container-prose">
          <Reveal className="max-w-2xl mb-14">
            <h2
              className="font-display font-bold text-ink"
              style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
            >
              Four steps,{" "}
              <br />
              about three weeks.
            </h2>
          </Reveal>
          <RevealGroup
            className="grid md:grid-cols-4 gap-px bg-border border border-border"
            stagger={0.08}
          >
            {TIMELINE.map((step) => (
              <RevealItem key={step.n} className="bg-background p-8 lg:p-10">
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-gold-deep mb-4">
                  Step {step.n}
                </div>
                <h3 className="font-display text-xl font-semibold text-ink mb-3">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.body}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-background border-t border-border py-28">
        <div className="container-prose max-w-3xl">
          <Reveal className="mb-12">
            <span className="rule-gold mb-5 block" />
            <h2
              className="font-display font-bold text-ink"
              style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
            >
              Questions, answered.
            </h2>
          </Reveal>
          <Reveal>
            <Accordion type="single" collapsible className="border-t border-border">
              {FAQ.map((item, i) => (
                <AccordionItem key={i} value={`item-${i}`} className="border-border">
                  <AccordionTrigger className="font-display text-lg font-semibold text-ink py-5 hover:no-underline">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed text-base">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      {/* What happens after you apply: restates the timeline and the onboarding
          FAQ above, with links to the guides for the two interview rounds. */}
      <section className="bg-background border-t border-border section-y" aria-labelledby="after-h">
        <div className="container-prose max-w-3xl">
          <h2 id="after-h" className="font-display text-3xl font-bold text-ink md:text-4xl">
            What happens after you apply
          </h2>
          <p className="mt-5">
            The application is a Qualtrics form that takes about 10 minutes. Next comes an informal
            coffee chat with current members, then the interview round: a markets question,
            behavioral questions, and fit. Prepare with the{" "}
            <Link
              to="/recruiting/behavioral-interview-prep"
              className="link-underline font-medium text-gold-deep hover:text-ink"
            >
              behavioral interview guide
            </Link>{" "}
            and the{" "}
            <Link
              to="/recruiting/technical-interview-prep"
              className="link-underline font-medium text-gold-deep hover:text-ink"
            >
              technical interview guide
            </Link>
            . Offers are extended within two weeks of interview close.
          </p>
          <p className="mt-5">
            Once you are accepted, analyst onboarding includes a one-week bootcamp on accounting,
            valuation, and the pitch template. You are paired with a senior mentor and join a sector
            team in week two. Wondering where SMIF fits among Purdue's student organizations?
            Compare{" "}
            <Link
              to="/finance-clubs-at-purdue"
              className="link-underline font-medium text-gold-deep hover:text-ink"
            >
              finance clubs at Purdue
            </Link>
            , or read how{" "}
            <Link
              to="/student-managed-investment-funds"
              className="link-underline font-medium text-gold-deep hover:text-ink"
            >
              student managed investment funds work
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-ink text-background py-32">
        <Reveal className="container-prose max-w-3xl text-center">
          <span className="rule-gold block mb-6 mx-auto" />
          <h2
            className="font-display font-bold text-background"
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.5rem)" }}
          >
            Ready when you are.
          </h2>
          <p className="mt-6 text-on-dark-secondary max-w-xl mx-auto">
            {open
              ? "Submit the official application, or head to recruiting for the full event calendar and interview prep guide."
              : "Applications are closed. The next window is announced on the recruiting page and on Instagram, along with the event calendar and interview prep guide."}
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            {cta.external ? (
              <>
                <a
                  href={cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press inline-flex items-center justify-center gap-2.5 bg-gold px-9 py-4 text-sm font-semibold text-ink hover:bg-gold-mid"
                >
                  {cta.label}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">(opens application form in new tab)</span>
                </a>
                <Link
                  to="/recruiting"
                  className="press inline-flex items-center justify-center gap-2 border border-background/30 px-9 py-4 text-sm font-semibold text-background hover:border-gold hover:text-gold"
                >
                  Recruiting calendar & prep guide
                </Link>
              </>
            ) : (
              <Link
                to="/recruiting"
                className="press inline-flex items-center justify-center gap-2.5 bg-gold px-9 py-4 text-sm font-semibold text-ink hover:bg-gold-mid"
              >
                {cta.label}
              </Link>
            )}
          </div>
        </Reveal>
      </section>

      {/* Quiet footer line */}
      <section className="bg-ink border-t border-white/10">
        <div className="container-prose py-8 text-center">
          <p className="text-sm text-on-dark-muted">
            Questions? Email{" "}
            <a
              href="mailto:smif26@purdue.edu"
              className="text-gold underline underline-offset-4 hover:text-gold-mid"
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
