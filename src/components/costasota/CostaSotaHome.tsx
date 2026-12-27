"use client";

import { useState } from "react";
import DayNightHero from "./DayNightHero";
import BedPlan from "./BedPlan";
import PhotoTour from "./PhotoTour";
import GettingThere from "./GettingThere";
import Nearby from "./Nearby";
import Reviews from "./Reviews";
import AskForm from "./AskForm";
import { photo } from "./photo";

export default function CostaSotaHome() {
  // Shared: the party size picked on the bed plan carries into the booking email.
  const [guests, setGuests] = useState(12);

  return (
    <>
      <DayNightHero />
      <main>
        <BedPlan guests={guests} onGuests={setGuests} />

        <PhotoTour />

        <section className="place" id="place">
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files; keeps Vercel image billing at zero */}
          <img {...photo("bay")} sizes="100vw" width={2400} height={1349} loading="lazy"
            alt="Aerial view of the house on its hillside, with green hills running down to the bay at Playas del Coco" />
          <div className="place-text">
            <h2>That&rsquo;s the house, bottom right. The bay is Playas del Coco.</h2>
            <p>
              Costa Sota sits inside Coco Bay Estates, a gated community in Guanacaste. Staying here also gets
              you into the estate&rsquo;s club, which has a gym, a second pool with a slide, tennis and
              pickleball courts, and a restaurant.
            </p>
          </div>
        </section>

        <GettingThere />
        <Nearby />
        <Reviews />

        <AskForm guests={guests} onGuests={setGuests} />
      </main>
    </>
  );
}
