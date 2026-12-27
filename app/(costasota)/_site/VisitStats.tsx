import Link from "next/link";
import { ADMIN, HOME, PAGES } from "./pages";
import { getStats, StatsProblem, type Count, type Stats } from "./stats";

const RANGES = [7, 30];
const number = (n: number) => n.toLocaleString("en-US");
const people = (n: number) => `${number(n)} ${n === 1 ? "visitor" : "visitors"}`;
const day = (iso: string, long = false) =>
  new Date(iso).toLocaleDateString("en-US", { timeZone: "UTC", month: long ? "long" : "short", day: "numeric", ...(long && { weekday: "long" }) });
const weekday = (iso: string) => new Date(iso).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short" });

const others = (name: string) => (name === "Others" ? "Everything else" : null);
const pageName = (path: string) => others(path) ?? (path === HOME ? "Opening page" : PAGES.find((p) => p.href === path)?.label ?? path);
const fromName = (host: string) => others(host) ?? (host || "Typed in, or a link in a message");
const regions = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (code: string) => others(code) ?? (/^[A-Z]{2}$/.test(code) ? regions.of(code) ?? code : "Unknown");
const deviceName = (type: string) => others(type) ?? (type ? type[0].toUpperCase() + type.slice(1) : "Unknown");

/** A round number at or above the tallest day, so the scale reads easily. */
const roundUp = (n: number) => {
  const step = 10 ** Math.floor(Math.log10(Math.max(n, 1)));
  return Math.max(4, [1, 2, 4, 6, 8, 10].map((m) => m * step).find((m) => m >= n) ?? n);
};

function Days({ days }: { days: Count[] }) {
  const top = roundUp(Math.max(...days.map((d) => d.visitors)));
  const labelEvery = days.length > 10 ? 7 : 1;
  return (
    <section className="stat-days">
      <h2>Visitors each day</h2>
      <div className="stat-plot" aria-hidden="true">
        <div className="stat-scale"><span>{number(top)}</span><span>{number(top / 2)}</span><span>0</span></div>
        <div className="stat-bars">
          {days.map((d, i) => (
            <div key={d.name} className="stat-day">
              <i style={{ height: `${(d.visitors / top) * 100}%` }} />
              <b>{day(d.name, true)}<br />{people(d.visitors)}, {number(d.views)} page views</b>
              {(days.length - 1 - i) % labelEvery === 0 && <span>{labelEvery === 1 ? weekday(d.name) : day(d.name)}</span>}
            </div>
          ))}
        </div>
      </div>
      <details>
        <summary>Show as a table</summary>
        <table>
          <thead><tr><th>Day</th><th>Visitors</th><th>Page views</th></tr></thead>
          <tbody>{days.toReversed().map((d) => <tr key={d.name}><td>{day(d.name, true)}</td><td>{number(d.visitors)}</td><td>{number(d.views)}</td></tr>)}</tbody>
        </table>
      </details>
    </section>
  );
}

function Ranked({ title, rows, name }: { title: string; rows: Count[]; name: (raw: string) => string }) {
  const top = Math.max(...rows.map((r) => r.visitors), 1);
  return (
    <section>
      <h2>{title}</h2>
      <ol className="stat-list">
        {rows.map((r) => (
          <li key={r.name}>
            <span>{name(r.name)}</span><span>{number(r.visitors)}</span>
            <i style={{ width: `${(r.visitors / top) * 100}%` }} aria-hidden="true" />
          </li>
        ))}
      </ol>
    </section>
  );
}

export default async function VisitStats({ length }: { length: number }) {
  const range = RANGES.includes(length) ? length : 30;
  let stats: Stats | null = null;
  let problem = "";
  try {
    stats = await getStats(range);
  } catch (e) {
    if (!(e instanceof StatsProblem)) throw e;
    problem = e.message;
  }
  if (!stats) return <p className="stat-message">{problem}</p>;

  return (
    <>
      <div className="stat-top">
        <p><strong>{number(stats.visitors)}</strong> {stats.visitors === 1 ? "visitor" : "visitors"}</p>
        <p><strong>{number(stats.views)}</strong> page views</p>
        <nav aria-label="Time range">
          {RANGES.map((r) => <Link key={r} href={`${ADMIN}?days=${r}`} aria-current={r === range ? "page" : undefined}>Last {r} days</Link>)}
        </nav>
      </div>
      {stats.views === 0 ? <p className="stat-message">Nobody has visited in this stretch, or counting has only just started.</p> : (
        <>
          <Days days={stats.days} />
          <div className="stat-lists">
            <Ranked title="Pages" rows={stats.pages} name={pageName} />
            <Ranked title="Where they came from" rows={stats.from} name={fromName} />
            <Ranked title="Countries" rows={stats.countries} name={countryName} />
            <Ranked title="Devices" rows={stats.devices} name={deviceName} />
          </div>
        </>
      )}
      <p className="stat-note">The lists count visitors. Numbers come from Vercel and refresh about once an hour. Days run on UTC time, six hours ahead of Costa Rica.</p>
    </>
  );
}
