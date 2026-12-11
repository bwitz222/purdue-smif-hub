import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Linkedin, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { socialMeta, canonical, breadcrumbLd, OG_CONTACT, jsonLd } from "@/lib/seo";
import { submitInquiry } from "@/lib/contact.functions";
import {
  CONTACT_ERRORS,
  TOPICS,
  validateInquiry,
  type InquiryErrors,
} from "@/lib/contact-validation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Reveal, RevealGroup, RevealItem } from "@/components/Reveal";

export const Route = createFileRoute("/contact")({
  component: Contact,
  head: () => ({
    meta: [
      { title: "Contact Purdue SMIF: Student Managed Investment Fund" },
      {
        name: "description",
        content:
          "Get in touch with the Purdue Student Managed Investment Fund: prospective members, alumni, sponsors, and recruiters. We reply within two business days.",
      },
      ...socialMeta({
        title: "Contact Purdue SMIF",
        description:
          "Get in touch with the Purdue Student Managed Investment Fund: prospective members, alumni, sponsors, and recruiters. We reply within two business days.",
        url: canonical("/contact"),
        image: OG_CONTACT,
      }),
    ],
    links: [{ rel: "canonical", href: canonical("/contact") }],
    scripts: [
      {
        type: "application/ld+json",
        children: jsonLd({
          "@context": "https://schema.org",
          "@type": "ContactPage",
          "@id": `${canonical("/contact")}#contactpage`,
          url: canonical("/contact"),
          name: "Contact Purdue SMIF",
          // Ties the page to the Organization declared in the root graph so the
          // reply channel and address are attributed to the fund, not orphaned.
          mainEntity: {
            "@id": "https://www.purduesmif.org/#organization",
            contactPoint: {
              "@type": "ContactPoint",
              contactType: "General inquiries",
              email: "smif26@purdue.edu",
              areaServed: "US",
              availableLanguage: "English",
            },
          },
        }),
      },
      breadcrumbLd("Contact", "/contact"),
    ],
  }),
});

type Notice = { kind: "success" | "error"; text: string } | null;

// Optional Cloudflare Turnstile. With no site key configured, nothing renders and
// the server skips verification; the honeypot and rate limits still apply.
const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim();
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => string;
  reset: (id?: string) => void;
  remove: (id: string) => void;
};

/** Renders the Turnstile widget, loading its script only on this page. */
function useTurnstile(siteKey: string | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [token, setToken] = useState("");

  useEffect(() => {
    if (!siteKey || !ref.current) return;
    const el = ref.current;
    let cancelled = false;
    const mount = () => {
      const ts = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
      if (cancelled || !ts || widgetId.current) return;
      widgetId.current = ts.render(el, {
        sitekey: siteKey,
        callback: setToken,
        "expired-callback": () => setToken(""),
        "error-callback": () => setToken(""),
      });
    };
    let script = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SRC}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = TURNSTILE_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    if ((window as unknown as { turnstile?: TurnstileApi }).turnstile) mount();
    else script.addEventListener("load", mount, { once: true });
    return () => {
      cancelled = true;
      const ts = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
      if (ts && widgetId.current) ts.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey]);

  const reset = () => {
    setToken("");
    const ts = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
    if (ts && widgetId.current) ts.reset(widgetId.current);
  };

  return { ref, token, reset };
}

/** Server messages the visitor can act on are shown as-is; anything else is generic. */
function noticeFor(err: unknown): string {
  const msg = err instanceof Error ? err.message : "";
  const known = Object.values(CONTACT_ERRORS) as string[];
  return known.includes(msg) ? msg : "Couldn't send your message. Please try again.";
}

