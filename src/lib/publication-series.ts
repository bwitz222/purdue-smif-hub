import type { PublicationRow } from "@/lib/publications.functions";

/** Display name for each publication category, shared by /research and the home page. */
export const SERIES_LABEL: Record<PublicationRow["category"], string> = {
  macro: "The Macro Brief",
  pitch: "Pitch Decks",
  equity_research: "Equity Research",
  semester: "Semester Reports",
  annual: "Annual Reports",
};

/**
 * URL slug for a publication's on-site page: the title, then the first 8
 * characters of its id so two issues with the same title never collide and a
 * retitled row keeps resolving (the id part is what is matched).
 */
export function publicationSlug(p: Pick<PublicationRow, "id" | "title">): string {
  const words = p.title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
  const id = p.id.replace(/-/g, "").slice(0, 8).toLowerCase();
  return words ? `${words}-${id}` : id;
}

/** The id prefix a slug ends with, or null if the slug is malformed. */
export function slugIdPrefix(slug: string): string | null {
  const m = slug.toLowerCase().match(/(?:^|-)([0-9a-f]{8})$/);
  return m ? m[1] : null;
}

export function formatBytes(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** "PDF · 12.3 MB" from the file name and size. */
export function formatLabel(pub: Pick<PublicationRow, "file_name" | "file_size">): string {
  const ext = pub.file_name.split(".").pop()?.toUpperCase();
  const size = formatBytes(pub.file_size);
  return [ext, size].filter(Boolean).join(" · ");
}
