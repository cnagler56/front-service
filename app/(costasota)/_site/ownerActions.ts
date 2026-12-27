"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { addDays, nightsBetween, overlaps, type Booking, type Stay } from "./booked";
import { canSave, changeMarked, readFeeds, readMarked } from "./bookings";
import { AVAILABILITY, CONTACT } from "./pages";
import { isOwner } from "./session";

export type OwnerView = { ready: boolean; marked: Booking[]; feeds: Stay[] };
export type Saved = { marked: Booking[] } | { error: string };

/** Shown to the owner as written. */
class Refused extends Error {}
const SIGNED_OUT = "You\u2019ve been logged out. Log in again to change bookings.";

/** The bookings with their notes. Null for anyone who isn't a signed-in owner. */
export async function ownerView(): Promise<OwnerView | null> {
  if (!(await isOwner())) return null;
  const [marked, feeds] = await Promise.all([readMarked(), readFeeds()]);
  return { ready: canSave(), marked: marked ?? [], feeds: feeds ?? [] };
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

const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) && addDays(s, 0) === s;

export async function markBooked(start: string, end: string, note: string): Promise<Saved> {
  if (!(await isOwner())) return { error: SIGNED_OUT };
  if (!isDate(start) || !isDate(end) || end <= start || nightsBetween(start, end) > 366) return { error: "Those dates don\u2019t work. Pick them again." };
  const feeds = await readFeeds().catch(() => null);
  return save((now) => {
    if (overlaps([...now, ...(feeds ?? [])], start, end)) throw new Refused("Some of those nights are already booked.");
    return [...now, { id: randomUUID(), start, end, note: String(note).trim().slice(0, 200) }].sort((a, b) => a.start.localeCompare(b.start));
  });
}

export async function removeBooking(id: string): Promise<Saved> {
  if (!(await isOwner())) return { error: SIGNED_OUT };
  return save((now) => now.filter((b) => b.id !== id));
}
