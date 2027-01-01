"use client";

import Link from "next/link";
import { COMPETITION, OFFICIAL, TEAM, TEAM_ADMIN, VIDEOS } from "./pages";
import { useNow, useTeam } from "./store";
import { useTeamCode } from "./teamCode";
import TeamSelect from "./TeamSelect";
import { type School } from "./schedule";

/** The frame around both team pages. Asks for a team first if there isn't one. */
export default function TeamPage({ here, children }: { here: string; children: (team: School) => React.ReactNode }) {
  const ready = useNow() !== null;
  const { team } = useTeam();
  const { admin } = useTeamCode(team?.id ?? "");
  if (!ready) return <h1>My team</h1>;
  if (!team) return <><h1>My team</h1><p>Choose your school to see its times, who you&rsquo;re up against and its videos.</p><TeamSelect /></>;
  return (
    <>
      <h1>{team.name}</h1>
      <nav className="tabs" aria-label="My team">
        <Link href={TEAM} aria-current={here === TEAM ? "page" : undefined}>Our weekend</Link>
        <Link href={COMPETITION} aria-current={here === COMPETITION ? "page" : undefined}>Competition</Link>
        <Link href={VIDEOS} aria-current={here === VIDEOS ? "page" : undefined}>Videos</Link>
        {(admin || here === TEAM_ADMIN) && <Link href={TEAM_ADMIN} aria-current={here === TEAM_ADMIN ? "page" : undefined}>Team admin</Link>}
      </nav>
      {children(team)}
      {here !== VIDEOS && here !== TEAM_ADMIN && <p className="quiet">Times come from the published order and can change. Go by your coach and the <a href={OFFICIAL.order} target="_blank" rel="noopener">official order</a>.</p>}
    </>
  );
}
