import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ChevronDown, Search, X } from "lucide-react";
import { MemberCard, type Member } from "@/components/MemberCard";
import { MemberDetailSheet } from "@/components/MemberDetailSheet";
import {
  board,
  memberSlug,
  sectorTeams,
  fixedIncomeMacro,
  portfolioManagers,
  facultyAdvisors,
  memberDirectory,
  studentCount,
  facultyCount,
  totalMemberCount,
} from "@/data/team";
import { socialMeta, canonical, breadcrumbLd, OG_TEAM, jsonLd } from "@/lib/seo";
import { jumpToSection } from "@/lib/jump-to";

// Built from memberDirectory, not by concatenating the groups: seven people
// sit on the executive board AND a sector/FIM/PM team, so a plain concat
// emitted each of them as two Person entries with different jobTitles.
// memberDirectory already dedupes by slug, first appearance winning.
const allMembers = memberDirectory.map((e) => e.member);

type TeamSearch = { sector?: string; q?: string };

export const Route = createFileRoute("/team/")({
  component: Team,
  // `q` pre-fills the roster search, so /team?q=name is a shareable link.
  validateSearch: (search: Record<string, unknown>): TeamSearch => ({
    sector: typeof search.sector === "string" ? search.sector : undefined,
    q: typeof search.q === "string" && search.q.trim() ? search.q : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Meet the Team: Purdue Student Managed Investment Fund" },
      {
        name: "description",
        content:
          "Meet the executive board, sector teams, fixed income & macro team, and portfolio managers of the Purdue Student Managed Investment Fund.",
      },
      ...socialMeta({
        title: "Meet the Team | Purdue SMIF",
        description: `The ${studentCount} students behind Purdue SMIF: executive board, sector analysts, fixed income & macro, and portfolio managers.`,
        url: canonical("/team"),
        image: OG_TEAM,
      }),
    ],
    links: [{ rel: "canonical", href: canonical("/team") }],
    scripts: [
      {
        type: "application/ld+json",
        children: jsonLd({
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: allMembers.map((m, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Person",
              name: m.name,
              url: canonical(`/team/${memberSlug(m.name)}`),
              jobTitle: m.role,
              affiliation: { "@id": "https://www.purduesmif.org/#organization" },
            },
          })),
        }),
      },
      breadcrumbLd("Team", "/team"),
    ],
  }),
});

function SectionHeader({
  kicker,
  title,
  blurb,
  count,
}: {
  kicker: string;
  title: string;
  blurb?: string;
  count?: number;
}) {
  return (
    <div className="mb-12 max-w-3xl">
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-deep">
          {kicker}
        </span>
        {typeof count === "number" && (
          <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-muted-foreground">
            {count} {count === 1 ? "result" : "results"}
          </span>
        )}
      </div>
      <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">{title}</h2>
      {blurb && <p className="mt-4 text-muted-foreground">{blurb}</p>}
    </div>
  );
}

type Group = "all" | "board" | "sectors" | "fim" | "pm" | "faculty";

const matches = (m: Member, q: string) => {
  if (!q) return true;
  const s = q.toLowerCase();
  return (
    m.name.toLowerCase().includes(s) ||
    m.role.toLowerCase().includes(s) ||
    (m.year ?? "").toLowerCase().includes(s) ||
    (m.bio ?? "").toLowerCase().includes(s)
  );
};

// Unified scope options: drives both group + sector state and anchor jumps
// from a single chip row. `anchor` is the DOM id of the section heading.
type ScopeOption = {
  value: string;
  label: string;
  group: Group;
  sector: string;
  anchor: string;
  /**
   * Extra ?sector= values that resolve to this scope. /sectors links to
   * ?sector=<full team name>, and for the two process teams that name is not
   * the chip label ("FI & Macro", "PM + Risk"), so without these the link
   * matched nothing and dumped the visitor on the unfiltered roster.
   */
  aliases?: string[];
};
const sectorSlug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
/** Resolve a ?sector= value to its scope. Accepts the chip label, the option
 *  value, or any declared alias, so every inbound link shape works. */
