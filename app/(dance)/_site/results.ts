import cheerData from "./cheerResults.json";
import danceData from "./results.json";
import { school, type Sport } from "./schedule";

/** The top five in one final: [place, school id, score]. A school not in schools.json is written out by name. */
type Final = { year: number; division: string; teams: [number, string, number][] };

export const teamName = (id: string) => school.get(id)?.name ?? id;
export const ordinal = (place: number) => place + (["th", "st", "nd", "rd"][place] ?? "th");

function build(RESULTS: Final[], DIVISIONS: string[]) {
  return {
    RESULTS,
    DIVISIONS,
    YEARS: [...new Set(RESULTS.map((r) => r.year))].sort((a, b) => b - a),
    /** A school's top-five finishes: one line per division, newest first. */
    finishesOf: (id: string) =>
      DIVISIONS.map((division) => ({
        division,
        finishes: RESULTS.filter((r) => r.division === division)
          .flatMap((r) => r.teams.filter((t) => t[1] === id).map(([place]) => ({ year: r.year, place })))
          .sort((a, b) => b.year - a.year),
      })).filter((d) => d.finishes.length),
  };
}

const each = (levels: string[], styles: string[]) => levels.flatMap((l) => styles.map((s) => `${l}${s}`));

export const PAST_RESULTS: Record<Sport, ReturnType<typeof build>> = {
  dance: build(danceData as Final[], each(["Division IA", "Division I", "Open"], [" Jazz", " Pom", " Hip Hop", " Dance Game Day"])),
  cheer: build(cheerData as Final[], [
    ...each(["Division IA", "Division I"].flatMap((d) => [`All Girl ${d}`, `Small Coed ${d}`, `Coed ${d}`]), ["", " Game Day"]),
    "Small Coed Game Day",
    ...each(["Open All Girl", "Open Small Coed", "Open Coed"], ["", " Game Day"]),
  ]),
};
