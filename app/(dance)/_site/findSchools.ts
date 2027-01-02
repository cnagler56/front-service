import { GUIDES, type School, type Sport } from "./schedule";
import { STATES } from "./states";

/** Short names people type that aren't in the name or its initials. */
const SHORT: Record<string, string> = {
  connecticut: "uconn", "uc-santa-barbara": "ucsb", "uc-san-diego": "ucsd", "cal-state-fullerton": "csuf", "long-beach-state": "csulb",
  "cal-state-san-marcos": "csusm", "cal-state-dominguez-hills": "csudh", "minnesota-state-mankato": "mnsu", "minnesota-state-moorhead": "msum",
  "southern-miss": "usm", "south-florida": "usf", "jacksonville-state": "jax",
};

/** Lower case, no accents or punctuation, and "Saint" the same as "St.". */
const words = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f'\u2019.]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map((w) => (w === "saint" ? "st" : w));

const index = (schools: School[]) => schools.map((school) => {
  const name = words(school.name);
  const initials = [name, name.filter((w) => !["of", "at", "the"].includes(w))].map((l) => l.map((w) => w[0]).join(""));
  const own = [...name, ...words(school.id), ...initials, SHORT[school.id] ?? ""];
  return { school, id: words(school.id).join(" "), own, all: [...own, ...words(STATES[school.state])] };
});
const INDEX = { dance: index(GUIDES.dance.SCHOOLS), cheer: index(GUIDES.cheer.SCHOOLS) };

/** Schools where every word typed starts a word of the name, its initials or its state. The closest come first. */
export function findSchools(typed: string, sport: Sport): School[] {
  const want = words(typed);
  if (!want.length) return [];
  const fits = (have: string[]) => want.every((w) => have.some((h) => h.startsWith(w)));
  const rank = (s: (typeof INDEX)[Sport][number]) => (s.id === want.join(" ") ? 0 : fits(s.own) ? 1 : 2);
  return INDEX[sport].filter((s) => fits(s.all)).sort((a, b) => rank(a) - rank(b)).map((s) => s.school);
}
