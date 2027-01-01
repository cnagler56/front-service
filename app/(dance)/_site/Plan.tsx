"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PLAN } from "./pages";
import { at, couldReach, DAYS, FLOOR_NAMES, LINE_UP, MINUTE, school, slotsOf, tightPairs } from "./schedule";
import { NOTICES } from "./notices";
import SchoolPicker from "./SchoolPicker";
import { parseTeams, usePicks } from "./store";
import { dayName, useTimes, ZonePicker } from "./time";

const names = (ids: string[]) => new Intl.ListFormat("en").format(ids.map((id) => school.get(id)!.name));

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
  const shared = parseTeams(useSearchParams().get("teams") ?? "").filter((id) => !picks.includes(id));

  const slots = picks.flatMap(slotsOf).sort((a, b) => a.start - b.start);
  const tight = tightPairs(slots);
  const later = couldReach(picks);
  const divisions = new Set(slots.map((s) => s.division));

  return (
    <>
      {shared.length > 0 && (
        <div className="shared">
          <p><b>This link shares {shared.length} {shared.length === 1 ? "school" : "schools"} you don&rsquo;t have:</b> {names(shared)}</p>
          <button type="button" className="button" onClick={() => set(shared, true)}>Add to my plan</button>
        </div>
      )}
      <div className="plan">
        <section className="plan-pick">
          <h2>Pick your schools</h2>
          <p className="quiet">Choose a state to see its schools and the ones in every state that borders it.</p>
          <SchoolPicker />
        </section>
        <section className="plan-days">
          <h2>Your schedule</h2>
          {!picks.length ? <p>Check some schools and their times will show up here. Your picks stay on this device.</p> : (
            <>
              <ul className="chosen">
                {picks.map((id) => (
                  <li key={id}>{school.get(id)!.name}<button type="button" className="link" onClick={() => set([id], false)} aria-label={`Remove ${school.get(id)!.name}`}>Remove</button></li>
                ))}
              </ul>
              <ZonePicker />
              {DAYS.map((day) => {
                const today = slots.filter((s) => s.day === day);
                const rounds = later.filter((x) => x.block.day === day);
                const notes = NOTICES.filter((n) => n.day === day && n.divisions.some((d) => divisions.has(d)));
                if (!today.length && !rounds.length) return null;
                return (
                  <section key={day} className="plan-day">
                    <h3>{dayName(day)}</h3>
                    <ol className="rows">
                      {today.map((s) => {
                        const clash = tight.filter((p) => p.includes(s)).map(([a, b]) => (a === s ? b : a));
                        return (
                          <li key={s.id} className="row">
                            <span className="time">{time(s.start)}</span>
                            <span className="row-main"><b>{school.get(s.school!)!.name}</b></span>
                            <span className="row-what">
                              {s.division} {s.round}<br />{FLOOR_NAMES[s.floor]}<br />Spectator line-up {time(s.start - LINE_UP)}
                            </span>
                            {clash.map((c) => {
                              const gap = Math.abs(c.start - s.start) / MINUTE;
                              return <span key={c.id} className="clash">{gap ? `Only ${gap} ${gap === 1 ? "minute" : "minutes"} from` : "Same time as"} {school.get(c.school!)!.name} at {FLOOR_NAMES[c.floor]}</span>;
                            })}
                          </li>
                        );
                      })}
                    </ol>
                    {rounds.length > 0 && (
                      <>
                        <h4>If they advance</h4>
                        <ol className="rows">
                          {rounds.map(({ block: b, schools }) => (
                            <li key={b.division + b.round} className="row row-open">
                              <span className="time">{time(b.start)}</span>
                              <span className="row-main">{b.division} {b.round}, until {time(b.last)}</span>
                              <span className="row-what">{FLOOR_NAMES[b.floor]}<br />{names(schools)}</span>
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
                              <span className="row-what">{FLOOR_NAMES[n.floor]}</span>
                            </li>
                          ))}
                        </ol>
                      </>
                    )}
                  </section>
                );
              })}
              <p className="quiet">Times are {zone}. Schools on different floors less than 20 minutes apart are marked, since you may not make both.</p>
              <ShareLink picks={picks} />
            </>
          )}
        </section>
      </div>
    </>
  );
}
