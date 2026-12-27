import "server-only";
import { generateVAPIDKeys, sendNotification, WebPushError } from "web-push";
import { changeJson, readJson } from "./storage";

/** Phones that asked for alerts, and the key pair that proves the alerts come from this site. The keys are made the first time they're needed. */
type Phone = { owner: string; endpoint: string; keys: { p256dh: string; auth: string } };
type Saved = { keys: { publicKey: string; privateKey: string }; phones: Phone[] };
const FILE = "costasota/phones.json";
const MOST_EACH = 10;

const change = (phones: (now: Phone[]) => Phone[]) =>
  changeJson<Saved>(FILE, (now) => ({ keys: now?.keys ?? generateVAPIDKeys(), phones: phones(now?.phones ?? []) }));

export const readPhones = async () => (await readJson<Saved>(FILE))?.phones ?? [];
export const phoneKey = async () => ((await readJson<Saved>(FILE)) ?? (await change((now) => now))).keys.publicKey;

/** Only the companies that deliver alerts to phones and browsers, so the site can't be told to send anywhere else. */
const isDelivery = (url: string) => {
  try {
    const { protocol, hostname, port } = new URL(url);
    return protocol === "https:" && !port && /\.(googleapis\.com|google\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/.test(`.${hostname}`);
  } catch {
    return false;
  }
};

/** False when what the phone sent isn't usable. A phone belongs to whoever turned it on last. */
export async function addPhone(owner: string, endpoint: unknown, p256dh: unknown, auth: unknown) {
  const isCode = (v: unknown): v is string => typeof v === "string" && /^[\w-]{10,200}={0,2}$/.test(v);
  if (typeof endpoint !== "string" || endpoint.length > 1000 || !isDelivery(endpoint) || !isCode(p256dh) || !isCode(auth)) return false;
  await change((now) => {
    const others = now.filter((p) => p.endpoint !== endpoint);
    const mine = others.filter((p) => p.owner === owner).slice(1 - MOST_EACH);
    return [...others.filter((p) => p.owner !== owner), ...mine, { owner, endpoint, keys: { p256dh, auth } }];
  });
  return true;
}
export const dropPhones = (gone: (p: Phone) => boolean) => change((now) => now.filter((p) => !gone(p)));

/** Sends to every phone these owners turned on. Gives back the owners it reached. */
export async function sendToPhones(owners: string[], alert: { title: string; body: string; tag: string }): Promise<Set<string>> {
  const saved = await readJson<Saved>(FILE);
  const reached = new Set<string>();
  const gone = new Set<string>();
  const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  await Promise.all((saved?.phones ?? []).filter((p) => owners.includes(p.owner)).map(async (p) => {
    try {
      await sendNotification(p, JSON.stringify(alert), {
        vapidDetails: { subject: `https://${site || "costasota.com"}`, ...saved!.keys }, TTL: 86_400, urgency: "high", timeout: 10_000,
      });
      reached.add(p.owner);
    } catch (e) {
      if (e instanceof WebPushError && (e.statusCode === 404 || e.statusCode === 410)) gone.add(p.endpoint); // the app was removed, or alerts were turned off
      else console.error("Costa Sota phone alert failed:", e instanceof WebPushError ? e.statusCode : e instanceof Error ? e.message : e);
    }
  }));
  if (gone.size) await dropPhones((p) => gone.has(p.endpoint)).catch(() => {});
  return reached;
}
