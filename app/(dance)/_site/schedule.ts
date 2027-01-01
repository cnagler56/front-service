import { NOTICES } from "./notices";
import sessions from "./schedule.json";
import schoolList from "./schools.json";

/** Everything is stored in Orlando time (Eastern, UTC-5 in January) and kept here as a moment in time. */
export const at = (day: string, time: string) => Date.parse(`${day}T${time}:00-05:00`);

export const MINUTE = 60_000;
/** A performance is over well within this, even at the end of a block. */
export const LENGTH = 6 * MINUTE;
/** In the official order, spectators line up this long before every performance. */
export const LINE_UP = 15 * MINUTE;
/** Two picks on different floors closer than this get a warning. */
export const TIGHT = 20 * MINUTE;

export type School = { id: string; name: string; state: string };
export type Slot = { id: string; start: number; day: string; floor: string; division: string; round: string; group: string; school: string | null };
/** One round of one division. */
export type Block = { day: string; floor: string; division: string; round: string; start: number; last: number; spots: number; open: boolean };

export const DAYS = ["2027-01-15", "2027-01-16", "2027-01-17"];
export const FLOORS = ["Arena South", "Field House", "Athletic Center"];
export const FLOOR_NAMES: Record<string, string> = {
  "Arena South": "AdventHealth Arena South (Red)",
  "Field House": "State Farm Field House",
  "Athletic Center": "Athletic Center",
};

export const SCHOOLS: School[] = [...schoolList].sort((a, b) => a.name.localeCompare(b.name));
export const school = new Map(SCHOOLS.map((s) => [s.id, s]));

export const SLOTS: Slot[] = sessions
  .flatMap(({ day, floor, rows }) =>
    rows.map(([time, division, round, team]) => {
      const [name, group = ""] = (round ?? "").split(" ");
      return { id: `${day}-${floor}-${time}`, start: at(day, time!), day, floor, division: division!, round: name, group, school: team };
    }),
  )
  .sort((a, b) => a.start - b.start);

export const DIVISIONS = [...new Set(SLOTS.map((s) => s.division))].sort(
  (a, b) => rank(a) - rank(b) || a.localeCompare(b),
);
function rank(division: string) {
  return ["Division IA", "Division I ", "Division II ", "Open", "World Cup"].findIndex((p) => division.startsWith(p));
}

export const BLOCKS: Block[] = [];
for (const s of SLOTS) {
  const b = BLOCKS.find((x) => x.day === s.day && x.floor === s.floor && x.division === s.division && x.round === s.round);
  if (b) { b.last = s.start; b.spots++; }
  else BLOCKS.push({ day: s.day, floor: s.floor, division: s.division, round: s.round, start: s.start, last: s.start, spots: 1, open: !s.school });
}

export const slotsOf = (id: string) => SLOTS.filter((s) => s.school === id);
export const divisionsOf = (id: string) => [...new Set(slotsOf(id).map((s) => s.division))];

/** Rounds these schools could still reach, with who is in the running for each. */
export function couldReach(ids: string[]) {
  return BLOCKS.filter((b) => b.open)
    .map((block) => ({ block, schools: ids.filter((id) => divisionsOf(id).includes(block.division)) }))
    .filter((x) => x.schools.length);
}

/** Pairs on different floors that start too close together to be sure of seeing both. */
export function tightPairs(slots: Slot[]): [Slot, Slot][] {
  return slots.flatMap((a, i) =>
    slots.slice(i + 1).filter((b) => b.start - a.start < TIGHT && b.floor !== a.floor).map((b): [Slot, Slot] => [a, b]),
  );
}

export const FIRST = SLOTS[0].start;
export const LAST = Math.max(SLOTS[SLOTS.length - 1].start + LENGTH, ...NOTICES.map((n) => at(n.day, n.time)));

/** What each floor is doing at a given moment, going by the printed times. */
export function onNow(now: number) {
  return FLOORS.map((floor) => {
    const here = SLOTS.filter((s) => s.floor === floor);
    const next = here.find((s) => s.start > now);
    const last = here.findLast((s) => s.start <= now);
    return { floor, current: last && now < last.start + LENGTH ? last : undefined, next };
  });
}
