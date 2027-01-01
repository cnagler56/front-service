"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { PAST, PLAN } from "./pages";
import { at, couldReach, DAYS, FLOOR_NAMES, LENGTH, LINE_UP, MINUTE, school, slotsOf, tightPairs, type Slot } from "./schedule";
import { NOTICES } from "./notices";
import SchoolPicker from "./SchoolPicker";
import { finishesOf, ordinal } from "./results";
import { parseTeams, useNow, usePicks } from "./store";
import { dayName, useTimes, ZonePicker } from "./time";

const names = (ids: string[]) => new Intl.ListFormat("en").format(ids.map((id) => school.get(id)!.name));

/** A day split each time the next routine is in a different building. */
function visits(slots: Slot[]) {
  const out: { floor: string; slots: Slot[]; gap: number | null }[] = [];
  for (const s of slots) {
    const here = out.at(-1);
    if (here?.floor === s.floor) here.slots.push(s);
    else out.push({ floor: s.floor, slots: [s], gap: here ? (s.start - here.slots.at(-1)!.start) / MINUTE : null });
  }
  return out;
}

function length(minutes: number) {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return [h && `${h} hr`, (m || !h) && `${m} min`].filter(Boolean).join(" ");
}

const Venue = ({ floor }: { floor: string }) => <span className="venue" data-floor={floor}>{FLOOR_NAMES[floor]}</span>;

