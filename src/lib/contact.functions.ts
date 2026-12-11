import { createServerFn } from "@tanstack/react-start";
import {
  CONTACT_ERRORS,
  CONTACT_LIMITS,
  isAllowedContactOrigin,
  validateInquiry,
} from "@/lib/contact-validation";

// The contact form used to insert from the browser with the full supabase-js
// client (about 220 kB of auth, realtime and storage code on /contact for one
// row). It now posts here and the server writes the row with the service client.
// Validation is repeated on the server because the browser check is only for
// field-level messages; this one is the gate.
//
// Abuse controls, cheapest first: JSON only and an allowed Origin (so another
// site cannot submit through a visitor's browser: a cross-site JSON POST needs a
// CORS preflight this endpoint never grants), the honeypot, optional Cloudflare
// Turnstile, then per-email and global hourly throttles counted in the table
// itself (no schema change).
export const submitInquiry = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => {
    const d = (data ?? {}) as Record<string, unknown>;
    const parsed = validateInquiry({
      topic: d.topic,
      name: d.name,
      email: d.email,
      message: d.message,
    });
    if (!parsed.ok) throw new Error("Invalid inquiry");
    // Honeypot: a filled hidden field means a bot. Accept silently, store nothing.
    const honeypot = typeof d.company === "string" && d.company.trim().length > 0;
    const turnstileToken = typeof d.turnstileToken === "string" ? d.turnstileToken : "";
    return { inquiry: parsed.data, honeypot, turnstileToken };
  })
  .handler(async ({ data }) => {
    const { getRequestHeader } = await import("@tanstack/react-start/server");
    const contentType = getRequestHeader("content-type") ?? "";
    if (!contentType.toLowerCase().includes("application/json")) {
      throw new Error("Invalid inquiry");
    }
    if (!isAllowedContactOrigin(getRequestHeader("origin"))) {
      throw new Error("Invalid inquiry");
    }
    if (data.honeypot) return { ok: true as const };

    const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
    if (secret) {
      const ip = getRequestHeader("cf-connecting-ip") ?? getRequestHeader("x-real-ip") ?? "";
      if (!(await verifyTurnstile(secret, data.turnstileToken, ip))) {
        throw new Error(CONTACT_ERRORS.verification);
      }
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const [byEmail, total] = await Promise.all([
      supabaseAdmin
        .from("contact_inquiries")
        .select("id", { count: "exact", head: true })
        .eq("email", data.inquiry.email)
        .gte("created_at", since),
      supabaseAdmin
        .from("contact_inquiries")
        .select("id", { count: "exact", head: true })
        .gte("created_at", since),
    ]);
    if (
      (byEmail.count ?? 0) >= CONTACT_LIMITS.perEmailPerHour ||
      (total.count ?? 0) >= CONTACT_LIMITS.totalPerHour
    ) {
      throw new Error(CONTACT_ERRORS.rateLimited);
    }

    const { error } = await supabaseAdmin.from("contact_inquiries").insert({
      topic: data.inquiry.topic,
      name: data.inquiry.name,
      email: data.inquiry.email,
      message: data.inquiry.message,
      company: null,
    });
    if (error) {
      console.error("[contact] insert failed:", error.message);
      throw new Error("Could not save inquiry");
    }
    return { ok: true as const };
  });

async function verifyTurnstile(secret: string, token: string, ip: string): Promise<boolean> {
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
    });
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch (e) {
    console.error("[contact] turnstile verify failed:", e);
    return false;
  }
}
