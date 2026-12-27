import "server-only";
import type { Alerts, Request } from "./owners";
import { HOSTS } from "./owners";
import { changeJson, readJson } from "./storage";

const REQUESTS = "costasota/requests.json";
const ALERTS = "costasota/alerts.json";

/** Newest first. */
export const readRequests = async () => (await readJson<Request[]>(REQUESTS)) ?? [];
export const changeRequests = (change: (now: Request[]) => Request[]) => changeJson<Request[]>(REQUESTS, (now) => change(now ?? []).slice(0, 500));

/** Everyone who can be notified, whether or not they've been set up yet. */
export async function readAlerts(): Promise<Alerts> {
  const saved = (await readJson<Alerts>(ALERTS)) ?? {};
  return Object.fromEntries(HOSTS.map((h) => [h, saved[h] ?? { on: false, email: "" }]));
}
export const saveAlerts = (alerts: Alerts) => changeJson<Alerts>(ALERTS, () => alerts);
export const chosen = (alerts: Alerts) => Object.values(alerts).filter((a) => a.on && a.email).map((a) => a.email);
