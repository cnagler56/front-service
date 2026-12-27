import Link from "next/link";
import DayNightHero from "./DayNightHero";
import GettingThere from "./GettingThere";
import type { Content } from "./content";
import { CLUB } from "./pages";
import { photo } from "./photo";

const CLUB_SITE = "https://www.theclubatcocobay.com/";

/** Links the first mention of the club, wherever owners put it in the text. */
function withClubLink(text: string) {
  const club = text.match(/(?:estate[\u2019']s )?\bclub\b/i);
  if (!club) return text;
  return <>{text.slice(0, club.index)}<a href={CLUB_SITE} target="_blank" rel="noopener">{club[0]}</a>{text.slice(club.index! + club[0].length)}</>;
}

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
            <div>
              <p>{withClubLink(bayText)}</p>
              <Link className="button" href={CLUB}>See the club</Link>
            </div>
          </div>
        </section>

        <GettingThere title={driveTitle} text={driveText} />
      </main>
    </>
  );
}
