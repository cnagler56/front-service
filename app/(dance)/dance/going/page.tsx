import type { Metadata } from "next";
import { OFFICIAL } from "../../_site/pages";

export const metadata: Metadata = { title: "Going" };

const out = { target: "_blank", rel: "noopener" };

export default function GoingPage() {
  return (
    <div className="guide">
      <h1>Going, or watching from home</h1>

      <nav className="jump" aria-label="On this page">
        <a href="#tickets">Tickets</a><a href="#parking">Parking</a><a href="#in">Getting in</a><a href="#bring">What to bring</a><a href="#food">Food</a><a href="#help">Help on site</a><a href="#home">Watching from home</a><a href="#phone">On your phone</a>
      </nav>

      <h2 id="tickets">Tickets</h2>
      <p>$55 per person for each day, tax included, as listed on January 1. Every spectator needs a ticket, and each one is good for one date, so a full weekend takes three.</p>
      <p>Tickets can&rsquo;t be refunded or exchanged. You don&rsquo;t need a park reservation for the sports complex, and a ticket doesn&rsquo;t guarantee a seat in a particular building if it fills up.</p>
      <p><a href={OFFICIAL.tickets} {...out}>Buy tickets from Disney</a></p>

      <h2 id="parking">Parking and getting there</h2>
      <p>The address is 700 S. Victory Way, Kissimmee, FL 34747.</p>
      <p>Regular parking is free, but it can fill up at busy times. Parking for people with a disability permit is free too, first come, first served.</p>
      <p>Premium parking, in the closest spots, is $205 for all the event days as listed on January 1. It&rsquo;s sold online only, until 11:59 PM Eastern on January 14, and it can sell out.</p>
      <p>Varsity&rsquo;s buses are only for people on its hotel travel package. Everyone else needs to drive or get a ride.</p>
      <p><a href={OFFICIAL.parking} {...out}>Buy premium parking</a></p>

      <h2 id="in">Getting into a building</h2>
      <p>The official order gives a spectator line-up time 15 minutes before each performance.</p>
      <p>Priority Fan Viewing, which has its own line, is in Arena South and the Field House. Arena North doesn&rsquo;t have it.</p>
      <p>Dance is spread over three floors: AdventHealth Arena South (the Red floor), State Farm Field House and the Athletic Center. Cheer uses those and a fourth, AdventHealth Arena North (the Yellow floor).</p>

      <p>On Sunday, the Division IA and Division I dance finals are in Arena South during the day, and the Division IA cheer finals follow there from 6:00 PM. The other cheer finals that day are in the Field House.</p>

      <h2 id="bring">What to bring, and what to leave</h2>
      <p>Everyone and every bag can be searched on the way in. Disney&rsquo;s limit for bags at its parks is 24 by 15 by 18 inches, so keep yours smaller than that.</p>
      <p>These aren&rsquo;t allowed inside the competition buildings:</p>
      <ul className="bullets">
        <li>Coolers</li>
        <li>Folding chairs</li>
        <li>Strollers and wagons, though you can use them outside on the grounds</li>
      </ul>
      <p>These aren&rsquo;t allowed anywhere at the complex:</p>
      <ul className="bullets">
        <li>Noisemakers and confetti</li>
        <li>Alcohol you bring yourself, and glass containers</li>
        <li>Flags or banners bigger than 3 by 5 feet, and metal flagpoles</li>
        <li>Drones, and costumes with masks</li>
      </ul>
      <p>Pack for rain and for a chilly day, since you&rsquo;ll be outside between buildings.</p>
      <p><a href={OFFICIAL.rules} {...out}>Disney&rsquo;s full list of rules</a></p>

      <h2 id="food">Food</h2>
      <p>The ESPN Wide World of Sports Grill is inside the Athletic Center, with burgers, sandwiches, pizza and salads. There are concession stands in AdventHealth Arena and food inside the Field House.</p>
      <p>Varsity says it will post which places are open, and when, about a week before the event.</p>
      <p><a href={OFFICIAL.food} {...out}>Food at the complex</a></p>

      <h2 id="help">Help on site</h2>
      <p><b>Questions:</b> Varsity has customer service at the box office outside AdventHealth Arena, and in front of the Stadium across from the Field House.</p>
      <p><b>Lost and found, and the ATM:</b> go to the ESPN Clubhouse. It&rsquo;s just outside the main entrance.</p>
      <p><b>Wheelchairs:</b> the complex lends them for free, first come, first served, but can&rsquo;t promise one will be available. There are none to rent, so bring your own if you need one.</p>
      <p><b>Wi-Fi:</b> there is guest Wi-Fi at the complex.</p>
      <p><a href={OFFICIAL.guide} {...out}>Varsity&rsquo;s event guide (PDF)</a></p>
      <p><a href={OFFICIAL.venue} {...out}>The complex&rsquo;s A to Z guide</a></p>

      <h2 id="home">Watching from home</h2>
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