function ShareLink({ picks }: { picks: string[] }) {
  const [copied, setCopied] = useState("");
  const link = `${window.location.origin}${PLAN}?teams=${picks.join(",")}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(link); } catch { setCopied(""); }
  };
  return (
    <div className="share">
      <label className="field">Link to share this plan<input readOnly value={link} onFocus={(e) => e.target.select()} /></label>
      <button type="button" className="button" onClick={copy}>{copied === link ? "Copied" : "Copy link"}</button>
    </div>
  );
}

export default function Plan() {
  const { picks, set } = usePicks();
  const { time, zone } = useTimes();
  const now = useNow();
  const [editing, setEditing] = useState(false);
  const choosing = editing || !picks.length;
  const shared = parseTeams(useSearchParams().get("teams") ?? "").filter((id) => !picks.includes(id));

  const slots = picks.flatMap(slotsOf).sort((a, b) => a.start - b.start);
  const ahead = (start: number) => now === null || start + LENGTH > now;
  const tight = tightPairs(slots.filter((s) => ahead(s.start)));
  const later = couldReach(picks).filter((x) => ahead(x.block.last));
  const divisions = new Set(slots.map((s) => s.division));
  const days = DAYS.map((day) => ({
    day,
    // split into venues before dropping what's over, so the next stop still says to move
    stops: visits(slots.filter((s) => s.day === day))
      .map((v) => ({ ...v, slots: v.slots.filter((s) => ahead(s.start)) }))
      .filter((v) => v.slots.length),
    rounds: later.filter((x) => x.block.day === day),
    notes: NOTICES.filter((n) => n.day === day && n.divisions.some((d) => divisions.has(d)) && ahead(at(n.day, n.time))),
  })).filter((d) => d.stops.length || d.rounds.length || d.notes.length);
  const past = picks.map((id) => ({ id, divisions: finishesOf(id) })).filter((x) => x.divisions.length);
  const done = () => { setEditing(false); window.scrollTo(0, 0); };

  return (
    <>
      {shared.length > 0 && (
        <div className="shared">
          <p><b>This link shares {shared.length} {shared.length === 1 ? "school" : "schools"} you don&rsquo;t have:</b> {names(shared)}</p>
          <button type="button" className="button" onClick={() => set(shared, true)}>Add to my plan</button>
        </div>
      )}
      <div className={choosing ? "plan plan-choosing" : "plan"}>
        {choosing && (
          // the first pick must not close the picker, so any use of it counts as editing
          <section className="plan-pick" onClickCapture={() => setEditing(true)}>
            <h2>Pick your schools</h2>
            <p className="quiet">Choose a state to see its schools and the ones in every state that borders it.</p>
            {picks.length > 0 && (
              <ul className="chosen">
                {picks.map((id) => (
                  <li key={id}>{school.get(id)!.name}<button type="button" className="link" onClick={() => set([id], false)} aria-label={`Remove ${school.get(id)!.name}`}>Remove</button></li>
                ))}
              </ul>
            )}
            <SchoolPicker />
          </section>
        )}
        <section className="plan-days">
          <div className="heading">
            <h2>Your schedule</h2>
            {!choosing && <button type="button" className="button" onClick={() => setEditing(true)}>Change schools</button>}
          </div>
          {!picks.length ? <p>Check some schools and their times will show up here. Your picks stay on this device.</p> : (
            <>
              {!days.length && <p>Everything on your plan is over.</p>}
              {days.map(({ day, stops, rounds, notes }) => (
                  <section key={day} className="plan-day">
                    <h3>{dayName(day)}</h3>
                    {stops.map((v) => (
                    <section key={v.slots[0].id} className="visit" data-floor={v.floor}>
                    <h4>{v.gap !== null && "Move to "}{FLOOR_NAMES[v.floor]}{v.gap !== null && <small>{v.gap ? `${length(v.gap)} after your last team starts` : "Same time as your last team"}</small>}</h4>
                    <ol className="rows">
                      {v.slots.map((s) => {
                        const clash = tight.filter((p) => p.includes(s)).map(([a, b]) => (a === s ? b : a));
                        return (
                          <li key={s.id} className="row">
                            <span className="time">{time(s.start)}</span>
                            <span className="row-main"><b>{school.get(s.school!)!.name}</b></span>
                            <span className="row-what">
                              {s.division} {s.round}<br />Spectator line-up {time(s.start - LINE_UP)}
                            </span>
                            {clash.map((c) => {
                              const gap = Math.abs(c.start - s.start) / MINUTE;
                              return <span key={c.id} className="clash">{gap ? `Only ${gap} ${gap === 1 ? "minute" : "minutes"} from` : "Same time as"} {school.get(c.school!)!.name} at {FLOOR_NAMES[c.floor]}</span>;
                            })}
                          </li>
                        );
                      })}
                    </ol>
                    </section>
                    ))}
                    {rounds.length > 0 && (
                      <>
                        <h4>If they advance</h4>
                        <ol className="rows">
                          {rounds.map(({ block: b, schools }) => (
                            <li key={b.division + b.round} className="row row-open">
                              <span className="time">{time(b.start)}</span>
                              <span className="row-main">{b.division} {b.round}, until {time(b.last)}</span>
                              <span className="row-what"><Venue floor={b.floor} />{names(schools)}</span>
                            </li>
                          ))}
                        </ol>
                      </>
                    )}
                    {notes.length > 0 && (
                      <>
                        <h4>Announcements and awards</h4>
                        <ol className="rows">
                          {notes.toSorted((a, b) => at(a.day, a.time) - at(b.day, b.time)).map((n) => (
                            <li key={n.time + n.text} className="row row-note">
                              <span className="time">{time(at(n.day, n.time))}</span>
                              <span className="row-main">{n.text}</span>
                              <span className="row-what"><Venue floor={n.floor} /></span>
                            </li>
                          ))}
                        </ol>
                      </>
                    )}
                  </section>
              ))}
              <p className="quiet">Times are {zone}. Schools on different floors less than 20 minutes apart are marked, since you may not make both.</p>
              <ZonePicker />
              <ShareLink picks={picks} />
              {past.length > 0 && (
                <section className="past">
                  <h2>Past top-five finishes</h2>
                  {past.map(({ id, divisions: list }) => (
                    <div key={id}>
                      <h3>{school.get(id)!.name}</h3>
                      <ul>
                        {list.map((d) => (
                          <li key={d.division}><b>{d.division}</b>{d.finishes.map((f) => `${ordinal(f.place)} in ${f.year}`).join(", ")}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <p><Link href={PAST}>See all past results</Link></p>
                </section>
              )}
            </>
          )}
        </section>
      </div>
      {choosing && picks.length > 0 && (
        <div className="done"><button type="button" className="button" onClick={done}>Show my schedule ({picks.length} {picks.length === 1 ? "school" : "schools"})</button></div>
      )}
    </>
  );
}
