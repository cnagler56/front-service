/** The featured day out. Hours, prices and ages are from the park's own site (checked December 2026). */
const SITE = "https://www.diamanteecoadventurepark.com/";

export default function Diamante() {
  return (
    <section className="diamante">
      <div className="diamante-view">
        <h2>Diamante Eco Adventure Park</h2>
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
        <p className="diamante-lead">
          Fly nearly a mile, face first, with the Pacific in front of you. Then walk through the animal sanctuary and
          finish in a hammock on the beach. The park is above Playa Matapalo, 20 to 30 minutes from Coco.
        </p>
        <dl>
          <div>
            <dt>The zip lines</dt>
            <dd>The long one is called Superman, because you ride it lying flat. Some of the lines run in pairs, so two of you can go side by side.</dd>
          </div>
          <div>
            <dt>The animals</dt>
            <dd>Sloths, monkeys, toucans, crocodiles, butterflies, and big cats including pumas and jaguars.</dd>
          </div>
          <div>
            <dt>The beach</dt>
            <dd>Hammocks and hanging chairs by the water, plus kayaks and paddleboards.</dd>
          </div>
          <div>
            <dt>What it costs</dt>
            <dd>The Adventure Pass covers the zip lines, the animals, the beach and a buffet lunch. It&rsquo;s $125, or $98 for ages 5 to 10. The animal sanctuary alone is $45, or $38 for kids. Those are December 2026 prices.</dd>
          </div>
          <div>
            <dt>Before you go</dt>
            <dd>It&rsquo;s open every day from 8:30 to 4:30. Book ahead. Zip liners have to be at least 5, and there are weight limits, so check those for smaller kids.</dd>
          </div>
        </dl>
        <a className="button" href={SITE}>See passes and book</a>
      </div>
    </section>
  );
}
