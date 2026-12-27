/** A stay, as ISO dates. `end` is the morning they leave, so that night is free. */
export type Stay = { start: string; end: string };

const DAY = 86_400_000;
export const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);

/** Pulls just the dates out of an .ics calendar. Names and notes are dropped, so they never reach the page. */
export function parseStays(ics: string): Stay[] {
  const stays: Stay[] = [];
  const text = ics.replace(/\r?\n[ \t]/g, ""); // long lines are folded onto the next one
  for (const [event] of text.matchAll(/BEGIN:VEVENT[\s\S]*?END:VEVENT/g)) {
    if (/^STATUS:CANCELLED/m.test(event)) continue;
    const date = (key: string) => event.match(new RegExp(`^${key}[^:\\r\\n]*:(\\d{4})(\\d{2})(\\d{2})`, "m"))?.slice(1).join("-");
    const start = date("DTSTART");
    if (!start) continue;
    const end = date("DTEND");
    stays.push({ start, end: end && end > start ? end : addDays(start, 1) });
  }
  return stays;
}

/**
 * Booked dates from the owners' calendars (the export links from Airbnb, Vrbo or Google Calendar), checked hourly.
 * COSTASOTA_CALENDARS holds the links, separated by spaces. Returns null when there are none or one can't be
 * read, because the page must not show a date as open when it might not be.
 */
export async function getBooked(): Promise<Stay[] | null> {
  const urls = process.env.COSTASOTA_CALENDARS?.split(/\s+/).filter(Boolean) ?? [];
  if (!urls.length) return null;
  try {
    const all = await Promise.all(urls.map(async (url) => {
      const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(10_000) });
      const text = await res.text();
      if (!res.ok || !text.includes("BEGIN:VCALENDAR")) throw new Error(`status ${res.status}`);
      return parseStays(text);
    }));
    return all.flat();
  } catch (e) {
    console.error("Costa Sota calendar could not be read:", e instanceof Error ? e.message : e); // not the link: it's private
    return null;
  }
}

/** True if any night from `from` up to (not including) `to` is taken. */
export const overlaps = (stays: Stay[], from: string, to: string) => stays.some((s) => s.start < to && s.end > from);
