import type { Content } from "./content";
import Video from "./Video";

/** The featured day out. The drawing is of the zip line at Diamante. */
export default function Featured({ name, lead, details, button, link, video }: Content["todo"]["featured"]) {
  return (
    <section className="diamante">
      <div className="diamante-view">
        <Video className="clip diamante-video" link={video} title={name} />
        <h2>{name}</h2>
        <svg viewBox="0 0 1600 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <path className="dv-sea" d="M0 330H1600V560H0Z" />
          <path className="dv-far" d="M930 330L1040 296L1120 306L1230 262L1330 284L1450 236L1600 268V330Z" />
          <path className="dv-near" d="M0 392L150 372L290 402L430 392L590 440L760 428L930 470L1120 452L1290 482L1450 462L1600 476V560H0Z" />
          <path className="dv-cable" d="M0 168Q800 392 1600 372" />
          <g transform="translate(850 337) rotate(7)">
            <path className="dv-strap" d="M0 0L-30 52M0 0L18 50" />
            <path className="dv-limbs" d="M-34 58L-70 60L-104 50M-34 58L-72 70L-108 70M26 58L52 68L84 60" />
            <path className="dv-body" d="M-34 58L24 56" />
            <circle className="dv-head" cx="49" cy="43" r="12" />
          </g>
        </svg>
      </div>
      <div className="diamante-text">
        <p className="diamante-lead">{lead}</p>
        <dl>
          {details.map((d, i) => <div key={i}><dt>{d.name}</dt><dd>{d.text}</dd></div>)}
        </dl>
        <a className="button" href={link} target="_blank" rel="noopener">{button}</a>
      </div>
    </section>
  );
}
