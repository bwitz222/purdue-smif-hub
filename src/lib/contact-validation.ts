// One validator for the contact form, used by the browser (to show field errors
// before sending) and by the server function (the check that actually counts).
// It replaces a zod schema: zod was the only reason 52 kB of schema library sat
// in the entry chunk shipped to every page.
export const TOPICS = [
  "Prospective member",
  "Alumni",
  "Sponsor / Recruiter",
  "Press",
  "Other",
] as const;

export type InquiryField = "topic" | "name" | "email" | "message";

export type Inquiry = {
  topic: (typeof TOPICS)[number];
  name: string;
  email: string;
  message: string;
};

export type InquiryErrors = Partial<Record<InquiryField, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateInquiry(
  input: Record<InquiryField, unknown>,
): { ok: true; data: Inquiry } | { ok: false; errors: InquiryErrors } {
  const errors: InquiryErrors = {};
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const topic = str(input.topic);
  const name = str(input.name);
  const email = str(input.email);
  const message = str(input.message);

  if (!(TOPICS as readonly string[]).includes(topic)) errors.topic = "Please choose a topic";
  if (name.length < 1) errors.name = "Name is required";
  else if (name.length > 120) errors.name = "Name must be under 120 characters";
  if (email.length > 255 || !EMAIL.test(email)) errors.email = "Enter a valid email";
  if (message.length < 20) errors.message = "Message must be at least 20 characters";
  else if (message.length > 4000) errors.message = "Message must be under 4000 characters";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { topic: topic as Inquiry["topic"], name, email, message } };
}

/**
 * Messages the server sends back for rejections the visitor can act on. Shared so
 * the form can show them verbatim; anything else shows the generic retry notice.
 */
export const CONTACT_ERRORS = {
  rateLimited:
    "You've sent several messages in the last hour. Please try again later, or email smif26@purdue.edu.",
  verification: "We couldn't verify the form. Please reload the page and try again.",
} as const;

/** Throttles on contact_inquiries, counted over the last hour. */
export const CONTACT_LIMITS = { perEmailPerHour: 3, totalPerHour: 30 } as const;

/**
 * Origins allowed to submit the form. A request with no Origin header (a
 * non-browser client) is let through to the other checks; a browser POST always
 * carries one, so this stops other sites submitting through a visitor's browser.
 */
export function isAllowedContactOrigin(origin: string | null | undefined): boolean {
  if (!origin) return true;
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  const host = url.hostname;
  if (url.protocol === "https:") {
    if (host === "www.purduesmif.org" || host === "purduesmif.org") return true;
    // This project's Vercel production and preview hosts only.
    if (host.endsWith(".vercel.app") && host.startsWith("purdue-smif-hub")) return true;
    return false;
  }
  return url.protocol === "http:" && (host === "localhost" || host === "127.0.0.1");
}
