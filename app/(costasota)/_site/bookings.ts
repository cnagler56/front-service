import "server-only";
import { addDays, type Booking, type Stay } from "./booked";
import { changeJson, readJson } from "./storage";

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

/** Booked dates from Airbnb, Vrbo or Google Calendar export links, checked hourly. Null when no links are set. */
export async function readFeeds(): Promise<Stay[] | null> {
  const urls = process.env.COSTASOTA_CALENDARS?.split(/\s+/).filter(Boolean) ?? [];
  if (!urls.length) return null;
  const all = await Promise.all(urls.map(async (url) => {
    const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(10_000) });
    const text = await res.text();
    if (!res.ok || !text.includes("BEGIN:VCALENDAR")) throw new Error(`calendar answered ${res.status}`);
    return parseStays(text);
  }));
  return all.flat();
}

/** What the owners marked. */
const FILE = "costasota/bookings.json";
/** Null until an owner saves the first booking. */
export const readMarked = () => readJson<Booking[]>(FILE);
export const changeMarked = (change: (now: Booking[]) => Booking[]) => changeJson<Booking[]>(FILE, (now) => change(now ?? []));

/**
 * Every booked stay, dates only, for the pages guests see. Null when nothing is connected or something can't be
 * read, because the page must not show a date as open when it might not be.
 */
export async function getBooked(): Promise<Stay[] | null> {
  try {
    const [feeds, marked] = await Promise.all([readFeeds(), readMarked()]);
    return feeds || marked ? [...(feeds ?? []), ...(marked ?? [])].map(({ start, end }) => ({ start, end })) : null;
  } catch (e) {
    console.error("Costa Sota bookings could not be read:", e instanceof Error ? e.message : e); // never the links: they're private
    return null;
  }
}
