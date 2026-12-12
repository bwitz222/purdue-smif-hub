// The recruiting calendar and everything derived from it: the countdown, the
// .ics download, the Google Calendar links and the Event structured data. Kept
// out of the route file so the date and calendar-file logic can be unit tested.

export type CalendarEvent = {
  date: string; // display date
  iso: string; // YYYY-MM-DD, Eastern
  name: string;
  time: string; // "7:30 – 8:30 PM", or "TBD"
  location: string;
};

/** The cycle the CALENDAR below belongs to. */
export const CALENDAR_CYCLE = "Fall 2026";
/** The cycle whose dates are announced next, shown once every event above has passed. */
export const NEXT_CYCLE = "Spring 2027";

export const CALENDAR: CalendarEvent[] = [
  {
    iso: "2026-08-22",
    date: "Sat, Aug 22",
    name: "B-Involved Fair",
    time: "12:00 – 3:00 PM",
    location: "Memorial Mall (TBD)",
  },
  {
    iso: "2026-08-25",
    date: "Tue, Aug 25",
    name: "SMIF Callout 1",
    time: "7:30 – 8:30 PM",
    location: "Rawls 1086",
  },
  {
    iso: "2026-08-26",
    date: "Wed, Aug 26",
    name: "SMIF Coffee Chats 1",
    time: "7:15 – 8:00 PM",
    location: "Rawls 1011",
  },
  {
    iso: "2026-08-27",
    date: "Thu, Aug 27",
    name: "Daniels Club Expo",
    time: "12:00 – 4:00 PM",
    location: "Rawls Atrium",
  },
  {
    iso: "2026-08-27",
    date: "Thu, Aug 27",
    name: "SMIF Callout 2",
    time: "7:30 – 8:30 PM",
    location: "Rawls 1086",
  },
  {
    iso: "2026-08-31",
    date: "Mon, Aug 31",
    name: "SMIF Finance Club Consortium",
    time: "12:00 – 2:30 PM",
    location: "Rawls Atrium",
  },
  {
    iso: "2026-08-31",
    date: "Mon, Aug 31",
    name: "SMIF Coffee Chats 2",
    time: "7:00 – 8:00 PM",
    location: "Rawls 1086",
  },
  {
    iso: "2026-09-01",
    date: "Tue, Sep 1",
    name: "SMIF Callout 3",
    time: "7:30 – 8:30 PM",
    location: "Rawls 1086",
  },
  {
    iso: "2026-09-08",
    date: "Tue, Sep 8",
    name: "SMIF Interviews, Day A",
    time: "TBD",
    location: "Young Hall 223, 217, 219, 213",
  },
  {
    iso: "2026-09-09",
    date: "Wed, Sep 9",
    name: "SMIF Interviews, Day B",
    time: "TBD",
    location: "Young Hall 223, 217, 219, 213",
  },
];

type Clock = { h: number; m: number };

export function pad2(n: number) {
  return String(n).padStart(2, "0");
}

// Parse "7:30 PM" / "12:00 PM": returns { h, m } in 24h, or null.
function parseTimeToken(t: string): Clock | null {
  const match = t.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return null;
  const [, hh, mm, mer] = match;
  let h = parseInt(hh, 10);
  const m = parseInt(mm, 10);
  if (mer.toUpperCase() === "PM" && h !== 12) h += 12;
  if (mer.toUpperCase() === "AM" && h === 12) h = 0;
  return { h, m };
}

/**
 * Parse a range like "7:30 – 8:30 PM" or "12:00 - 3:00 PM". The end token's
 * meridiem applies to the start when the start has none.
 *
 * A TBD slot returns null. It used to return 17:00 to 18:00, and that invented
 * hour was published as a real 5 PM event in the .ics, the Google Calendar link
 * and the Event structured data, so a student who added it got a fabricated
 * interview time. Callers render these as all-day events instead.
 */
