import type { Metadata } from "next";
import { OFFICIAL } from "../../_site/pages";

export const metadata: Metadata = { title: "Going" };

const out = { target: "_blank", rel: "noopener" };

export default function GoingPage() {
  return (
    <div className="guide">
      <h1>Going, or watching from home</h1>

      <h2>Tickets</h2>
      <p>$55 per person for each day, tax included, as listed on January 1. Every spectator needs a ticket, and each one is good for one date, so a full weekend takes three.</p>
      <p>Tickets can&rsquo;t be refunded or exchanged. You don&rsquo;t need a park reservation for the sports complex, and a ticket doesn&rsquo;t guarantee a seat in a particular building if it fills up.</p>
      <p><a href={OFFICIAL.tickets} {...out}>Buy tickets from Disney</a></p>

      <h2>Getting into a building</h2>
      <p>The official order gives a spectator line-up time 15 minutes before each performance.</p>
      <p>Dance is spread over three floors: AdventHealth Arena South (the Red floor), State Farm Field House and the Athletic Center. Cheer uses those and a fourth, AdventHealth Arena North (the Yellow floor).</p>

      <p>On Sunday, the Division IA and Division I dance finals are in Arena South during the day, and the Division IA cheer finals follow there from 6:00 PM. The other cheer finals that day are in the Field House.</p>

      <h2>Watching from home</h2>
      <p>Varsity TV streams the event live to subscribers in the US, Canada, Puerto Rico and Europe, and on the FloSports app. A replay stream with sound runs 24 hours behind.</p>
      <p><a href={OFFICIAL.live} {...out}>Watch on Varsity TV</a></p>

      <h2 id="phone">Keep this on your phone</h2>
      <p>Put it on your home screen and it opens like an app. The schedule, your plan and your team&rsquo;s pages open even with no signal, as of the last time you were connected.</p>
      <p><b>iPhone:</b> open this site in Safari, tap Share, then Add to Home Screen. It starts with an empty plan there, so pick your schools again in the new app.</p>
      <p><b>Android:</b> open this site in Chrome, tap the menu, then Add to Home screen or Install app.</p>

      <h2>Results and changes</h2>
      <p>This site doesn&rsquo;t carry 2027 scores. Semifinal and final spots are filled in by hand after teams are named, so the official results will have them first.</p>
      <p><a href={OFFICIAL.results} {...out}>Results on Varsity TV</a></p>
      <p><a href={OFFICIAL.event} {...out}>Event page on Varsity TV</a></p>
    </div>
  );
}
