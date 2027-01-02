"use client";

import { at, DAYS, FLOOR_NAMES, LENGTH, LINE_UP, MINUTE, school, tightPairs, type Slot } from "./schedule";
import { useNow, useSport } from "./store";
import { dayName, useTimes } from "./time";

export const names = (ids: string[]) => new Intl.ListFormat("en").format(ids.map((id) => school.get(id)!.name));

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

export const Venue = ({ floor }: { floor: string }) => <span className="venue" data-floor={floor}>{FLOOR_NAMES[floor]}</span>;

/** What's still to come for these schools, day by day and building by building. Solo: one team's own page. */
export default function Days({ ids, solo = false }: { ids: string[]; solo?: boolean }) {
  const { time } = useTimes();
  const now = useNow();
  const { NOTICES, couldReach, slotsOf } = useSport().guide;
  const slots = ids.flatMap(slotsOf).sort((a, b) => a.start - b.start);
  const ahead = (start: number) => now === null || start + LENGTH > now;
  const tight = tightPairs(slots.filter((s) => ahead(s.start)));
  const later = couldReach(ids).filter((x) => ahead(x.block.last));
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

  return (
    <>
      {!days.length && <p>{solo ? "All of your team's times are over." : "Everything on your plan is over."}</p>}
      {days.map(({ day, stops, rounds, notes }) => (
          <section key={day} className="plan-day">
            <h3>{dayName(day)}</h3>
            {stops.map((v) => (
            <section key={v.slots[0].id} className="visit" data-floor={v.floor}>
            <h4>{v.gap !== null && "Move to "}{FLOOR_NAMES[v.floor]}{v.gap !== null && <small>{v.gap ? `${length(v.gap)} after your last ${solo ? "routine" : "team"} starts` : `Same time as your last ${solo ? "routine" : "team"}`}</small>}</h4>
            <ol className="rows">
              {v.slots.map((s) => {
                const clash = tight.filter((p) => p.includes(s)).map(([a, b]) => (a === s ? b : a));
                return (
                  <li key={s.id} className="row">
                    <span className="time">{time(s.start)}</span>
                    <span className="row-main"><b>{solo ? `${s.division} ${s.round}` : school.get(s.school!)!.name}</b></span>
                    <span className="row-what">
                      {!solo && <>{s.division} {s.round}<br /></>}Spectator line-up {time(s.start - LINE_UP)}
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
                <h4>{solo ? "If you advance" : "If they advance"}</h4>
                <ol className="rows">
                  {rounds.map(({ block: b, schools }) => (
                    <li key={b.division + b.round} className="row row-open">
                      <span className="time">{time(b.start)}</span>
                      <span className="row-main">{b.division} {b.round}, until {time(b.last)}</span>
                      <span className="row-what"><Venue floor={b.floor} />{!solo && names(schools)}</span>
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
    </>
  );
}