export function parseEventTimes(time: string): { start: Clock; end: Clock } | null {
  if (time === "TBD") return null;
  // Hyphen or en dash, surrounded by spaces so "7:30" is never split.
  const parts = time.split(/\s+[–-]\s+/).map((s) => s.trim());
  if (parts.length !== 2) return { start: { h: 17, m: 0 }, end: { h: 18, m: 0 } };
  const [rawStart, endStr] = parts;
  let startStr = rawStart;
  if (!/AM|PM/i.test(startStr)) {
    const merMatch = endStr.match(/AM|PM/i);
    if (merMatch) startStr = `${startStr} ${merMatch[0]}`;
  }
  const start = parseTimeToken(startStr) ?? { h: 17, m: 0 };
  const end = parseTimeToken(endStr) ?? { h: 18, m: 0 };
  return { start, end };
}

/**
 * UTC offset of America/New_York on a date, as "-04:00" or "-05:00". The
 * calendar used to hard-code EDT, which is right for an August cycle and an
 * hour off for any January to early-March event.
 */
export function easternOffset(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    timeZoneName: "shortOffset",
  }).formatToParts(new Date(`${iso}T12:00:00Z`));
  const name = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT-5";
  const m = name.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!m) return "-05:00";
  return `${m[1]}${pad2(Number(m[2]))}:${m[3] ?? "00"}`;
}

/** ISO 8601 date-time with the Eastern offset of that day. */
export function easternDateTime(iso: string, t: Clock): string {
  return `${iso}T${pad2(t.h)}:${pad2(t.m)}:00${easternOffset(iso)}`;
}

/** Start of an event in epoch ms. A TBD slot counts from the start of its day. */
export function eventStartMs(event: CalendarEvent): number {
  const times = parseEventTimes(event.time);
  return new Date(easternDateTime(event.iso, times ? times.start : { h: 0, m: 0 })).getTime();
}

/** End of an event in epoch ms. A TBD slot runs to the end of its day. */
export function eventEndMs(event: CalendarEvent): number {
  const times = parseEventTimes(event.time);
  return new Date(easternDateTime(event.iso, times ? times.end : { h: 23, m: 59 })).getTime();
}

export function nextUpcomingEvent(nowMs: number, events = CALENDAR): CalendarEvent | null {
  return events.find((e) => eventStartMs(e) > nowMs) ?? null;
}

/** True once every event in the calendar has ended. */
export function cycleIsOver(nowMs: number, events = CALENDAR): boolean {
  return events.every((e) => eventEndMs(e) < nowMs);
}

