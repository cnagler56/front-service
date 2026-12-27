import type { Content } from "./content";

/** Everything but the featured place, which has its own section above. */
export default function Nearby({ groups, note }: Pick<Content["todo"], "groups" | "note">) {
  return (
    <section className="nearby" id="nearby">
      {groups.map((group, i) => (
        <div key={i} className="nearby-group">
          <h2>{group.far}</h2>
          <dl>
            {group.things.map((t, n) => (
              <div key={n}>
                <dt>{t.name}</dt>
                <dd>{t.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      {note && <p className="nearby-note">{note}</p>}
    </section>
  );
}
