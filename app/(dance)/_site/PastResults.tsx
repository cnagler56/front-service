"use client";

import { useState } from "react";
import { PAST_SOURCES } from "./pages";
import { ordinal, PAST_DIVISIONS, RESULTS, teamName, YEARS } from "./results";
import { usePicks } from "./store";

export default function PastResults() {
  const [division, setDivision] = useState(PAST_DIVISIONS[0]);
  const { picks } = usePicks();
  const finals = YEARS.flatMap((year) => RESULTS.filter((r) => r.year === year && r.division === division));
  const anyPicked = finals.some((f) => f.teams.some(([, id]) => picks.includes(id)));
  const short = finals.filter((f) => f.teams.length < 5);

  return (
    <>
      <p className="quiet">The top five in every dance final from {YEARS.at(-1)} to {YEARS[0]}, with final scores.</p>
      <div className="fields">
        <label className="field">Division
          <select value={division} onChange={(e) => setDivision(e.target.value)}>
            {PAST_DIVISIONS.map((d) => <option key={d}>{d}</option>)}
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
                  <span className="score">{score.toFixed(4)}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {short.map((f) => <p key={f.year} className="quiet">Only {f.teams.length} teams danced in the {f.year} final.</p>)}
      <p className="quiet">Division II wasn&rsquo;t a dance division in these years, so look for those schools under Open.</p>
      <p className="quiet">
        Standings are from Varsity TV:{" "}
        {PAST_SOURCES.map(({ year, href }, i) => <span key={year}>{i > 0 && ", "}<a href={href} target="_blank" rel="noopener">{year}</a></span>)}.
      </p>
    </>
  );
}
