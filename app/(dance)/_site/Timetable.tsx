"use client";

import { useState } from "react";
import OtherTeamBox, { SportTag } from "./OtherTeam";
import { at, DAYS, FLOOR_NAMES, FLOORS as ALL_FLOORS, school, type Slot } from "./schedule";
import { type Notice } from "./notices";
import { nearby, STATES } from "./states";
import { useNow, useOtherTeam, usePicks, useSport } from "./store";
import { dayName, useTimes, weekday, ZonePicker } from "./time";

type Row = { key: string; start: number; slot?: Slot; until?: number; spots?: number; note?: string };

/** One floor's day in order. Spots without a team yet become a single line per round. */
function rowsFor(slots: Slot[], notes: Notice[]): Row[] {
  const rows: Row[] = [];
  const open = new Map<string, Row>();
  for (const s of slots) {
    if (s.school) { rows.push({ key: s.id, start: s.start, slot: s }); continue; }
    const round = s.division + s.round;
    const row = open.get(round);
    if (row) { row.until = s.start; row.spots!++; continue; }
    const first = { key: s.id, start: s.start, slot: s, until: s.start, spots: 1 };
    open.set(round, first);
    rows.push(first);
  }
  for (const n of notes) rows.push({ key: n.time + n.text, start: at(n.day, n.time), note: n.text });
  return rows.sort((a, b) => a.start - b.start);
}

/** Starts over when the sport changes, and once saved schools can be read, which is only in the browser. */
export default function Timetable() {
  const ready = useNow() !== null;
  return <Table key={useSport().sport + ready} />;
}

function Table() {
  const now = useNow();
  const { picks, set } = usePicks();
  const { DIVISIONS, FLOORS, NOTICES, SLOTS, has } = useSport().guide;
  const other = useOtherTeam();
  const { time, zone } = useTimes();
  const [chosenDay, setDay] = useState("");
  const [floor, setFloor] = useState("");
  const [division, setDivision] = useState("");
  const [state, setState] = useState("");
  const [search, setSearch] = useState("");
  // on for anyone who arrives with schools picked; ticking a first school here doesn't hide the rest
  const [mine, setMine] = useState(picks.some(has) || other.on);

  const isMine = (s: Slot) => other.slots.includes(s) || Boolean(s.school && picks.includes(s.school));
  const today = now === null ? "" : new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(now);
  const list = mine ? [...SLOTS, ...other.slots].sort((a, b) => a.start - b.start) : SLOTS;
  const ourFirst = mine ? list.find((s) => isMine(s))?.day : undefined;
  const day = chosenDay || (DAYS.includes(today) ? today : ourFirst ?? DAYS[0]);
  const text = search.trim().toLowerCase();
  const states = state ? nearby(state) : [];
  const bySchool = Boolean(text || state || mine); // open spots and announcements belong to no school

  const match = (s: Slot) => {
    if ((floor && s.floor !== floor) || (division && s.division !== division)) return false;
    if (!bySchool) return true;
    if (!s.school) return false;
    const { name, state: from } = school.get(s.school)!;
    return (!text || name.toLowerCase().includes(text)) && (!state || states.includes(from)) && (!mine || isMine(s));
  };
  const matches = list.filter(match);
  const shown = ALL_FLOORS.map((f) => ({
    floor: f,
    rows: rowsFor(
      matches.filter((s) => s.day === day && s.floor === f),
      bySchool ? [] : NOTICES.filter((n) => n.day === day && n.floor === f && (!floor || f === floor) && (!division || n.divisions.includes(division))),
    ),
  })).filter((x) => x.rows.length);
  const elsewhere = DAYS.filter((d) => d !== day && matches.some((s) => s.day === d));
  const filtered = floor || division || bySchool;
  const clear = () => { setFloor(""); setDivision(""); setState(""); setSearch(""); setMine(false); };

  return (
    <>
      <div className="days" role="group" aria-label="Day">
        {DAYS.map((d) => <button key={d} type="button" aria-pressed={d === day} onClick={() => setDay(d)}>{weekday(d)}<small>Jan {Number(d.slice(-2))}</small></button>)}
      </div>
      <div className="fields">
        <label className="field">Floor
          <select value={floor} onChange={(e) => setFloor(e.target.value)}>
            <option value="">All floors</option>
            {FLOORS.map((f) => <option key={f} value={f}>{FLOOR_NAMES[f]}</option>)}
          </select>
        </label>
        <label className="field">Division
          <select value={division} onChange={(e) => setDivision(e.target.value)}>
            <option value="">All divisions</option>
            {DIVISIONS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </label>
        <label className="field">State and its neighbors
          <select value={state} onChange={(e) => { setState(e.target.value); setMine(false); }}>
            <option value="">All states</option>
            {Object.entries(STATES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="field">School name
          <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setMine(false); }} />
        </label>
        <ZonePicker />
        <label className="check"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} />Only my schools</label>
        {mine && <OtherTeamBox other={other} />}
        {filtered && <button type="button" className="link" onClick={clear}>Clear filters</button>}
      </div>

      <h2>{dayName(day)}</h2>
      <p className="quiet">Times are {zone}. Check the box beside a school to put it in your plan.</p>
      {!shown.length && (
        <p>
          {mine && !picks.length && !other.on ? "You haven't picked any schools yet." : "Nothing matches on this day."}
          {elsewhere.length > 0 && <> There are matches on {new Intl.ListFormat("en").format(elsewhere.map(weekday))}.</>}
          {mine && <> <button type="button" className="link" onClick={() => setMine(false)}>Show all schools</button></>}
        </p>
      )}
      {shown.map(({ floor: f, rows }) => (
        <section key={f} className="floor" data-floor={f}>
          <h3>{FLOOR_NAMES[f]}</h3>
          <ol className="rows">
            {rows.map(({ key, start, slot, until, spots, note }) => (
              <li key={key} className={note ? "row row-note" : spots ? "row row-open" : other.slots.includes(slot!) ? "row row-other" : "row"}>
                <span className="time">{time(start)}{slot && other.slots.includes(slot) && <SportTag sport={other.sport} />}</span>
                {note ? <span className="row-main">{note}</span> : slot!.school ? (
                  <label className="row-main">
                    <input type="checkbox" checked={other.slots.includes(slot!) || picks.includes(slot!.school)} onChange={(e) => other.slots.includes(slot!) ? other.setOn(false) : set([slot!.school!], e.target.checked)} />
                    <b>{school.get(slot!.school)!.name}</b>
                  </label>
                ) : <span className="row-main">{spots} {spots === 1 ? "spot" : "spots"}, until {time(until!)}. Teams to be announced.</span>}
                {!note && <span className="row-what">{slot!.division} {slot!.round}{slot!.group && `, group ${slot!.group}`}</span>}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}
