"use client";

import Link from "next/link";
import { useState } from "react";
import { TEAM } from "./pages";
import { useNow, useTeam } from "./store";
import TeamSelect from "./TeamSelect";

/** Asks once whether someone is with a team or a fan, then stays as one line they can change. */
export default function Welcome() {
  const ready = useNow() !== null; // what they chose is only known in the browser
  const { team, fan, choose } = useTeam();
  const [picking, setPicking] = useState(false);
  if (!ready) return null;
  const close = () => setPicking(false);

  if (picking) {
    return (
      <section className="welcome">
        <h2>Which team are you with?</h2>
        <TeamSelect onDone={close} />
        <p><button type="button" className="link" onClick={() => { choose("fan"); close(); }}>I&rsquo;m not with a team</button></p>
      </section>
    );
  }
  if (team) {
    return (
      <section className="welcome">
        <h2>You&rsquo;re with {team.name}</h2>
        <p className="actions"><Link href={TEAM} className="button">Go to my team</Link><button type="button" className="link" onClick={() => setPicking(true)}>Change</button></p>
      </section>
    );
  }
  if (fan) return <p className="quiet">You&rsquo;re here as a fan. <button type="button" className="link" onClick={() => setPicking(true)}>I&rsquo;m with a team</button></p>;
  return (
    <section className="welcome">
      <h2>Who are you here with?</h2>
      <p>Team members, coaches, staff and family get pages made for their team.</p>
      <p className="actions">
        <button type="button" className="button" onClick={() => setPicking(true)}>I&rsquo;m with a team</button>
        <button type="button" className="button" onClick={() => choose("fan")}>I&rsquo;m a fan</button>
      </p>
    </section>
  );
}
