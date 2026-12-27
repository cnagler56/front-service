import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { ADMIN, HOME, OWNER_HINT } from "./pages";

const COOKIE = "costasota_admin";
const DAYS = 30;

/** One shared password for the owners, from the site's settings. Too short counts as not set. */
const password = () => {
  const p = process.env.COSTASOTA_ADMIN_PASSWORD ?? "";
  return p.length >= 12 ? p : null;
};
export const hasPassword = () => password() !== null;

const sign = (key: string, text: string) => createHmac("sha256", key).update(text).digest("hex");
/** Compares digests, so the time taken gives nothing away. */
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(sign("compare", a)), Buffer.from(sign("compare", b)));

/** The cookie holds an expiry date signed with the password, so changing the password signs everyone out. */
export async function isSignedIn() {
  const key = password();
  const [until, mark] = (await cookies()).get(COOKIE)?.value.split(".") ?? [];
  return !!key && !!until && !!mark && Number(until) > Date.now() && same(mark, sign(key, until));
}

export async function startSession(attempt: string) {
  const key = password();
  if (!key || !same(attempt, key)) return false;
  const until = String(Date.now() + DAYS * 86_400_000);
  const shared = { sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: DAYS * 86_400 } as const;
  const jar = await cookies();
  jar.set(COOKIE, `${until}.${sign(key, until)}`, { ...shared, httpOnly: true, path: ADMIN });
  jar.set(OWNER_HINT, "1", { ...shared, path: HOME });
  return true;
}

export async function endSession() {
  const jar = await cookies();
  jar.delete({ name: COOKIE, path: ADMIN });
  jar.delete({ name: OWNER_HINT, path: HOME });
}