export function buildEventBody(event: CalendarEvent): string {
  const prefix =
    event.time === "TBD"
      ? "Note: time TBD. Your specific interview slot will be communicated by email. Update this event when you receive your slot.\n\n"
      : "";
  return `${prefix}Purdue SMIF recruiting event.\n\nLocation: ${event.location}\nRecruiting page: https://www.purduesmif.org/recruiting\nQuestions: smif26@purdue.edu`;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function icsEscape(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** "2026-09-08" + 19:30 -> "20260908T193000" (local time, paired with TZID). */
function toIcsLocal(iso: string, t: Clock): string {
  return `${iso.replace(/-/g, "")}T${pad2(t.h)}${pad2(t.m)}00`;
}

/** "2026-09-08" -> "20260908" (ICS DATE value). */
function icsDate(iso: string): string {
  return iso.replace(/-/g, "");
}

/** Next calendar day, in UTC so no local-timezone shift can occur. */
function nextDayIso(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function utcStamp(d: Date): string {
  return `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`;
}

const encoder = new TextEncoder();

/**
 * Fold one content line per RFC 5545 section 3.1: no line longer than 75
 * octets, continuation lines start with a single space. Splits only between
 * code points, so a multi-byte character is never cut in half.
 */
export function foldIcsLine(line: string): string {
  if (encoder.encode(line).length <= 75) return line;
  const out: string[] = [];
  let current = "";
  let bytes = 0;
  let limit = 75; // first line; continuation lines hold 74 plus the leading space
  for (const ch of line) {
    const n = encoder.encode(ch).length;
    if (bytes + n > limit) {
      out.push(current);
      current = "";
      bytes = 0;
      limit = 74;
    }
    current += ch;
    bytes += n;
  }
  out.push(current);
  return out.join("\r\n ");
}

/**
 * America/New_York as a VTIMEZONE, so the TZID on each DTSTART resolves in
 * strict clients (older Outlook) instead of relying on the name being known.
 * US rules since 2007: DST from the second Sunday of March to the first Sunday
 * of November.
 */
const VTIMEZONE_NEW_YORK = [
  "BEGIN:VTIMEZONE",
  "TZID:America/New_York",
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:-0500",
  "TZOFFSETTO:-0400",
  "TZNAME:EDT",
  "DTSTART:19700308T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:-0400",
  "TZOFFSETTO:-0500",
  "TZNAME:EST",
  "DTSTART:19701101T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

export function generateICS(events: CalendarEvent[] = CALENDAR, now: Date = new Date()): string {
  const stamp = utcStamp(now);
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//Purdue SMIF//Recruiting ${CALENDAR_CYCLE}//EN`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:Purdue SMIF Recruiting, ${CALENDAR_CYCLE}`,
    "X-WR-TIMEZONE:America/New_York",
    ...VTIMEZONE_NEW_YORK,
  ];
  for (const e of events) {
    const times = parseEventTimes(e.time);
    const when = times
      ? [
          `DTSTART;TZID=America/New_York:${toIcsLocal(e.iso, times.start)}`,
          `DTEND;TZID=America/New_York:${toIcsLocal(e.iso, times.end)}`,
        ]
      : // All-day: DTEND is exclusive, so it is the following day.
        [`DTSTART;VALUE=DATE:${icsDate(e.iso)}`, `DTEND;VALUE=DATE:${icsDate(nextDayIso(e.iso))}`];
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.iso}-${slugify(e.name)}@purduesmif.org`,
      `DTSTAMP:${stamp}`,
      ...when,
      `SUMMARY:${icsEscape(e.name)}`,
      `LOCATION:${icsEscape(e.location)}`,
      `DESCRIPTION:${icsEscape(buildEventBody(e))}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldIcsLine).join("\r\n");
}

export function icsFileName(): string {
  return `purdue-smif-recruiting-${slugify(CALENDAR_CYCLE)}.ics`;
}

/**
 * Google Calendar render URL: opens a prefilled event the visitor saves. Works
 * for personal Gmail and Purdue's Google Workspace alike. Floating local time
 * plus ctz tells Google to read it as Eastern; a TBD slot becomes an all-day
 * entry (YYYYMMDD/YYYYMMDD, end exclusive) rather than a made-up hour.
 */
export function toGoogleCalendarLink(event: CalendarEvent): string {
  const times = parseEventTimes(event.time);
  const ymd = icsDate(event.iso);
  const dates = times
    ? `${ymd}T${pad2(times.start.h)}${pad2(times.start.m)}00/${ymd}T${pad2(times.end.h)}${pad2(times.end.m)}00`
    : `${ymd}/${icsDate(nextDayIso(event.iso))}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.name,
    dates,
    details: buildEventBody(event),
    location: event.location,
    ctz: "America/New_York",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

const EVENT_DESCRIPTION: Record<string, string> = {
  callout: "An information session on what Purdue SMIF does and how to apply.",
  coffee: "Informal conversations with current Purdue SMIF members before you apply.",
  interview: "Purdue SMIF interviews for applicants. Your slot is confirmed by email.",
  other: "A Purdue SMIF recruiting event open to prospective members.",
};

/** A one-line description for the Event structured data, from the event's kind. */
export function eventDescription(event: CalendarEvent): string {
  const n = event.name.toLowerCase();
  if (n.includes("callout")) return EVENT_DESCRIPTION.callout;
  if (n.includes("coffee")) return EVENT_DESCRIPTION.coffee;
  if (n.includes("interview")) return EVENT_DESCRIPTION.interview;
  return EVENT_DESCRIPTION.other;
}
