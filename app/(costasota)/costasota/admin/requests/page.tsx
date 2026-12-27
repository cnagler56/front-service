import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminNav from "../../../_site/AdminNav";
import { AlertChoices, RequestButtons } from "../../../_site/RequestTools";
import SiteHeader from "../../../_site/SiteHeader";
import { nightsBetween } from "../../../_site/booked";
import { readMarked } from "../../../_site/bookings";
import { canMail } from "../../../_site/mail";
import { AVAILABILITY, LOGIN } from "../../../_site/pages";
import { readAlerts, readRequests } from "../../../_site/requests";
import { isOwner } from "../../../_site/session";

export const metadata: Metadata = { title: "Requests", robots: { index: false, follow: false } };

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric" });
const received = (iso: string) => new Date(iso).toLocaleString("en-US", { timeZone: "America/Chicago", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export default async function RequestsPage() {
  if (!(await isOwner())) redirect(LOGIN);
  const loaded = await Promise.all([readRequests(), readAlerts(), readMarked()]).catch(() => null);
  return (
    <>
      <SiteHeader tone="night" />
      <main className="admin">
        <AdminNav on="requests" />
        <h1>Requests</h1>
        {!loaded ? <p className="stat-message">The requests couldn&rsquo;t be loaded. Try again in a minute.</p> : (
          <div className="requests">
            <section aria-label="Requests from guests">
              {loaded[0].length === 0 && <p>No requests yet. When a guest asks about dates on the Contact page, it shows up here.</p>}
              <ul className="request-list">
                {loaded[0].map((r) => {
                  const booked = !!loaded[2]?.some((b) => b.request === r.id);
                  const nights = nightsBetween(r.arrive, r.leave);
                  return (
                    <li key={r.id}>
                      <h2>{day(r.arrive)} to {day(r.leave)}</h2>
                      <p>{r.name}, {r.guests} {r.guests === 1 ? "person" : "people"}, {nights} {nights === 1 ? "night" : "nights"}. <a href={`mailto:${encodeURIComponent(r.email)}`}>{r.email}</a></p>
                      {r.message && <p className="request-message">{r.message}</p>}
                      <p className="edit-hint">Received {received(r.at)} Central</p>
                      {r.unsent && <p className="edit-error">The email about this one didn&rsquo;t go out.</p>}
                      {booked && <p><strong>Booked.</strong> It&rsquo;s on the <a href={AVAILABILITY}>calendar</a>.</p>}
                      <RequestButtons id={r.id} name={r.name} booked={booked} />
                    </li>
                  );
                })}
              </ul>
            </section>
            <section>
              <h2>Who gets notified</h2>
              <p>They get an email when a guest asks about dates.</p>
              {!canMail() && <p className="edit-error">Email isn&rsquo;t set up yet, so nobody is notified. Requests are still saved here.</p>}
              <AlertChoices alerts={loaded[1]} />
            </section>
          </div>
        )}
      </main>
    </>
  );
}
