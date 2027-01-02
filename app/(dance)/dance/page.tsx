import Link from "next/link";
import Glance from "../_site/Glance";
import NowStrip from "../_site/NowStrip";
import Welcome from "../_site/Welcome";
import { PLAN, SCHEDULE } from "../_site/pages";
import { ZonePicker } from "../_site/time";

export default function DancePage() {
  return (
    <>
      <h1>UDA College Dance Nationals</h1>
      <div className="beside">
        <div className="opening">
          <p>January 15 to 17, 2027, at ESPN Wide World of Sports in Orlando. Find your teams, see when and where they dance, and know what comes next if they advance.</p>
          <p className="actions"><Link href={PLAN} className="button">Pick your schools</Link><Link href={SCHEDULE}>See the full schedule</Link></p>
        </div>
        <Welcome />
      </div>
      <NowStrip />
      <div className="heading"><h2>The weekend by floor</h2><ZonePicker /></div>
      <Glance />
    </>
  );
}