const findScope = (s: string): ScopeOption | undefined =>
  SCOPE_OPTIONS.find((o) => o.label === s || o.value === s || o.aliases?.includes(s));

const SCOPE_OPTIONS: ScopeOption[] = [
  { value: "all", label: "All", group: "all", sector: "all", anchor: "leadership" },
  { value: "leadership", label: "Leadership", group: "board", sector: "all", anchor: "leadership" },
  ...sectorTeams.map((t) => ({
    value: t.name,
    label: t.name,
    group: "sectors" as Group,
    sector: t.name,
    anchor: `sector-${sectorSlug(t.name)}`,
  })),
  {
    value: "fim",
    label: "FI & Macro",
    group: "fim",
    sector: "all",
    anchor: "fim",
    aliases: ["Fixed Income & Macro"],
  },
  {
    value: "pm",
    label: "PM + Risk",
    group: "pm",
    sector: "all",
    anchor: "pm",
    aliases: ["Portfolio + Risk Management"],
  },
  { value: "faculty", label: "Faculty", group: "faculty", sector: "all", anchor: "faculty" },
];

function Team() {
  const totalMembers = totalMemberCount;
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/team/" });
  const reduce = useReducedMotion();
  const gridRef = useRef<HTMLDivElement | null>(null);

  const [query, setQuery] = useState(search.q ?? "");
  const [group, setGroup] = useState<Group>("all");
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Member | null>(null);
  // The card that opened the preview, so focus can go back to it on close.
  const previewTrigger = useRef<HTMLElement | null>(null);
  const openPreview = (m: Member, trigger: HTMLElement | null) => {
    previewTrigger.current = trigger;
    setSelected(m);
  };
  // Sector teams that are expanded on a phone in the default "All" view (see
  // collapseTeams below). Keyed by team name.
  const [openTeams, setOpenTeams] = useState<Set<string>>(() => new Set());
  const toggleTeam = (name: string) =>
    setOpenTeams((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  // Sync URL ?sector=… → state and scroll to grid on change.
  useEffect(() => {
    const s = search.sector;
    if (!s) return;
    const opt = findScope(s);
    if (!opt) return;
    setGroup(opt.group);
    setSectorFilter(opt.sector);
    // Defer scroll until layout settles after state update.
    const id = requestAnimationFrame(() => {
      // Moves focus as well as the viewport — a keyboard user arriving on a
      // ?sector= URL previously had the page jump under them with focus still
      // at the top of the document. Falls back to the grid when the target
      // section is filtered out of the DOM.
      if (!jumpToSection(opt.anchor, { reduce, updateHash: false })) {
        gridRef.current?.scrollIntoView({
          behavior: reduce ? "auto" : "smooth",
          block: "start",
        });
      }
    });
    return () => cancelAnimationFrame(id);
  }, [search.sector, reduce]);

  const showBoard = group === "all" || group === "board";
  const showSectors = group === "all" || group === "sectors";
  const showFim = group === "all" || group === "fim";
  const showPm = group === "all" || group === "pm";
  const showFaculty = group === "all" || group === "faculty";

  const filteredBoard = useMemo(() => board.filter((m) => matches(m, query)), [query]);
  const filteredSectors = useMemo(() => {
    const teams = sectorTeams
      .filter((t) => sectorFilter === "all" || t.name === sectorFilter)
      .map((t) => ({ ...t, members: t.members.filter((m) => matches(m, query)) }))
      .filter((t) => t.members.length > 0);
    return teams;
  }, [query, sectorFilter]);
  const filteredFim = useMemo(() => fixedIncomeMacro.filter((m) => matches(m, query)), [query]);
  const filteredPm = useMemo(() => portfolioManagers.filter((m) => matches(m, query)), [query]);
  const filteredFaculty = useMemo(() => facultyAdvisors.filter((m) => matches(m, query)), [query]);

  const totalResults =
    (showBoard ? filteredBoard.length : 0) +
    (showSectors ? filteredSectors.reduce((s, t) => s + t.members.length, 0) : 0) +
    (showFim ? filteredFim.length : 0) +
    (showPm ? filteredPm.length : 0) +
    (showFaculty ? filteredFaculty.length : 0);

  const hasFilter = query.length > 0 || group !== "all" || sectorFilter !== "all";

  // Typing a search while scrolled into the roster used to leave the visitor
  // looking at blank space: the shorter result list (or the empty state) sat
  // above the viewport, hidden behind the sticky bars, or below the fold when
  // starting from the top. After each query change, bring the start of the
  // results to just under the filter bar if it is out of view.
  const filterBarRef = useRef<HTMLDivElement | null>(null);
  const noResultsRef = useRef(totalResults === 0);
  noResultsRef.current = totalResults === 0;
  const skipFirstQueryEffect = useRef(true);
  useEffect(() => {
    if (skipFirstQueryEffect.current) {
      skipFirstQueryEffect.current = false;
      return;
    }
    const grid = gridRef.current;
    const bar = filterBarRef.current;
    if (!grid || !bar) return;
    // Where the bar's bottom edge sits once it is stuck under the header. Its
    // live position is no use here: before the page scrolls far enough the bar
    // is not stuck yet, and after the list shrinks it can be scrolled away.
    const stuckBottom = (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight;
    const top = grid.getBoundingClientRect().top;
    const hiddenAbove = top < stuckBottom - 1;
    const emptyBelowFold = noResultsRef.current && top > window.innerHeight - 200;
    if (hiddenAbove || emptyBelowFold) window.scrollBy({ top: top - stuckBottom });
  }, [query]);
  // On a phone the unfiltered roster ran to about 46,700px, most of it the
  // eight sector teams. In that one view each sector team collapses to its
  // header with a show/hide button below the md breakpoint. Any search or chip
  // filter shows every match expanded, and desktop is unchanged. Done with
  // classes rather than a media query in JS, so the server HTML matches.
  const collapseTeams = !hasFilter;

  const currentScopeValue = useMemo(() => {
    if (group === "board") return "leadership";
    if (group === "fim") return "fim";
    if (group === "pm") return "pm";
    if (group === "faculty") return "faculty";
    if (group === "sectors" && sectorFilter !== "all") return sectorFilter;
    return "all";
  }, [group, sectorFilter]);

  const handleScopeChange = (val: string) => {
    const opt = SCOPE_OPTIONS.find((o) => o.value === val);
    if (!opt) return;
    setGroup(opt.group);
    setSectorFilter(opt.sector);
    navigate({
      search: (prev) => (val === "all" ? { q: prev.q } : { q: prev.q, sector: opt.label }),
      replace: true,
    });
    // Anchor-jump filtering: scroll to the matching section after render, and
    // take focus with it. Without the focus move a keyboard user stays on the
    // chip while the page scrolls away beneath them, and a screen reader
    // announces nothing about where they landed.
    //
    // updateHash is off here because this control already writes its state to
    // the URL as ?sector=… — adding a fragment would give the same position
    // two competing representations.
    requestAnimationFrame(() => {
      if (!jumpToSection(opt.anchor, { reduce, updateHash: false })) {
        gridRef.current?.scrollIntoView({
          behavior: reduce ? "auto" : "smooth",
          block: "start",
        });
      }
    });
  };

  return (
    <>
      <section className="border-b border-border bg-secondary/40">
        <div className="container-prose py-24">
          {/* The eyebrow is part of the h1 so the heading carries the search
              terms ("Purdue SMIF team") while the display line stays as is. */}
          <h1 className="max-w-3xl">
            <span className="block font-body text-xs font-semibold uppercase tracking-[0.3em] text-gold-deep">
              Purdue SMIF Team
            </span>{" "}
            <span className="mt-4 block font-display text-5xl font-bold md:text-6xl">
              The people behind the portfolio.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            {studentCount} students and {facultyCount} faculty advisors working together to manage
            real capital for Purdue. Executive board members also serve as sector leads or senior
            analysts across the eight sector teams, the Fixed Income &amp; Macro group, and the
            Portfolio + Risk Management team.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4 max-w-3xl">
            {[
              ["7", "Executive Board"],
              ["8", "Sector Teams"],
              ["1", "Fixed Income & Macro"],
              ["1", "Portfolio + Risk Mgmt."],
            ].map(([n, l]) => (
              <div key={l} className="border-t-2 border-gold pt-3">
                <div className="font-display text-3xl font-bold">{n}</div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">
                  {l}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sticky filter bar — chip row works on mobile and desktop. */}
      <div
        ref={filterBarRef}
        className="sticky top-14 z-30 border-b border-border bg-background/95 backdrop-blur-md"
      >
        <div className="container-prose py-3 md:py-4 flex flex-col gap-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
            <div className="relative flex-1 md:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, role, year…"
                className="w-full border border-border bg-background pl-10 pr-9 py-2 text-sm font-mono placeholder:text-muted-foreground/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:border-ink focus:border-ink transition-colors min-h-11 [&::-webkit-search-cancel-button]:appearance-none"
                aria-label="Search team members"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-ink transition-colors min-h-11 min-w-11"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div
              aria-live="polite"
              className="text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground whitespace-nowrap md:ml-auto md:text-right"
            >
              {hasFilter
                ? `${totalResults} ${totalResults === 1 ? "match" : "matches"}`
                : `${totalMembers} members`}
            </div>
          </div>
          {/* Chip row: horizontal scroll on mobile, wraps on desktop. */}
          {/* role="group" + aria-pressed, not tablist/tab: these chips have no
              tabpanels, no aria-controls and no roving tabindex, so announcing
              them as tabs promised arrow-key navigation that does not exist.
              Same pattern /holdings uses for its sector filter. */}
          <div
            role="group"
            aria-label="Filter team by group"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 snap-x scrollbar-hide md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
          >
            {SCOPE_OPTIONS.map((o) => {
              const active = currentScopeValue === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleScopeChange(o.value)}
                  className={`press shrink-0 snap-start min-h-9 rounded-full border px-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-1 ${
                    active
                      ? "border-ink bg-ink text-background"
                      : "border-border bg-background text-muted-foreground hover:border-ink hover:text-foreground"
                  }`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div ref={gridRef}>
        {totalResults === 0 && (
          // Sits right under the filter bar (it used to start below the fold on
          // a laptop, leaving a blank page with "0 matches" in small type).
          <section className="container-prose py-12">
            <div className="border border-dashed border-border bg-card px-6 py-10 text-center">
              <p className="font-display text-2xl font-bold">No members match</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {query ? (
                  <>
                    Nobody matches &ldquo;{query}&rdquo;
                    {group !== "all" || sectorFilter !== "all" ? " in this group" : ""}. Try a first
                    or last name, a role, or a class year.
                  </>
                ) : (
                  "No members in this group."
                )}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="press inline-flex min-h-11 items-center px-4 text-xs font-semibold uppercase tracking-[0.18em] border border-ink hover:bg-ink hover:text-background"
                  >
                    Clear search
                  </button>
                )}
                {(group !== "all" || sectorFilter !== "all") && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setGroup("all");
                      setSectorFilter("all");
                      navigate({ search: () => ({}), replace: true });
                    }}
                    className="press inline-flex min-h-11 items-center px-4 text-xs font-semibold uppercase tracking-[0.18em] border border-border hover:border-ink"
                  >
                    Show all members
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {showBoard && filteredBoard.length > 0 && (
          <section id="leadership" className="container-prose py-20 scroll-mt-40">
            <SectionHeader
              kicker="Leadership"
              title="Executive Board"
              blurb="Seven students elected each spring to lead the fund's strategy, research, risk, recruiting, education, and operations."
              count={hasFilter ? filteredBoard.length : undefined}
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredBoard.map((m) => (
                <div key={m.name} className="h-full [&>div]:h-full">
                  <MemberCard m={m} onSelect={openPreview} />
                </div>
              ))}
            </div>
          </section>
        )}

        {showSectors && filteredSectors.length > 0 && (
          <section className="border-y border-border bg-secondary/30 py-20">
            <div className="container-prose">
              <SectionHeader
                kicker="Equity Research"
                title="Sector Teams"
                blurb="Eight teams cover the equity universe. Each team is led by a Portfolio Manager with senior analysts and rotating junior analysts."
                count={
                  hasFilter ? filteredSectors.reduce((s, t) => s + t.members.length, 0) : undefined
                }
              />
              <div className="space-y-16">
                {filteredSectors.map((team) => {
                  const gridId = `sector-${sectorSlug(team.name)}-members`;
                  const expanded = !collapseTeams || openTeams.has(team.name);
                  const count = `${team.members.length} ${
                    team.members.length === 1 ? "member" : "members"
                  }`;
                  return (
                    <div
                      key={team.name}
                      id={`sector-${sectorSlug(team.name)}`}
                      className="scroll-mt-40"
                    >
                      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
                        <div>
                          <h3 className="font-display text-2xl font-bold">{team.name}</h3>
                          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                            {team.description}
                          </p>
                        </div>
                        <span
                          className={`text-xs uppercase tracking-[0.18em] text-gold-deep ${
                            collapseTeams ? "hidden md:inline" : ""
                          }`}
                        >
                          {count}
                        </span>
                        {collapseTeams && (
                          <button
                            type="button"
                            aria-expanded={expanded}
                            aria-controls={gridId}
                            onClick={() => toggleTeam(team.name)}
                            className="press inline-flex min-h-11 w-full items-center justify-between gap-2 border border-border bg-background px-4 text-xs font-semibold uppercase tracking-[0.16em] hover:border-ink md:hidden"
                          >
                            {expanded ? `Hide ${count}` : `Show ${count}`}
                            <ChevronDown
                              aria-hidden="true"
                              className={`h-4 w-4 transition-transform duration-200 motion-reduce:transition-none ${
                                expanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        )}
                      </div>
                      <div
                        id={gridId}
                        className={`gap-6 sm:grid-cols-2 lg:grid-cols-3 ${
                          expanded ? "grid" : "hidden md:grid"
                        }`}
                      >
                        {team.members.map((m) => (
                          <div key={m.name} className="h-full [&>div]:h-full">
                            <MemberCard m={m} onSelect={openPreview} />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {showFim && filteredFim.length > 0 && (
          <section id="fim" className="container-prose py-20 scroll-mt-40">
            <SectionHeader
              kicker="Cross-Asset"
              title="Fixed Income & Macro Team"
              blurb="Covers rates, credit, FX, and global macro themes, informing both the fixed income sleeve and the equity portfolio's macro overlay."
              count={hasFilter ? filteredFim.length : undefined}
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredFim.map((m) => (
                <div key={m.name} className="h-full [&>div]:h-full">
                  <MemberCard m={m} onSelect={openPreview} />
                </div>
              ))}
            </div>
          </section>
        )}

        {showPm && filteredPm.length > 0 && (
          <section id="pm" className="border-t border-border bg-secondary/30 py-20 scroll-mt-40">
            <div className="container-prose">
              <SectionHeader
                kicker="Portfolio + Risk Management"
                title="Portfolio + Risk Management"
                blurb="Implement allocation decisions, monitor portfolio risk, manage trading and rebalancing, and own performance attribution."
                count={hasFilter ? filteredPm.length : undefined}
              />
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPm.map((m) => (
                  <div key={m.name} className="h-full [&>div]:h-full">
                    <MemberCard m={m} onSelect={openPreview} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {showFaculty && filteredFaculty.length > 0 && (
          <section id="faculty" className="border-t border-border py-20 scroll-mt-40">
            <div className="container-prose">
              <SectionHeader
                kicker="Faculty"
                title="Faculty Advisors"
                blurb="Daniels School of Business faculty who advise SMIF on curriculum, risk, and investment process."
                count={hasFilter ? filteredFaculty.length : undefined}
              />
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredFaculty.map((m) => (
                  <div key={m.name} className="h-full [&>div]:h-full">
                    <MemberCard m={m} onSelect={openPreview} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>

      <MemberDetailSheet
        member={selected}
        onClose={() => setSelected(null)}
        returnFocusTo={previewTrigger}
      />
    </>
  );
}
