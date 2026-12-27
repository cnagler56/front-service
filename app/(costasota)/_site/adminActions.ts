"use server";

import { redirect } from "next/navigation";
import { ADMIN } from "./pages";
import { endSession, startSession } from "./session";

export async function signIn(_: string, form: FormData) {
  if (!(await startSession(String(form.get("password") ?? "")))) {
    await new Promise((r) => setTimeout(r, 1500)); // slows down guessing
    return "That password isn\u2019t right.";
  }
  redirect(ADMIN);
}

export async function signOut() {
  await endSession();
  redirect(ADMIN);
}
