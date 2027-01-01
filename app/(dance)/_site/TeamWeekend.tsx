"use client";

import Days from "./Days";
import Finishes from "./Finishes";
import { TEAM } from "./pages";
import ShareLink from "./ShareLink";
import TeamPage from "./TeamPage";
import { useTimes, ZonePicker } from "./time";

export default function TeamWeekend() {
  const { zone } = useTimes();
  return (
    <TeamPage here={TEAM}>
      {(team) => (
        <div className="team">
          <Days ids={[team.id]} solo />
          <p className="quiet">Times are {zone}.</p>
          <ZonePicker />
          <section className="family">
            <h2>For family and friends</h2>
            <p>Anyone who opens this link can add your times to their own plan.</p>
            <ShareLink picks={[team.id]} label="Link to send" />
          </section>
          <Finishes ids={[team.id]} />
        </div>
      )}
    </TeamPage>
  );
}
