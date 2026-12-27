"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { addDays, overlaps, type Stay } from "./booked";
import { CONTACT } from "./pages";
import { useTrip } from "./trip";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS_AHEAD = 23;
const named = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleDateString("en-US", { timeZone: "UTC", ...options });
const short = (iso: string) => named(iso, { weekday: "short", month: "short", day: "numeric" });

const localToday = () => {
  const d = new Date();
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10);
};
const never = () => () => {};
/** The visitor's date, or null while the page is still the prebuilt copy, which doesn't know what day it is. */
const useToday = () => useSyncExternalStore(never, localToday, () => null);

const firstOfMonth = (iso: string, ahead: number) => {
  const [y, m] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + ahead, 1)).toISOString().slice(0, 10);
};

/** One month filling the screen, controls on the left. Pick the day you arrive, then the day you leave. */
export default function Availability({ booked }: { booked: Stay[] | null }) {
  const { arrive, leave, change } = useTrip();
  const today = useToday();
  const [ahead, setAhead] = useState(0);
  if (!today) return <section className="avail"><h1>Availability</h1></section>;

  const stays = booked ?? [];
  const month = firstOfMonth(today, ahead);
  const gridStart = addDays(month, -new Date(month).getUTCDay());
  const choosingLeave = !!arrive && !leave;
  const canLeave = (day: string) => choosingLeave && day > arrive && !overlaps(stays, arrive, day);
  const canArrive = (day: string) => day >= today && !overlaps(stays, day, addDays(day, 1));
  const nights = arrive && leave > arrive ? (Date.parse(leave) - Date.parse(arrive)) / 86_400_000 : 0;
  const pick = (day: string) => change(canLeave(day) ? { leave: day } : { arrive: day, leave: "" });

  return (
    <section className="avail">
      <div className="avail-side">
        <h1>Availability</h1>
        <h2 aria-live="polite">{named(month, { month: "long", year: "numeric" })}</h2>
        <div className="avail-buttons">
          <button type="button" disabled={ahead === 0} onClick={() => setAhead(ahead - 1)}>Previous</button>
          <button type="button" disabled={ahead === MONTHS_AHEAD} onClick={() => setAhead(ahead + 1)}>Next</button>
          {ahead > 0 && <button type="button" onClick={() => setAhead(0)}>This month</button>}
        </div>
        <ul className="avail-key">
          {booked && <li><i className="is-booked" />Booked</li>}
          <li><i className="is-stay" />Your dates</li>
        </ul>
        {!booked && <p>Bookings aren&rsquo;t on this calendar yet. Pick the dates you want and we&rsquo;ll write back to say if the house is open.</p>}
      </div>

      <div className="avail-stay">
        <p aria-live="polite">
          {nights ? <><b>{short(arrive)} to {short(leave)}</b><br />{nights} {nights === 1 ? "night" : "nights"}</>
            : choosingLeave ? <><b>Arriving {short(arrive)}</b><br />Now pick the day you leave.</>
            : "Pick the day you arrive."}
        </p>
        {nights > 0 && <Link className="button" href={CONTACT}>Ask about these dates</Link>}
        {arrive && <button type="button" onClick={() => change({ arrive: "", leave: "" })}>Clear dates</button>}
      </div>

      <div className="avail-month">
        <div className="avail-heads" aria-hidden="true">{WEEKDAYS.map((d) => <span key={d}>{d}</span>)}</div>
        <div className="avail-days">
          {Array.from({ length: 42 }, (_, i) => {
            const day = addDays(gridStart, i);
            const taken = day >= today && overlaps(stays, day, addDays(day, 1));
            const inStay = day === arrive || (!!leave && day > arrive && day <= leave);
            const label = day === arrive ? "Arrive" : day === leave ? "Leave" : taken ? "Booked" : "";
            const look = [inStay ? "is-stay" : taken && "is-booked", day.slice(0, 7) !== month.slice(0, 7) && "is-other", day === today && "is-today"].filter(Boolean).join(" ");
            return (
              <button key={day} type="button" className={look || undefined} aria-pressed={day === arrive || day === leave}
                disabled={!canArrive(day) && !canLeave(day)} onClick={() => pick(day)}
                aria-label={named(day, { weekday: "long", month: "long", day: "numeric" }) + (label && `, ${label.toLowerCase()}`)}>
                <span>{Number(day.slice(8))}</span>{label && <b>{label}</b>}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
