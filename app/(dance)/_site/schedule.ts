import cheerSessions from "./cheer.json";
import { CHEER_NOTICES, NOTICES, type Notice } from "./notices";
import danceSessions from "./schedule.json";
import schoolList from "./schools.json";

/** Everything is stored in Orlando time (Eastern, UTC-5 in January) and kept here as a moment in time. */
export const at = (day: string, time: string) => Date.parse(`${day}T${time}:00-05:00`);

export const MINUTE = 60_000;
/** A performance is over well within this, even at the end of a block. */
export const LENGTH = 6 * MINUTE;
/** In the official order, spectators line up this long before every performance. */
export const LINE_UP = 15 * MINUTE;

export type Sport = "dance" | "cheer";
export type School = { id: string; name: string; state: string };
export type Slot = { id: string; start: number; day: string; floor: string; division: string; round: string; group: string; school: string | null };
/** One round of one division. */
export type Block = { day: string; floor: string; division: string; round: string; start: number; last: number; spots: number; open: boolean };

export const DAYS = ["2027-01-15", "2027-01-16", "2027-01-17"];
export const FLOORS = ["Arena South", "Arena North", "Field House", "Athletic Center"];
export const FLOOR_NAMES: Record<string, string> = {
  "Arena South": "AdventHealth Arena South (Red)",
  "Arena North": "AdventHealth Arena North (Yellow)",
  "Field House": "State Farm Field House",
  "Athletic Center": "Athletic Center",
};

/** Every school in either sport. */
const ALL: School[] = [...schoolList].sort((a, b) => a.name.localeCompare(b.name));
export const school = new Map(ALL.map((s) => [s.id, s]));

type Sessions = { day: string; floor: string; rows: (string | null)[][] }[];
const slots = (sessions: Sessions): Slot[] =>
  sessions.flatMap(({ day, floor, rows }) =>
    rows.map(([time, division, round, team]) => {
      const [name, group = ""] = (round ?? "").split(" ");
      return { id: `${day}-${floor}-${time}`, start: at(day, time!), day, floor, division: division!, round: name, group, school: team };
    }),
  );

const LEVELS = ["Division IA", "All Girl Division IA", "Small Coed Division IA", "Coed Division IA", "Division I ", "All Girl Division I", "Small Coed Division I", "Coed Division I", "Division II ", "Open", "World Cup"];
const rank = (division: string) => {
  const i = LEVELS.findIndex((p) => division.startsWith(p));
  return i < 0 ? LEVELS.length : i;
};

export const inBlock = (s: Slot, b: Block) => s.day === b.day && s.floor === b.floor && s.division === b.division && s.round === b.round;

/** Teams added since the schedule came out: spot id to school id. NO_TEAM is a spot nobody advanced to. */
export type Filled = Record<string, string>;
export const NO_TEAM = "none";
const fill = (slots: Slot[], filled: Filled) =>
  slots.flatMap((s) => {
    const id = filled[s.id];
    if (s.school || !id) return [s];
    return id === NO_TEAM ? [] : [school.has(id) ? { ...s, school: id } : s];
  });

/** Everything the pages ask about one sport's weekend. */
function build(sport: Sport, all: Slot[], notices: Notice[]) {
  const SLOTS = all.sort((a, b) => a.start - b.start);
  const DIVISIONS = [...new Set(SLOTS.map((s) => s.division))].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  const BLOCKS: Block[] = [];
  for (const s of SLOTS) {
    const b = BLOCKS.find((x) => inBlock(s, x));
    if (b) { b.last = s.start; b.spots++; b.open ||= !s.school; }
    else BLOCKS.push({ day: s.day, floor: s.floor, division: s.division, round: s.round, start: s.start, last: s.start, spots: 1, open: !s.school });
  }
  const here = new Set(SLOTS.map((s) => s.school));
  const floors = FLOORS.filter((f) => SLOTS.some((s) => s.floor === f));
  const slotsOf = (id: string) => SLOTS.filter((s) => s.school === id);
  const divisionsOf = (id: string) => [...new Set(slotsOf(id).map((s) => s.division))];
  /** Who can still be in a round: the schools in the last round before it whose teams are all known. */
  const contenders = (block: Block) => {
    const before = SLOTS.filter((s) => s.division === block.division && s.round !== block.round && s.start < block.start);
    const decided = [...new Set(before.map((s) => s.round))]
      .map((round) => before.filter((s) => s.round === round))
      .filter((list) => list.every((s) => s.school))
      .sort((a, b) => b[0].start - a[0].start)[0];
    return (decided ?? before).flatMap((s) => s.school ?? []);
  };
  return {
    sport, SLOTS, contenders, DIVISIONS, BLOCKS, NOTICES: notices, FLOORS: floors, slotsOf, divisionsOf,
    SCHOOLS: ALL.filter((s) => here.has(s.id)),
    has: (id: string) => here.has(id),
    FIRST: SLOTS[0].start,
    LAST: Math.max(SLOTS[SLOTS.length - 1].start + LENGTH, ...notices.map((n) => at(n.day, n.time))),
    /** Rounds these schools could still reach, with who is in the running for each. */
    couldReach: (ids: string[]) =>
      BLOCKS.filter((b) => b.open)
        .map((block) => {
          const can = contenders(block);
          const placed = SLOTS.filter((s) => inBlock(s, block)).map((s) => s.school);
          return { block, schools: ids.filter((id) => can.includes(id) && !placed.includes(id)) };
        })
        .filter((x) => x.schools.length),
    /** What each floor is doing at a given moment, going by the printed times. */
    onNow: (now: number) =>
      floors.map((floor) => {
        const on = SLOTS.filter((s) => s.floor === floor);
        const last = on.findLast((s) => s.start <= now);
        return { floor, current: last && now < last.start + LENGTH ? last : undefined, next: on.find((s) => s.start > now) };
      }),
  };
}
export type Guide = ReturnType<typeof build>;

const dance = slots(danceSessions as Sessions);
const cheer = slots(cheerSessions as Sessions);
/** Cheerleaders and dancers compete together in these, so they're in both guides. */
const both = (division: string) => division.includes("Spirit Program");

const CHEER_AND_SHARED = [...CHEER_NOTICES, ...NOTICES.filter((n) => n.divisions.some(both))];

export function makeGuides(filled: Filled): Record<Sport, Guide> {
  return {
    dance: build("dance", fill(dance, filled), NOTICES),
    cheer: build("cheer", fill([...cheer, ...dance.filter((s) => both(s.division))], filled), CHEER_AND_SHARED),
  };
}
/** The schedule as published, before any later rounds are filled in. */
export const GUIDES = makeGuides({});
