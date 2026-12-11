import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { publicationSlug, slugIdPrefix } from "@/lib/publication-series";

type PublicationCategory = "macro" | "pitch" | "equity_research" | "semester" | "annual";

export interface PublicationRow {
  id: string;
  category: PublicationCategory;
  title: string;
  description: string | null;
  file_path: string;
  file_name: string;
  file_size: number | null;
  mime_type: string | null;
  created_at: string;
  /** Credited analysts, in byline order. Null when the fund is the author. */
  authors: string[] | null;
  /** Issue number within a numbered series (e.g. The Macro Brief #002). */
  issue_number: number | null;
  /** Pitch decks: the pitched security, its sector, and the side ("Long" / "Short"). */
  ticker: string | null;
  sector: string | null;
  position: string | null;
  /** Public URL of the file in the publications storage bucket. */
  url: string;
  /** Path segment of the publication's page on this site, /research/<slug>. */
  slug: string;
}

/**
 * Every publication, newest first, or null when the table could not be read.
 * Null and an empty list mean different things to a caller: "the database is
 * unreachable" versus "nothing is published yet".
 */
async function readPublications(): Promise<PublicationRow[] | null> {
  try {
    const { data, error } = await supabase
      .from("publications")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    const rows = (data ?? []) as Omit<PublicationRow, "url" | "slug">[];
    return rows.map((p) => ({
      ...p,
      url: supabase.storage.from("publications").getPublicUrl(p.file_path).data.publicUrl,
      slug: publicationSlug(p),
    }));
  } catch (err) {
    console.error("[publications] fetch failed:", err);
    return null;
  }
}

export const getPublications = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicationRow[]> => {
    // Degrade, never throw. This runs in the /research route loader, so a
    // rejection here 500s the whole page, including the header, nav, and
    // Substack link that don't depend on this data at all. An empty list
    // renders the page's own empty states, which is a far better outcome for a
    // reader (and for a crawler) than an error page when the database is
    // briefly unreachable or a key has rotated.
    return (await readPublications()) ?? [];
  },
);

export type PublicationLookup =
  | { status: "found"; pub: PublicationRow }
  | { status: "missing" }
  | { status: "unavailable" };

/**
 * One publication by its /research/<slug> path. Matched on the id prefix the
 * slug ends with, so a retitled publication keeps its old links working. Never
 * throws: the detail route turns "missing" into a 404 and "unavailable" into a
 * short message that links to the PDF library.
 */
export const getPublicationBySlug = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => {
    const slug = typeof data?.slug === "string" ? data.slug.slice(0, 200) : "";
    return { slug };
  })
  .handler(async ({ data }): Promise<PublicationLookup> => {
    const prefix = slugIdPrefix(data.slug);
    if (!prefix) return { status: "missing" };
    const rows = await readPublications();
    if (rows === null) return { status: "unavailable" };
    const pub = rows.find((p) => p.id.replace(/-/g, "").toLowerCase().startsWith(prefix));
    return pub ? { status: "found", pub } : { status: "missing" };
  });

/**
 * Slugs for the sitemap. An empty list when the table is unreachable, so the
 * sitemap still renders with every other URL.
 */
export async function publicationSitemapEntries(): Promise<
  { slug: string; lastmod: string }[]
> {
  const rows = await readPublications();
  return (rows ?? []).map((p) => ({ slug: p.slug, lastmod: p.created_at.slice(0, 10) }));
}
