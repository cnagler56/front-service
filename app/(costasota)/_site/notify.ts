import "server-only";
import { canMail, sendMail } from "./mail";
import type { Alerts } from "./owners";
import { readPhones, sendToPhones } from "./phones";

type Message = { title: string; short: string; tag: string; email: string; replyTo?: { email: string; name: string } };
/** For each owner who's picked: how they were reached, and whether a phone or email they have set up failed. */
export type Told = { host: string; by: ("phone" | "email")[]; failed: boolean };

/** Alerts the owners picked on the Requests page, on their phones and by email, whichever they have. */
export async function tell(alerts: Alerts, m: Message): Promise<Told[]> {
  const picked = Object.keys(alerts).filter((h) => alerts[h].on);
  if (!picked.length) return [];
  const mailed = canMail() ? picked.filter((h) => alerts[h].email) : [];
  const problem = (what: string) => (e: unknown) => { console.error(`Costa Sota ${what}:`, e instanceof Error ? e.message : e); };
  const withPhone = new Set((await readPhones().catch(() => [])).map((p) => p.owner));
  const [phoned, emailed] = await Promise.all([
    sendToPhones(picked, { title: m.title, body: m.short, tag: m.tag }).catch(problem("phone alerts failed")),
    mailed.length ? sendMail(mailed.map((h) => alerts[h].email), m.title, m.email, m.replyTo).then(() => true, problem("email failed")) : false,
  ]);
  return picked.map((host) => {
    const byPhone = !!phoned?.has(host);
    const byEmail = !!emailed && mailed.includes(host);
    return {
      host,
      by: [...(byPhone ? ["phone" as const] : []), ...(byEmail ? ["email" as const] : [])],
      failed: (withPhone.has(host) && !byPhone) || (mailed.includes(host) && !byEmail),
    };
  });
}
