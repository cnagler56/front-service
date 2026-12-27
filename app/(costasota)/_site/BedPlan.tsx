"use client";

import Link from "next/link";
import { useGuests } from "./guests";
import { CONTACT } from "./pages";

/** Mattress sizes in inches, so the plan is drawn to scale. */
const KING = { w: 76, h: 80, pillows: 2 };
const QUEEN = { w: 60, h: 80, pillows: 2 };
const TWIN = { w: 38, h: 75, pillows: 1 };
type Size = typeof KING;

export const MAX_GUESTS = 17;

/** One bed from above. `from` is how many pillows come before it, in the order beds fill up. */
function Bed({ size, x, y, from, guests }: { size: Size; x: number; y: number; from: number; guests: number }) {
  const gap = 5;
  const pw = (size.w - gap * (size.pillows + 1)) / size.pillows;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className="bed" width={size.w} height={size.h} rx={3} />
      <path className="bed-fold" d={`M0 ${size.h * 0.42}H${size.w}`} />
      {Array.from({ length: size.pillows }, (_, i) => (
        <rect key={i} className={from + i < guests ? "pillow taken" : "pillow"} x={gap + i * (pw + gap)} y={6}
          width={pw} height={18} rx={5} />
      ))}
    </g>
  );
}

function summary(guests: number) {
  if (guests === MAX_GUESTS) return "Full house. Every pillow taken.";
  const spare = MAX_GUESTS - guests;
  const pillows = `${spare} ${spare === 1 ? "pillow" : "pillows"} to spare.`;
  if (guests <= 8) return `Room for everyone in the king rooms, ${pillows}`;
  if (guests <= 14) return `Nobody needs a twin bed, ${pillows}`;
  return `Someone gets a top bunk, ${pillows}`;
}

export default function BedPlan() {
  const { guests, setGuests } = useGuests();
  return (
    <section className="beds" id="beds">
      <div className="beds-head">
        <h1>Ten beds, seventeen pillows</h1>
        <div className="party">
          <label htmlFor="party">How many are coming?</label>
          <div className="party-row">
            <input id="party" type="range" min={1} max={MAX_GUESTS} value={guests}
              onChange={(e) => setGuests(Number(e.target.value))} />
            <output htmlFor="party">{guests}</output>
          </div>
          <p aria-live="polite">{summary(guests)}</p>
        </div>
      </div>

      <div className="rooms">
        {[0, 1, 2, 3].map((room) => (
          <figure key={room} className="room">
            <svg viewBox="0 0 100 92" aria-hidden="true">
              <Bed size={KING} x={12} y={6} from={room * 2} guests={guests} />
            </svg>
            <figcaption>King room</figcaption>
          </figure>
        ))}
        <figure className="room room-bunk">
          <svg viewBox="0 0 400 92" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <Bed size={QUEEN} x={18 + i * 128} y={6} from={8 + i * 2} guests={guests} />
                <Bed size={TWIN} x={84 + i * 128} y={6} from={14 + i} guests={guests} />
              </g>
            ))}
          </svg>
          <figcaption>Bunk room: three queens below, three twins above</figcaption>
        </figure>
      </div>

      <div className="beds-foot">
        <p className="beds-note">
          Beds are drawn to scale. There are five full bathrooms, plus a half bath and an outdoor shower, and one of
          the bedrooms is handicap accessible.
        </p>
        <Link className="button" href={CONTACT}>Ask about dates for {guests}</Link>
      </div>
    </section>
  );
}
