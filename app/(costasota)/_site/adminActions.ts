"use server";

import { redirect } from "next/navigation";
import { isPassword, newPassword, savePassword, SHORTEST } from "./logins";
import { KEEPER, OWNERS } from "./owners";
import { HOME } from "./pages";
import { dropPhones } from "./phones";
import { endSession, logIn, startSession, whoIsIn } from "./session";
import { canSave } from "./storage";

const slow = () => new Promise((r) => setTimeout(r, 1500)); // slows down guessing
const failed = (e: unknown) => {
  console.error("Costa Sota login problem:", e instanceof Error ? e.message : e);
  return "That didn\u2019t work. Try again in a minute.";
};

export async function signIn(_: string, form: FormData) {
  let ok: boolean;
  try {
    ok = await logIn(String(form.get("username") ?? "").trim().toLowerCase(), String(form.get("password") ?? ""));
  } catch (e) {
    return failed(e);
  }
  if (!ok) {
    await slow();
    return "That username and password don\u2019t match.";
  }
  redirect(HOME);
}

export async function signOut() {
  await endSession();
}

export type Changed = { done?: true; error?: string };

export async function changePassword(_: Changed, form: FormData): Promise<Changed> {
  const name = await whoIsIn();
  if (!name) return { error: "You\u2019ve been logged out. Log in again to change your password." };
  if (!canSave()) return { error: "The site has nowhere to save passwords yet." };
  const [now, next, again] = ["now", "next", "again"].map((k) => String(form.get(k) ?? ""));
  if (next.length < SHORTEST || next.length > 200) return { error: `The new password needs at least ${SHORTEST} characters.` };
  if (next !== again) return { error: "The two new passwords aren\u2019t the same." };
  try {
    if (!(await isPassword(name, now))) {
      await slow();
      return { error: "Your current password isn\u2019t right." };
    }
    await savePassword(name, next);
    await startSession(name); // keeps this browser logged in; any others have to log in again
    return { done: true };
  } catch (e) {
    return { error: failed(e) };
  }
}

/** Makes a new password for one of the other owners, and shows it this once. */
export async function givePassword(name: string): Promise<{ password: string } | { error: string }> {
  if ((await whoIsIn()) !== KEEPER || name === KEEPER || !OWNERS.includes(name)) return { error: `Only ${KEEPER} can do this.` };
  if (!canSave()) return { error: "The site has nowhere to save passwords yet." };
  try {
    const password = newPassword();
    await savePassword(name, password);
    await dropPhones((p) => p.owner === name).catch(failed); // in case the reason is a lost phone
    return { password };
  } catch (e) {
    return { error: failed(e) };
  }
}
