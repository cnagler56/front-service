import type { Content } from "./content";
import Video from "./Video";

/** The estate's club, shown mostly through the two videos. */
export default function Club({ title, lead, courts, pool, details, button, link, note }: Content["club"]) {
  return (
    <section className={courts ? "club has-courts" : "club"}>
      <div className="club-intro">
        <h1>{title}</h1>
        <p className="club-lead">{lead}</p>
        <a className="button" href={link} target="_blank" rel="noopener">{button}</a>
      </div>
      <Video className="clip club-courts" link={courts} title="Pickleball at the club" />
      <Video className="clip club-pool" link={pool} title="The pool at the club" />
      <div className="club-details">
        <dl>
          {details.map((d, i) => <div key={i}><dt>{d.name}</dt><dd>{d.text}</dd></div>)}
        </dl>
        {note && <p className="club-note">{note}</p>}
      </div>
    </section>
  );
}
