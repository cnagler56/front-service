import "server-only";
import { cookies } from "next/headers";
import { isPassword, same, settingPassword, sign, stampOf } from "./logins";
import { HOME, ROLE_COOKIE } from "./pages";

const COOKIE = "costasota_session";
const DAYS = 30;

export const hasPassword = () => settingPassword() !== null;

/** The username of whoever is logged in, or null. The cookie holds it with an expiry date, signed so it can't be made up. */
export async function whoIsIn(): Promise<string | null> {
  const key = settingPassword();
  const [name, until, stamp, mark] = (await cookies()).get(COOKIE)?.value.split(".") ?? [];
  if (!key || !mark || !(Number(until) > Date.now()) || !same(mark, sign(key, `${name}.${until}.${stamp}`))) return null;
  try {
    return (await stampOf(name)) === stamp ? name : null;
  } catch {
    return name; // storage is down: the signature is good, and nothing can be read from it or saved to it anyway
  }
}
export const isOwner = async () => (await whoIsIn()) !== null;

export async function startSession(name: string) {
  const key = settingPassword();
  const stamp = await stampOf(name);
  if (!key || stamp === null) return;
  const text = `${name}.${Date.now() + DAYS * 86_400_000}.${stamp}`;
  const shared = { path: HOME, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: DAYS * 86_400 } as const;
  const jar = await cookies();
  jar.set(COOKIE, `${text}.${sign(key, text)}`, { ...shared, httpOnly: true });
  jar.set(ROLE_COOKIE, "owner", shared);
}

/** False when the username and password don't go together. */
export async function logIn(name: string, attempt: string) {
  if (!hasPassword() || !(await isPassword(name, attempt))) return false;
  await startSession(name);
  return true;
}

export async function endSession() {
  const jar = await cookies();
  jar.delete({ name: COOKIE, path: HOME });
  jar.delete({ name: ROLE_COOKIE, path: HOME });
}