function Contact() {
  const [topic, setTopic] = useState<string>("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [notice, setNotice] = useState<Notice>(null);
  const send = useServerFn(submitInquiry);
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const turnstile = useTurnstile(TURNSTILE_SITE_KEY);
  // Bumped on each failed submit so the focus effect runs even if the same
  // fields are still invalid.
  const [failedSubmits, setFailedSubmits] = useState(0);

  // After a failed submit, move focus to the first invalid field so keyboard and
  // screen-reader users land on the problem instead of staying on the button.
  useEffect(() => {
    if (failedSubmits === 0) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [failedSubmits]);

  const resetForm = () => {
    setTopic("");
    setName("");
    setEmail("");
    setMessage("");
    setCompany("");
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setNotice(null);
    const parsed = validateInquiry({ topic, name, email, message });
    if (!parsed.ok) {
      setErrors(parsed.errors);
      setFailedSubmits((n) => n + 1);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      // The honeypot value rides along; the server drops the message if it is set.
      await send({ data: { ...parsed.data, company, turnstileToken: turnstile.token } });
      setNotice({ kind: "success", text: "Thanks! We'll reply within 2 business days." });
      resetForm();
      turnstile.reset();
    } catch (err) {
      console.error("[contact] send error:", err);
      setNotice({ kind: "error", text: noticeFor(err) });
      turnstile.reset();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="border-b border-border bg-secondary/40">
        <div className="container-prose py-24">
          <Reveal>
            <span className="rule-gold mb-6" />
            <h1 className="font-display text-5xl font-bold md:text-6xl max-w-3xl">
              Contact Purdue SMIF
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
              Get in touch. Prospective members, alumni, sponsors, and recruiters: we'd love to hear
              from you.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="container-prose py-24">
        <Reveal>
          <h2 className="font-display text-3xl font-bold">Reach the Fund</h2>
        </Reveal>
        <RevealGroup className="mt-10 grid gap-10 md:grid-cols-3">
          <RevealItem className="flex gap-5">
            <Mail className="h-6 w-6 text-gold-deep flex-shrink-0 mt-1 icon-pop" />
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Email</div>
              <a
                href="mailto:smif26@purdue.edu"
                className="link-underline mt-1 inline-block font-display text-lg font-semibold hover:text-gold-deep"
              >
                smif26@purdue.edu
              </a>
            </div>
          </RevealItem>
          <RevealItem className="flex gap-5">
            <MapPin className="h-6 w-6 text-gold-deep flex-shrink-0 mt-1 icon-pop" />
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Address
              </div>
              <div className="mt-1 font-display text-lg font-semibold">
                Daniels School of Business
              </div>
              <div className="text-muted-foreground">
                403 Mitch Daniels Blvd
                <br />
                West Lafayette, IN 47907
              </div>
            </div>
          </RevealItem>
          <RevealItem className="flex gap-5">
            <Linkedin className="h-6 w-6 text-gold-deep flex-shrink-0 mt-1 icon-pop" />
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                LinkedIn
              </div>
              <a
                href="https://www.linkedin.com/company/purdue-smif/"
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline mt-1 inline-block font-display text-lg font-semibold hover:text-gold-deep"
              >
                Purdue SMIF
              </a>
            </div>
          </RevealItem>
        </RevealGroup>
      </section>

      {/* Send a note */}
      <section className="border-t border-border bg-secondary/30 py-24">
        <div className="container-prose grid gap-12 lg:grid-cols-5">
          <Reveal className="lg:col-span-2">
            <span className="rule-gold mb-5 block" />
            <h2 className="font-display text-4xl font-bold text-ink leading-tight">
              Tell us why
              <br />
              you're writing.
            </h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">
              The fastest path to a thoughtful reply. We read every message and respond within two
              business days.
            </p>
          </Reveal>

          <Reveal className="lg:col-span-3" delay={0.1}>
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              className="bg-background border border-border p-8 lg:p-10 space-y-6"
            >
              <div>
                <Label htmlFor="topic" className="text-xs uppercase tracking-[0.16em] text-ink">
                  Topic
                </Label>
                <Select value={topic} onValueChange={setTopic}>
                  <SelectTrigger
                    id="topic"
                    aria-invalid={!!errors.topic}
                    aria-describedby={errors.topic ? "topic-error" : undefined}
                    className="mt-2 rounded-none border-input"
                  >
                    <SelectValue placeholder="Choose a topic" />
                  </SelectTrigger>
                  <SelectContent>
                    {TOPICS.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.topic && (
                  <p id="topic-error" role="alert" className="mt-1.5 text-xs text-destructive">
                    {errors.topic}
                  </p>
                )}
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <Label htmlFor="name" className="text-xs uppercase tracking-[0.16em] text-ink">
                    Name
                  </Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={120}
                    autoComplete="name"
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    className="mt-2 rounded-none"
                  />
                  {errors.name && (
                    <p id="name-error" role="alert" className="mt-1.5 text-xs text-destructive">
                      {errors.name}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="email" className="text-xs uppercase tracking-[0.16em] text-ink">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    maxLength={255}
                    autoComplete="email"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    className="mt-2 rounded-none"
                  />
                  {errors.email && (
                    <p id="email-error" role="alert" className="mt-1.5 text-xs text-destructive">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="message" className="text-xs uppercase tracking-[0.16em] text-ink">
                  Message
                </Label>
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  minLength={20}
                  maxLength={4000}
                  rows={6}
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? "message-error" : undefined}
                  className="mt-2 rounded-none"
                />
                <div className="mt-1.5 flex justify-between text-xs">
                  <span id="message-error" role="alert" className="text-destructive">
                    {errors.message ?? ""}
                  </span>
                  <span className="text-muted-foreground font-mono">{message.length}/4000</span>
                </div>
              </div>

              {/* Honeypot — hidden from real users */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="company">Company</label>
                <input
                  id="company"
                  name="company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>

              {TURNSTILE_SITE_KEY && <div ref={turnstile.ref} className="min-h-[65px]" />}

              {notice && (
                <p
                  role="status"
                  className={`border-l-4 pl-3 text-sm ${notice.kind === "success" ? "border-gold text-ink" : "border-ink font-bold text-ink"}`}
                >
                  {notice.text}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
                className="press group inline-flex items-center gap-2.5 bg-ink px-7 py-3.5 text-sm font-semibold text-background hover:bg-ink/85 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? "Sending…" : "Send message"}
                <Send className="h-4 w-4 arrow-slide" />
              </button>
            </form>
          </Reveal>
        </div>
      </section>
    </>
  );
}
