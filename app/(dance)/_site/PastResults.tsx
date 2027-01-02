"use client";

import { useState } from "react";
import { PAST_SOURCES } from "./pages";
import { ordinal, PAST_RESULTS, teamName } from "./results";
import { usePicks, useSport } from "./store";

export default function PastResults() {
  return <Past key={useSport().sport} />;
}

function Past() {
  const { sport } = useSport();
  const { DIVISIONS, RESULTS, YEARS } = PAST_RESULTS[sport];
  const [division, setDivision] = useState(DIVISIONS[0]);
  const { picks } = usePicks();
  const finals = YEARS.flatMap((year) => RESULTS.filter((r) => r.year === year && r.division === division));
  const places = Math.max(...finals.flatMap((f) => f.teams.map((t) => String(t[2]).split(".")[1]?.length ?? 0)));
  const anyPicked = finals.some((f) => f.teams.some(([, id]) => picks.includes(id)));
  const short = finals.filter((f) => f.teams.length < 5);

  return (
    <>
      <p className="quiet">The top five in every {sport} final from {YEARS.at(-1)} to {YEARS[0]}, with final scores.</p>
      <div className="fields">
        <label className="field">Division
          <select value={division} onChange={(e) => setDivision(e.target.value)}>
            {DIVISIONS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </label>
      </div>
      {anyPicked && <p className="quiet">Schools in your plan are highlighted.</p>}
      <div className="finals">
        {finals.map(({ year, teams }) => (
          <section key={year}>
            <h2>{year}</h2>
            <ol>
              {teams.map(([place, id, score]) => (
                <li key={id} className={picks.includes(id) ? "final final-mine" : "final"}>
                  <span className="time">{ordinal(place)}</span>
                  <span>{teamName(id)}</span>
                  <span className="score">{score.toFixed(places)}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {short.map((f) => <p key={f.year} className="quiet">Varsity TV has final scores for only {f.teams.length} teams in {f.year}.</p>)}
      {sport === "dance" && <p className="quiet">Division II wasn&rsquo;t a dance division in these years, so look for those schools under Open.</p>}
      {sport === "cheer" && <p className="quiet">Varsity TV lists no Division I Game Day before 2025, so look for those schools under Open or Small Coed Game Day. Partner stunt, group stunt and mascot finals aren&rsquo;t included.</p>}
      <p className="quiet">
        Standings are from Varsity TV:{" "}
        {PAST_SOURCES[sport].map(({ year, href }, i) => <span key={year}>{i > 0 && ", "}<a href={href} target="_blank" rel="noopener">{year}</a></span>)}.
      </p>
    </>
  );
}
