"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import Days, { names } from "./Days";
import OtherTeamBox from "./OtherTeam";
import { GOING } from "./pages";
import { school } from "./schedule";
import SchoolPicker from "./SchoolPicker";
import ShareLink from "./ShareLink";
import { parseTeams, useOtherTeam, usePicks, useSport } from "./store";
import { useTimes, ZonePicker } from "./time";

export default function Plan() {
  const { picks, set } = usePicks();
  const { zone } = useTimes();
  const { sport, guide } = useSport();
  const other = useOtherTeam();
  const here = picks.filter(guide.has);
  const away = picks.filter((id) => !guide.has(id));
  const [editing, setEditing] = useState(false);
  const choosing = editing || !picks.length;
  const shared = parseTeams(useSearchParams().get("teams") ?? "").filter((id) => !picks.includes(id));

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
            <h2>Pick your {sport} schools</h2>
            <p className="quiet">Choose a state to see its schools and the ones in every state that borders it. Dance and cheer each keep their own list.</p>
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
              {away.length > 0 && <p className="quiet">Not in the {sport} schedule: {names(away)}.</p>}
              <OtherTeamBox other={other} />
              {(here.length > 0 || other.on) && <Days ids={here} other={other} />}
              <p className="quiet">Times are {zone}.</p>
              <ZonePicker />
              <ShareLink picks={picks} />
              <p><Link href={`${GOING}#phone`}>Put this on your home screen</Link> and it opens even with no signal.</p>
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
