import "server-only";
import { addDays } from "./booked";
import { BASE } from "./pages";

const API = "https://api.vercel.com/v1/query/web-analytics/visits/";
type Row = { pageviews: number; visitors: number; timestamp?: string } & Record<string, unknown>;
export type Count = { name: string; visitors: number; views: number };
export type Stats = { visitors: number; views: number; days: Count[]; pages: Count[]; from: Count[]; countries: Count[]; devices: Count[] };

/** Shown to the owners as written. */
export class StatsProblem extends Error {}

/** On Just4Ag only the pages under /costasota count. On its own domain the whole site does. */
const FILTER = BASE && `(requestPath eq '${BASE}' or startswith(requestPath, '${BASE}/'))`;

async function ask<T>(what: "count" | "aggregate", params: Record<string, string>): Promise<T> {
  const token = process.env.COSTASOTA_VERCEL_TOKEN;
  const project = process.env.COSTASOTA_VERCEL_PROJECT ?? process.env.VERCEL_PROJECT_ID; // Vercel sets the second one itself
  const team = process.env.COSTASOTA_VERCEL_TEAM;
  if (!token || !project) throw new StatsProblem("The numbers aren\u2019t connected yet. The site needs a Vercel access token in its settings, named COSTASOTA_VERCEL_TOKEN.");
  const query = new URLSearchParams({ projectId: project, ...(team && { teamId: team }), ...(FILTER && { filter: FILTER }), ...params });
  const res = await fetch(`${API}${what}?${query}`, { headers: { Authorization: `Bearer ${token}` }, next: { revalidate: 3600 }, signal: AbortSignal.timeout(10_000) })
    .catch(() => { throw new StatsProblem("Vercel didn\u2019t answer. Try again in a few minutes."); });
  if (!res.ok) {
    console.error("Costa Sota visit numbers: Vercel answered", res.status);
    throw new StatsProblem(
      res.status === 401 || res.status === 403 ? "Vercel turned down the access token. It may have expired, or it may not cover this project."
      : res.status === 404 ? "Vercel couldn\u2019t find the numbers for this project. If it belongs to a team, COSTASOTA_VERCEL_TEAM has to be set to the team\u2019s ID."
      : `Vercel couldn\u2019t give us the numbers (error ${res.status}). Try again in a few minutes.`);
  }
  return (await res.json()).data;
}

export async function getStats(length: number): Promise<Stats> {
  const today = new Date().toISOString().slice(0, 10);
  const first = addDays(today, 1 - length);
  // Checked against the real thing on 2026-12-27: totals come back as zero unless they're asked for with
  // bare dates, and the lists leave out today unless they're asked for with exact times.
  const dates = { since: first, until: today };
  const times = { since: `${first}T00:00:00.000Z`, until: `${today}T23:59:59.999Z` };
  const top = async (by: string, limit: string): Promise<Count[]> =>
    (await ask<Row[]>("aggregate", { ...times, by, limit })).map((r) => ({ name: String(r[by] ?? ""), visitors: r.visitors, views: r.pageviews }));

  const [total, byDay, pages, from, countries, devices] = await Promise.all([
    ask<Row>("count", dates),
    ask<Row[]>("aggregate", { ...dates, by: "day", limit: "100" }),
    top("requestPath", "10"), top("referrerHostname", "8"), top("country", "8"), top("deviceType", "5"),
  ]);
  if (total.visitors && !(pages.length && from.length && countries.length && devices.length)) {
    console.error("Costa Sota visit numbers: visitors but an empty list", { pages: pages.length, from: from.length, countries: countries.length, devices: devices.length });
  }
  const found = new Map(byDay.map((r) => [r.timestamp?.slice(0, 10), r]));
  const days = Array.from({ length }, (_, i) => {
    const name = addDays(first, i); // days nobody visited are missing from the answer
    return { name, visitors: found.get(name)?.visitors ?? 0, views: found.get(name)?.pageviews ?? 0 };
  });
  return { visitors: total.visitors, views: total.pageviews, days, pages, from, countries, devices };
}
