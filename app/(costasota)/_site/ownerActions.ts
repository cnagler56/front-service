"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { isDate, nightsBetween, overlaps, type Booking, type Stay } from "./booked";
import { changeMarked, readFeeds, readMarked } from "./bookings";
import { check, PARTS, START, type Content, type Part } from "./content";
import { changeNotes, readNotes } from "./notes";
import { HOSTS, type Note } from "./owners";
import { AVAILABILITY, CONTACT, HOME, PAGES } from "./pages";
import { readRequests } from "./requests";
import { isOwner, whoIsIn } from "./session";
import { changeContent } from "./siteContent";
import { canSave } from "./storage";

export type OwnerView = { ready: boolean; marked: Booking[]; feeds: Stay[]; notes: Note[]; me: string };
export type Saved = { marked: Booking[] } | { error: string };

/** Shown to the owner as written. */
class Refused extends Error {}
const SIGNED_OUT = "You\u2019ve been logged out. Log in again to save.";

/** The bookings, and the notes this person may see. Null for anyone who isn't a signed-in owner. */
export async function ownerView(): Promise<OwnerView | null> {
  const me = await whoIsIn();
  if (!me) return null;
  const [marked, feeds, notes] = await Promise.all([readMarked(), readFeeds(), readNotes(me)]);
  return { ready: canSave(), marked: marked ?? [], feeds: feeds ?? [], notes, me };
}

async function save(change: (now: Booking[]) => Booking[]): Promise<Saved> {
  try {
    const marked = await changeMarked(change);
    revalidatePath(AVAILABILITY);
    revalidatePath(CONTACT);
    return { marked };
  } catch (e) {
    if (e instanceof Refused) return { error: e.message };
    console.error("Costa Sota booking could not be saved:", e instanceof Error ? e.message : e);
    return { error: "That didn\u2019t save. Try again in a minute." };
  }
}

async function book({ start, end, note, request }: Omit<Booking, "id">): Promise<Saved> {
  if (!isDate(start) || !isDate(end) || end <= start || nightsBetween(start, end) > 366) return { error: "Those dates don\u2019t work. Pick them again." };
  const feeds = await readFeeds().catch(() => null);
  return save((now) => {
    if (overlaps([...now, ...(feeds ?? [])], start, end)) throw new Refused("Some of those nights are already booked.");
    return [...now, { id: randomUUID(), start, end, note: String(note).trim().slice(0, 200), ...(request && { request }) }].sort((a, b) => a.start.localeCompare(b.start));
  });
}

export async function markBooked(start: string, end: string, note: string): Promise<Saved> {
  if (!(await isOwner())) return { error: SIGNED_OUT };
  return book({ start, end, note });
}

/** Puts a guest's request on the calendar under their name. */
export async function bookRequest(id: string): Promise<Saved> {
  if (!(await isOwner())) return { error: SIGNED_OUT };
  const requests = await readRequests().catch(() => null);
  if (!requests) return { error: "That didn\u2019t save. Try again in a minute." };
  const asked = requests.find((r) => r.id === id);
  if (!asked) return { error: "Someone already removed this request." };
  return book({ start: asked.arrive, end: asked.leave, note: asked.name, request: id });
}

export async function removeBooking(id: string): Promise<Saved> {
  if (!(await isOwner())) return { error: SIGNED_OUT };
  return save((now) => now.filter((b) => b.id !== id));
}

async function saveNotes(change: (now: Note[], me: string) => Note[]): Promise<{ notes: Note[] } | { error: string }> {
  const me = await whoIsIn();
  if (!me) return { error: SIGNED_OUT };
  if (!HOSTS.includes(me)) return { error: "Only the hosts can write notes." };
  try {
    return { notes: await changeNotes(me, (now) => change(now, me)) };
  } catch (e) {
    console.error("Costa Sota note could not be saved:", e instanceof Error ? e.message : e);
    return { error: "That didn\u2019t save. Try again in a minute." };
  }
}

export async function addNote(day: string, text: string, shared: boolean) {
  const words = String(text).trim().slice(0, 500);
  if (!isDate(day) || !words) return { error: "Write something first." };
  return saveNotes((now, by) => [...now, { id: randomUUID(), day, text: words, by, shared: shared === true }]);
}

/** People can only remove their own. */
export async function removeNote(id: string) {
  return saveNotes((now, me) => now.filter((n) => n.id !== id || n.by !== me));
}

/** Saves one part of the site. `before` is what the owner started from, so nobody's newer changes get lost. */
export async function savePart<P extends Part>(part: P, value: Content[P], before: Content[P]): Promise<{ saved: Content[P] } | { error: string }> {
  if (!(await isOwner())) return { error: SIGNED_OUT };
  const form = PARTS.find((p) => p.key === part);
  if (!form) return { error: "That didn\u2019t save." };
  let next: Content[P];
  try {
    next = check(form.fields, value) as Content[P];
  } catch (e) {
    return { error: e instanceof Error ? e.message : "That didn\u2019t save." };
  }
  try {
    await changeContent((now) => {
      if (JSON.stringify(now[part] ?? START[part]) !== JSON.stringify(before)) {
        throw new Refused("Someone else changed this page after you opened it. Copy anything you want to keep, then reload.");
      }
      return { ...now, [part]: next };
    });
  } catch (e) {
    if (e instanceof Refused) return { error: e.message };
    console.error("Costa Sota page could not be saved:", e instanceof Error ? e.message : e);
    return { error: "That didn\u2019t save. Try again in a minute." };
  }
  for (const path of [HOME, ...PAGES.map((p) => p.href)]) revalidatePath(path);
  return { saved: next };
}
