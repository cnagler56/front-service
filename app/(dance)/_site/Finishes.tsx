"use client";

import Link from "next/link";
import { PAST } from "./pages";
import { ordinal, PAST_RESULTS } from "./results";
import { school } from "./schedule";
import { useSport } from "./store";

/** Top-five finishes for these schools, if they have any. */
export default function Finishes({ ids }: { ids: string[] }) {
  const { finishesOf } = PAST_RESULTS[useSport().sport];
  const past = ids.map((id) => ({ id, divisions: finishesOf(id) })).filter((x) => x.divisions.length);
  if (!past.length) return null;
  return (
    <section className="past">
      <h2>Past top-five finishes</h2>
      {past.map(({ id, divisions: list }) => (
        <div key={id}>
          {ids.length > 1 && <h3>{school.get(id)!.name}</h3>}
          <ul>
            {list.map((d) => (
              <li key={d.division}><b>{d.division}</b>{d.finishes.map((f) => `${ordinal(f.place)} in ${f.year}`).join(", ")}</li>
            ))}
          </ul>
        </div>
      ))}
      <p><Link href={PAST}>See all past results</Link></p>
    </section>
  );
}
