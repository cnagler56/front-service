"use client";

import { useState } from "react";
import { type School } from "./schedule";
import { nearby, STATES } from "./states";
import { usePicks, useSaved, useSport } from "./store";

/** Pick a state to get checkboxes for its schools and every bordering state's, or search by name. */
export default function SchoolPicker() {
  const [state, setState] = useSaved("state");
  const [search, setSearch] = useState("");
  const { picks, set } = usePicks();
  const { sport, guide: { divisionsOf, SCHOOLS } } = useSport();
  const from = (st: string) => SCHOOLS.filter((s) => s.state === st);
  const text = search.trim().toLowerCase();

  const box = (s: School) => (
    <label key={s.id} className="pick">
      <input type="checkbox" checked={picks.includes(s.id)} onChange={(e) => set([s.id], e.target.checked)} />
      <span>{s.name}<small>{divisionsOf(s.id).join(", ")}</small></span>
    </label>
  );

  const found = text ? SCHOOLS.filter((s) => s.name.toLowerCase().includes(text)) : [];
  const groups = state in STATES ? nearby(state).map((st) => ({ st, list: from(st) })) : [];
  const none = groups.filter((g) => !g.list.length).map((g) => STATES[g.st]);

  return (
    <div className="picker">
      <div className="fields">
        <label className="field">
          Choose a state
          <select value={state in STATES ? state : ""} onChange={(e) => { setState(e.target.value); setSearch(""); }}>
            <option value="">Select</option>
            {Object.entries(STATES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="field">
          Or search by school name
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>
      {text ? (
        found.length ? <fieldset><legend>Matching schools</legend><div className="picks">{found.map(box)}</div></fieldset>
          : <p>No {sport} team in the schedule matches &ldquo;{search.trim()}&rdquo;.</p>
      ) : (
        <>
          {groups.filter((g) => g.list.length).map(({ st, list }) => {
            const all = list.every((s) => picks.includes(s.id));
            return (
              <fieldset key={st}>
                <legend>{STATES[st]}</legend>
                {list.length > 1 && (
                  <button type="button" className="link" onClick={() => set(list.map((s) => s.id), !all)}>
                    {all ? "Clear" : "Select"} all {list.length} in {STATES[st]}
                  </button>
                )}
                <div className="picks">{list.map(box)}</div>
              </fieldset>
            );
          })}
          {none.length > 0 && <p className="quiet">No {sport} teams in the schedule from {new Intl.ListFormat("en", { type: "disjunction" }).format(none)}.</p>}
        </>
      )}
    </div>
  );
}
