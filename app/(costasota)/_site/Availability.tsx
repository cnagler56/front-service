"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { addDays, nightsBetween, overlaps, type Booking, type Stay } from "./booked";
import DayNotes from "./DayNotes";
import OwnerPanel from "./OwnerPanel";
import { ownerView, type OwnerView } from "./ownerActions";
import { HOSTS } from "./owners";
import { CONTACT } from "./pages";
import { useOwnerRole } from "./role";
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

/**
 * One month filling the screen, controls on the left. Guests pick the days they want to ask about. Signed-in
 * owners pick days the same way to mark them booked, and can click a booking to see or remove it.
 */
export default function Availability({ booked }: { booked: Stay[] | null }) {
  const { arrive, leave, change } = useTrip();
  const today = useToday();
  const [ahead, setAhead] = useState(0);
  const role = useOwnerRole();
  const [owner, setOwner] = useState<OwnerView | null>(null);
  const [selected, setSelected] = useState<Booking | "feed" | null>(null);
  const [noteDay, setNoteDay] = useState("");
  useEffect(() => {
    if (role) ownerView().then(setOwner, () => setOwner(null));
  }, [role]);
  if (!today) return <section className="avail"><h1>Availability</h1></section>;

  const stays = owner ? [...owner.marked, ...owner.feeds] : booked ?? [];
  const month = firstOfMonth(today, ahead);
  const gridStart = addDays(month, -new Date(month).getUTCDay());
  const choosingLeave = !!arrive && !leave;
  const canLeave = (day: string) => choosingLeave && day > arrive && !overlaps(stays, arrive, day);
  const canArrive = (day: string) => day >= today && !overlaps(stays, day, addDays(day, 1));
  const nights = arrive && leave > arrive ? nightsBetween(arrive, leave) : 0;
  const canNote = !!owner && owner.ready && HOSTS.includes(owner.me);
  const notesOn = (day: string) => owner?.notes.filter((n) => n.day === day) ?? [];
  const clear = () => { setSelected(null); setNoteDay(""); change({ arrive: "", leave: "" }); };
  const pick = (day: string) => {
    if (canLeave(day)) { setNoteDay(day); return change({ leave: day }); }
    if (canArrive(day)) { setSelected(null); setNoteDay(day); return change({ arrive: day, leave: "" }); }
    clear(); // only owners can click a booked day, or a past one with a note
    setNoteDay(day);
    if (overlaps(stays, day, addDays(day, 1))) setSelected(owner?.marked.find((b) => b.start <= day && b.end > day) ?? "feed");
  };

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
          {(owner || booked) && <li><i className="is-booked" />Booked</li>}
          <li><i className="is-stay" />Your dates</li>
        </ul>
        {!owner && !booked && <p>Bookings aren&rsquo;t on this calendar yet. Pick the dates you want and we&rsquo;ll write back to say if the house is open.</p>}
        {!owner && booked && <p>We&rsquo;ll confirm your dates when you write.</p>}
      </div>

      <div className="avail-stay">
        {owner ? <>
          <OwnerPanel key={`${arrive}${leave}${selected === "feed" ? "feed" : selected?.id}`} ready={owner.ready} notes={canNote} arrive={arrive} leave={leave}
            selected={selected} say={short} onClear={clear} onSaved={(marked) => { setOwner({ ...owner, marked }); clear(); }} />
          {canNote && noteDay && <DayNotes key={noteDay} day={noteDay} said={short(noteDay)} notes={notesOn(noteDay)} me={owner.me} onSaved={(notes) => {
            setOwner({ ...owner, notes });
            if (choosingLeave) change({ arrive: "" }); // they were writing a note, not starting a booking
          }} />}
        </> : <>
        <p aria-live="polite">
          {nights ? <><b>{short(arrive)} to {short(leave)}</b><br />{nights} {nights === 1 ? "night" : "nights"}</>
            : choosingLeave ? <><b>Arriving {short(arrive)}</b><br />Now pick the day you leave.</>
            : "Pick the day you arrive."}
        </p>
        {nights > 0 && <Link className="button" href={CONTACT}>Ask about these dates</Link>}
        {arrive && <button type="button" onClick={() => change({ arrive: "", leave: "" })}>Clear dates</button>}
        </>}
      </div>

      <div className="avail-month">
        <div className="avail-heads" aria-hidden="true">{WEEKDAYS.map((d) => <span key={d}>{d}</span>)}</div>
        <div className="avail-days">
          {Array.from({ length: 42 }, (_, i) => {
            const day = addDays(gridStart, i);
            const taken = day >= today && overlaps(stays, day, addDays(day, 1));
            const chosen = !!selected && selected !== "feed" && selected.start <= day && selected.end > day;
            const inStay = day === arrive || (!!leave && day > arrive && day <= leave);
            const label = day === arrive ? "Arrive" : day === leave ? "Leave" : taken ? "Booked" : "";
            const notes = notesOn(day);
            const guest = owner?.marked.find((b) => b.start <= day && b.end > day)?.note;
            const look = [inStay ? "is-stay" : taken && "is-booked", chosen && "is-chosen", day.slice(0, 7) !== month.slice(0, 7) && "is-other", day === today && "is-today", day === noteDay && "is-noted"].filter(Boolean).join(" ");
            return (
              <button key={day} type="button" className={look || undefined} aria-pressed={day === arrive || day === leave}
                disabled={!canArrive(day) && !canLeave(day) && !(owner && taken) && !notes.length} onClick={() => pick(day)}
                aria-label={named(day, { weekday: "long", month: "long", day: "numeric" }) + (label && `, ${label.toLowerCase()}`) + (guest ? `, ${guest}` : "") + (notes.length ? `, ${notes.length === 1 ? "1 note" : `${notes.length} notes`}` : "")}>
                <span>{Number(day.slice(8))}</span>{label && <b>{label}</b>}
                {guest && <em>{guest}</em>}
                {notes.length > 0 && <em>{notes.length === 1 ? notes[0].text : `${notes.length} notes`}</em>}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
