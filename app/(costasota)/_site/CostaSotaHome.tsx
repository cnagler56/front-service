import DayNightHero from "./DayNightHero";
import GettingThere from "./GettingThere";
import type { Content } from "./content";
import { photo } from "./photo";

export default function CostaSotaHome({ day, night, bay, intro, bayTitle, bayText, driveTitle, driveText }: Content["home"]) {
  return (
    <>
      <DayNightHero intro={intro} day={day} night={night} />
      <main>
        <section className="place" id="place">
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files; keeps Vercel image billing at zero */}
          <img {...photo(bay)} sizes="100vw" width={2400} height={Math.round(2400 / bay.ratio)} loading="lazy"
            alt={bay.alt} />
          <div className="place-text">
            <h2>{bayTitle}</h2>
            <p>{bayText}</p>
          </div>
        </section>

        <GettingThere title={driveTitle} text={driveText} />
      </main>
    </>
  );
}
