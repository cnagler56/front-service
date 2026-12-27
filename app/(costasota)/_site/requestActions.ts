"use server";

import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { addDays, isDate, nightsBetween, overlaps } from "./booked";
import { getBooked } from "./bookings";
import { MAX_GUESTS } from "./guests";
import { canMail, sendMail } from "./mail";
import { HOSTS, type Alerts, type Request } from "./owners";
import { REQUESTS } from "./pages";
import { changeRequests, chosen, readAlerts, saveAlerts } from "./requests";
import { isOwner } from "./session";
import { canSave } from "./storage";

const DAY = 86_400_000;
/** More than this in a day is a robot, and would use up the free email and storage. */
const MOST_A_DAY = 30;
const isEmail = (s: string) => s.length <= 200 && /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(s);
const problem = (what: string, e: unknown) => console.error(`Costa Sota ${what}:`, e instanceof Error ? e.message : e);
const said = (iso: string) => new Date(iso).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric" });

export type Asked = { arrive: string; leave: string; guests: number; name: string; email: string; message: string; website: string };

class TooMany extends Error {}

/** A guest asking about dates. Saved first, so nothing is lost if the email fails. */
export async function askForDates(asked: Asked): Promise<{ ok: true } | { error: string }> {
  const text = (v: unknown, most: number) => (typeof v === "string" ? v.trim().slice(0, most) : "");
  const { arrive, leave } = asked;
  const name = text(asked.name, 100).replace(/\s+/g, " ");
  const email = text(asked.email, 201);
  const message = text(asked.message, 1500);
  const guests = Number(asked.guests);
  if (asked.website) return { ok: true }; // people can't see that box, so a robot filled it in
  if (!isDate(arrive) || !isDate(leave) || leave <= arrive || nightsBetween(arrive, leave) > 366) return { error: "Those dates don\u2019t work. Pick them again." };
  if (arrive < addDays(new Date().toISOString().slice(0, 10), -1)) return { error: "Those dates have already passed." };
  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS) return { error: `The house sleeps ${MAX_GUESTS}.` };
  if (!name) return { error: "Tell us your name." };
  if (!isEmail(email)) return { error: "That email address doesn\u2019t look right." };
  const booked = await getBooked();
  if (booked && overlaps(booked, arrive, leave)) return { error: "Some of those nights are already booked. The Availability page shows which ones are open." };

  const failed = { error: "That didn\u2019t send. Try again, or write to us at the address below." };
  if (!canSave()) return failed;
  const request: Request = { id: randomUUID(), at: new Date().toISOString(), name, email, arrive, leave, guests, message };
  let repeat = false;
  try {
    await changeRequests((now) => {
      const recent = now.filter((r) => Date.parse(r.at) > Date.now() - DAY);
      repeat = recent.some((r) => r.email === email && r.arrive === arrive && r.leave === leave && r.guests === guests && r.message === message);
      if (repeat) return now;
      if (recent.length >= MOST_A_DAY) throw new TooMany();
      return [request, ...now];
    });
  } catch (e) {
    problem("request could not be saved", e);
    return failed;
  }
  if (!repeat) after(() => notify(request));
  return { ok: true };
}

async function notify(r: Request) {
  try {
    const to = chosen(await readAlerts());
    if (!to.length || !canMail()) return;
    const nights = nightsBetween(r.arrive, r.leave);
    const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    await sendMail(to, `${r.name} asked about ${said(r.arrive)} to ${said(r.leave)}`, [
      `${r.name} would like to stay at Villa Costa Sota.`,
      `Arriving: ${said(r.arrive)}\nLeaving: ${said(r.leave)} (${nights} ${nights === 1 ? "night" : "nights"})\nPeople: ${r.guests}\nEmail: ${r.email}`,
      r.message && `They wrote:\n${r.message}`,
      `Reply to this email to answer ${r.name}.`,
      site && `All requests: https://${site}${REQUESTS}`,
    ].filter(Boolean).join("\n\n"), { email: r.email, name: r.name });
  } catch (e) {
    problem("request email failed", e);
    await changeRequests((now) => now.map((x) => (x.id === r.id ? { ...x, unsent: true } : x))).catch((e2) => problem("request could not be marked", e2));
  }
}

const SIGNED_OUT = "You\u2019ve been logged out. Log in again to save.";

export async function removeRequest(id: string): Promise<{ ok: true } | { error: string }> {
  if (!(await isOwner())) return { error: SIGNED_OUT };
  try {
    await changeRequests((now) => now.filter((r) => r.id !== id));
    return { ok: true };
  } catch (e) {
    problem("request could not be removed", e);
    return { error: "That didn\u2019t work. Try again in a minute." };
  }
}

/** Saves who is notified. With `test`, also sends them an email right away. */
export async function changeAlerts(wanted: Alerts, test: boolean): Promise<{ done: string } | { error: string }> {
  if (!(await isOwner())) return { error: SIGNED_OUT };
  if (!canSave()) return { error: "The site has nowhere to save this yet." };
  const alerts: Alerts = {};
  for (const host of HOSTS) {
    const email = String(wanted?.[host]?.email ?? "").trim();
    const on = wanted?.[host]?.on === true;
    if (email ? !isEmail(email) : on) return { error: email ? `${host}\u2019s email address doesn\u2019t look right.` : `Add an email address for ${host}.` };
    alerts[host] = { on, email };
  }
  try {
    await saveAlerts(alerts);
  } catch (e) {
    problem("notifications could not be saved", e);
    return { error: "That didn\u2019t save. Try again in a minute." };
  }
  if (!test) return { done: "Saved." };
  const to = chosen(alerts);
  if (!to.length) return { error: "Choose someone to notify first." };
  if (!canMail()) return { error: "Saved, but email isn\u2019t set up yet." };
  try {
    await sendMail(to, "Test from Villa Costa Sota", "This is a test. You\u2019ll get an email like this when a guest asks about dates.");
    return { done: "Saved, and a test is on its way. If it doesn\u2019t show up, check the spam folder." };
  } catch (e) {
    problem("test email failed", e);
    return { error: "Saved, but the test email didn\u2019t go out. The email key may be wrong." };
  }
}
