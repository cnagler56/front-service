import data from "./results.json";
import { school } from "./schedule";

/** The top five in each final: [place, school id, score]. A school not in schools.json is written out by name. */
export const RESULTS = data as { year: number; division: string; teams: [number, string, number][] }[];

export const YEARS = [...new Set(RESULTS.map((r) => r.year))].sort((a, b) => b - a);

const LEVELS = ["Division IA", "Division I", "Open"];
const STYLES = ["Jazz", "Pom", "Hip Hop", "Dance Game Day"];
export const PAST_DIVISIONS = LEVELS.flatMap((l) => STYLES.map((s) => `${l} ${s}`));

export const teamName = (id: string) => school.get(id)?.name ?? id;
export const ordinal = (place: number) => place + (["th", "st", "nd", "rd"][place] ?? "th");

/** A school's top-five finishes: one line per division, newest first. */
export function finishesOf(id: string) {
  return PAST_DIVISIONS.map((division) => ({
    division,
    finishes: RESULTS.filter((r) => r.division === division)
      .flatMap((r) => r.teams.filter((t) => t[1] === id).map(([place]) => ({ year: r.year, place })))
      .sort((a, b) => b.year - a.year),
  })).filter((d) => d.finishes.length);
}
