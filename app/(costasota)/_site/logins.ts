import "server-only";
import { createHmac, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { changeJson, readJson } from "./storage";

/** Who can log in. The first one starts with the password in the site's settings and hands out the others. */
export const OWNERS = ["cnagel", "snagel", "svickerman"];
export const KEEPER = OWNERS[0];
export const SHORTEST = 12;

/** A saved password, scrambled so it can't be read back. `stamp` changes with it, which logs out older sessions. */
type Login = { salt: string; hash: string; stamp: string; setting?: string };
type Logins = Record<string, Login>;
const FILE = "costasota/logins.json";

/** The password in the site's settings. It also signs the session cookies. Too short counts as not set. */
export const settingPassword = () => {
  const p = process.env.COSTASOTA_ADMIN_PASSWORD ?? "";
  return p.length >= SHORTEST ? p : null;
};
export const sign = (key: string, text: string) => createHmac("sha256", key).update(text).digest("hex");
/** Compares digests, so the time taken gives nothing away. */
export const same = (a: string, b: string) => timingSafeEqual(Buffer.from(sign("compare", a)), Buffer.from(sign("compare", b)));

const scramble = (password: string, salt: string) =>
  new Promise<string>((done, fail) => scrypt(password, salt, 32, { N: 16384, r: 8, p: 5 }, (e, key) => (e ? fail(e) : done(key.toString("hex")))));

/** Which setting a saved password replaced. Changing the setting drops it, so a forgotten password can be recovered. */
const settingMark = () => sign(settingPassword() ?? "", "setting");

async function readLogin(name: string): Promise<Login | null> {
  const login = (await readJson<Logins>(FILE))?.[name];
  return login && (name !== KEEPER || login.setting === settingMark()) ? login : null;
}

/** Empty for someone still on the password from the site's settings, null for someone who has none yet. */
export async function stampOf(name: string): Promise<string | null> {
  if (!OWNERS.includes(name)) return null;
  return (await readLogin(name))?.stamp ?? (name === KEEPER ? "" : null);
}

export async function isPassword(name: string, attempt: string): Promise<boolean> {
  const login = OWNERS.includes(name) ? await readLogin(name) : null;
  // Always does the slow part, so the time taken doesn't show which usernames exist.
  const hash = await scramble(attempt.slice(0, 200), login?.salt ?? "none");
  if (login) return same(hash, login.hash);
  const setting = settingPassword();
  return name === KEEPER && setting !== null && same(attempt, setting);
}

export async function savePassword(name: string, password: string) {
  const salt = randomBytes(16).toString("hex");
  const login: Login = { salt, hash: await scramble(password, salt), stamp: randomBytes(8).toString("hex"), ...(name === KEEPER && { setting: settingMark() }) };
  await changeJson<Logins>(FILE, (now) => ({ ...now, [name]: login }));
}

/** Four groups of four, leaving out letters and numbers that look alike. */
export const newPassword = () => {
  const from = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => from[randomInt(from.length)]).join("")).join("-");
};
