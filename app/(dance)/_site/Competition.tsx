"use client";

import { COMPETITION } from "./pages";
import { ordinal, PAST_RESULTS, teamName } from "./results";
import { FLOOR_NAMES, school } from "./schedule";
import { useSport } from "./store";
import TeamPage from "./TeamPage";
import { useTimes, weekday } from "./time";

/** Every team in one division in the order they compete, and what comes after. */
function Division({ name, mine }: { name: string; mine: string }) {
  const { time, zone } = useTimes();
  const { sport, guide: { BLOCKS, SLOTS } } = useSport();
  const named = SLOTS.filter((s) => s.division === name && s.school);
  const rounds = [...new Set(named.map((s) => `${s.day}|${s.floor}|${s.round}|${s.group}`))];
  const later = BLOCKS.filter((b) => b.division === name && b.open);
  const last = PAST_RESULTS[sport].RESULTS.filter((r) => r.division === name).sort((a, b) => b.year - a.year)[0];
  const teams = new Set(named.map((s) => s.school)).size;

  return (
    <section className="rivals">
      <h2>{name}</h2>
      <p>
        {teams === 1 ? "You're the only school in this division." : `${teams} schools, yours included.`}
        {later.map((b) => <span key={b.round}> {b.round}: {b.spots} {b.spots === 1 ? "spot" : "spots"}, {weekday(b.day)} from {time(b.start)} at {FLOOR_NAMES[b.floor]}.</span>)}
      </p>
      <div className="orders">
        {rounds.map((key) => {
          const list = named.filter((s) => `${s.day}|${s.floor}|${s.round}|${s.group}` === key);
          const { day, floor, round, group } = list[0];
          return (
            <div key={key} data-floor={floor}>
              <h3>{round || "Order"}{group && `, group ${group}`}<small>{weekday(day)}, {FLOOR_NAMES[floor]}</small></h3>
              <ol>
                {list.map((s) => (
                  <li key={s.id} className={s.school === mine ? "final final-mine" : "final"}>
                    <span className="time">{time(s.start)}</span><span>{school.get(s.school!)!.name}</span>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
        {last && (
          <div>
            <h3>Top five in {last.year}<small>Finals</small></h3>
            <ol>
              {last.teams.map(([place, id, score]) => (
                <li key={id} className={id === mine ? "final final-mine" : "final"}>
                  <span className="time">{ordinal(place)}</span><span>{teamName(id)}</span><span className="score">{score}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <p className="quiet">Times are {zone}.</p>
    </section>
  );
}

export default function Competition() {
  const { divisionsOf } = useSport().guide;
  return (
    <TeamPage here={COMPETITION}>
      {(team) => divisionsOf(team.id).map((d) => <Division key={d} name={d} mine={team.id} />)}
    </TeamPage>
  );
}
