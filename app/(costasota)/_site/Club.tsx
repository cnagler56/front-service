import type { Content } from "./content";

/** Court lines in feet, at their real sizes. */
const TENNIS = "M21 12H99V48H21ZM21 16.5H99M21 43.5H99M39 16.5V43.5M81 16.5V43.5M39 30H81M60 9V51";
const PICKLEBALL = "M8 5H52V25H8ZM23 5V25M37 5V25M8 15H23M37 15H52M30 4V26";

function Tennis() {
  return <svg viewBox="0 0 120 60" aria-hidden="true"><path className="club-floor" d="M21 12H99V48H21Z" /><path className="club-lines" d={TENNIS} /></svg>;
}

/** The estate's club. The courts are the only thing drawn, because their sizes are standard. */
export default function Club({ title, lead, details, button, link, note }: Content["club"]) {
  return (
    <section className="club">
      <h1>{title}</h1>
      <div className="club-courts">
        <Tennis />
        <Tennis />
        <svg viewBox="0 0 120 60" aria-hidden="true">
          {[[0, 0], [60, 0], [0, 30], [60, 30]].map(([x, y]) => (
            <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}><path className="club-floor" d="M8 5H52V25H8Z" /><path className="club-lines" d={PICKLEBALL} /></g>
          ))}
        </svg>
        <p>Two tennis courts and four pickleball courts, drawn to scale.</p>
      </div>
      <div className="club-text">
        <div>
          <p className="club-lead">{lead}</p>
          <a className="button" href={link}>{button}</a>
        </div>
        <dl>
          {details.map((d, i) => <div key={i}><dt>{d.name}</dt><dd>{d.text}</dd></div>)}
        </dl>
      </div>
      {note && <p className="club-note">{note}</p>}
    </section>
  );
}
