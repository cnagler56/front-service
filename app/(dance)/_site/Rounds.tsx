"use client";

import { useState } from "react";
import { type Block, type Filled, FLOOR_NAMES, GUIDES, inBlock, NO_TEAM, school } from "./schedule";
import { keepRounds, useFilled, useNow, useSport } from "./store";
import { useJob } from "./teamCode";
import { useTimes, weekday } from "./time";

/** What's been entered for a round but maybe not saved. Everyone: the spots left empty won't be used. */
type Draft = { teams: string[]; everyone: boolean };
const keyOf = (b: Block) => `${b.day}|${b.floor}|${b.division}|${b.round}`;
const nameOf = (id: string) => school.get(id)?.name ?? id;

/** Fill in who made a round: tap the schools in the order they compete. */
export default function Rounds({ save }: { save: (spots: Filled) => Promise<Filled> }) {
  const { sport, guide } = useSport();
  const { time, zone } = useTimes();
  const now = useNow() ?? 0;
  const filled = useFilled();
  const [chosen, setChosen] = useState("");
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [spot, setSpot] = useState<number | null>(null);
  const [saved, setSaved] = useState("");
  const { busy, error, run } = useJob();

  const printed = GUIDES[sport];
  const rounds = printed.BLOCKS.filter((b) => b.open).sort((a, b) => a.start - b.start).map((block) => {
    const slots = printed.SLOTS.filter((s) => inBlock(s, block) && !s.school);
    return { block, key: keyOf(block), slots, known: slots.filter((s) => filled[s.id]).length };
  });
  const round = rounds.find((r) => r.key === chosen) ?? rounds.find((r) => r.known < r.slots.length && r.block.last > now) ?? rounds[0];
  const { block, key, slots } = round;

  const stored: Draft = { teams: slots.map((s) => (filled[s.id] === NO_TEAM ? "" : filled[s.id] ?? "")), everyone: slots.some((s) => filled[s.id] === NO_TEAM) };
  const { teams, everyone } = drafts[key] ?? stored;
  const changed = JSON.stringify(drafts[key] ?? stored) !== JSON.stringify(stored);
  const edit = (d: Partial<Draft>) => { setDrafts({ ...drafts, [key]: { teams, everyone, ...d } }); setSaved(""); };
  const open = teams.indexOf("");
  const next = spot !== null && !teams[spot] ? spot : open;

  // a school with two entries in the round before can take two spots
  const before = guide.contenders(block);
  const inDivision = printed.SLOTS.filter((s) => s.division === block.division).flatMap((s) => s.school ?? []);
  const count = (list: string[], id: string) => list.filter((x) => x === id).length;
  const left = (list: string[]) => [...new Set(list)].filter((id) => count(teams, id) < Math.max(1, count(list, id))).sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  const choices = left(before);
  const others = left(inDivision.filter((id) => !before.includes(id)));

  const choose = (k: string) => { setChosen(k); setSpot(null); setSaved(""); };
  const put = (id: string) => { edit({ teams: teams.with(next, id) }); setSpot(null); };
  const empty = (i: number) => { edit({ teams: teams.with(i, "") }); setSpot(i); };
  /** Makes room for a team that was missed, using up the next empty spot. */
  const insert = (i: number) => { const gap = teams.indexOf("", i); edit({ teams: teams.toSpliced(gap, 1).toSpliced(i, 0, "") }); setSpot(i); };
  const submit = () => run(async () => {
    keepRounds(await save(Object.fromEntries(slots.map((s, i) => [s.id, teams[i] || (everyone ? NO_TEAM : "")]))));
    setDrafts(({ [key]: _, ...rest }) => rest); // eslint-disable-line @typescript-eslint/no-unused-vars
    setChosen(key); // stay here instead of moving on to the next unfinished round
    setSaved("Saved. It's on the schedule now.");
  });
  const buttons = (ids: string[]) => <div className="round-schools">{ids.map((id) => <button key={id} type="button" onClick={() => put(id)}>{nameOf(id)}</button>)}</div>;

  return (
    <div className="round">
      <label className="field field-wide">Round ({sport})
        <select value={key} onChange={(e) => choose(e.target.value)}>
          {rounds.map((r) => (
            <option key={r.key} value={r.key}>{weekday(r.block.day)} {time(r.block.start)}: {r.block.division} {r.block.round} ({r.known === r.slots.length ? "done" : `${r.known} of ${r.slots.length}`})</option>
          ))}
        </select>
      </label>
      <p className="quiet">{FLOOR_NAMES[block.floor]}. Tap the schools in the order they compete. Nothing shows on the site until you save. Times are {zone}.</p>

      <div className="round-cols">
        <section>
          <h3 className="round-next">{next < 0 ? "Every spot is filled" : `Spot ${next + 1} of ${slots.length}, ${time(slots[next].start)}`}</h3>
          {next >= 0 && (
            <>
              {buttons(choices)}
              {others.length > 0 && <><p className="quiet">Also in this division, but not in the round before:</p>{buttons(others)}</>}
            </>
          )}
        </section>
        <section>
          <h3>Order</h3>
          <ol>
            {slots.map((s, i) => (
              <li key={s.id} className={i === next ? "round-spot round-spot-next" : "round-spot"}>
                <span className="time">{time(s.start)}</span>
                <span>{teams[i] ? nameOf(teams[i]) : everyone ? "Not used" : "Empty"}</span>
                <span className="actions">
                  {teams[i] ? (
                    <>
                      {teams.indexOf("", i) > i && <button type="button" className="link" onClick={() => insert(i)} aria-label={`Insert a school before ${nameOf(teams[i])}`}>Insert</button>}
                      <button type="button" className="link" onClick={() => empty(i)} aria-label={`Remove ${nameOf(teams[i])}`}>Remove</button>
                    </>
                  ) : i !== next && <button type="button" className="link" onClick={() => setSpot(i)} aria-label={`Fill the ${time(s.start)} spot next`}>Fill next</button>}
                </span>
              </li>
            ))}
          </ol>
          {open >= 0 && <label className="check"><input type="checkbox" checked={everyone} onChange={(e) => edit({ everyone: e.target.checked })} />That&rsquo;s everyone. Hide the empty spots.</label>}
        </section>
      </div>

      <div className="done round-save">
        <p role="alert" className="error">{error}</p>
        <p role="status">{changed ? "Not saved yet." : saved}</p>
        <button type="button" className="button" disabled={busy || !changed} onClick={submit}>Save round</button>
      </div>
    </div>
  );
}
