"use client";

import Link from "next/link";
import { COMPETITION, OFFICIAL, TEAM, TEAM_ADMIN, VIDEOS, WEEKEND } from "./pages";
import { teamKey, useNow, useSport, useTeam } from "./store";
import { useJoinLink, useTeamCode } from "./teamCode";
import TeamSelect from "./TeamSelect";
import { type School } from "./schedule";

/** The frame around the team pages. Asks for a team first if there isn't one. */
export default function TeamPage({ here, children }: { here: string; children: (team: School, key: string) => React.ReactNode }) {
  const ready = useNow() !== null;
  const joinProblem = useJoinLink();
  const { team } = useTeam();
  const { sport, guide, setSport } = useSport();
  const other = sport === "cheer" ? "dance" : "cheer";
  const key = teamKey(sport, team?.id ?? "");
  const { admin } = useTeamCode(key);
  if (!ready) return <h1>My team</h1>;
  if (!team) return <><h1>My team</h1><p>Choose your school to see its news and events, its times, who you&rsquo;re up against and its videos.</p><TeamSelect /></>;
  if (!guide.has(team.id)) {
    return (
      <>
        <h1>{team.name}</h1>
        <p>This school has no {sport} team in the schedule.</p>
        <p><button type="button" className="button" onClick={() => setSport(other)}>Switch to {other}</button></p>
      </>
    );
  }
  return (
    <>
      <h1>{team.name}<small>{sport === "cheer" ? "Cheer" : "Dance"}</small></h1>
      <nav className="tabs" aria-label="My team">
        <Link href={TEAM} aria-current={here === TEAM ? "page" : undefined}>Home</Link>
        <Link href={WEEKEND} aria-current={here === WEEKEND ? "page" : undefined}>Our weekend</Link>
        <Link href={COMPETITION} aria-current={here === COMPETITION ? "page" : undefined}>Competition</Link>
        <Link href={VIDEOS} aria-current={here === VIDEOS ? "page" : undefined}>Videos</Link>
        {(admin || here === TEAM_ADMIN) && <Link href={TEAM_ADMIN} aria-current={here === TEAM_ADMIN ? "page" : undefined}>Team admin</Link>}
      </nav>
      {joinProblem && <p role="alert" className="error">The link you opened didn&rsquo;t work. {joinProblem}</p>}
      {children(team, key)}
      {here !== VIDEOS && here !== TEAM_ADMIN && <p className="quiet">Times come from the published order and can change. Go by your coach and the <a href={OFFICIAL.order} target="_blank" rel="noopener">official order</a>.</p>}
    </>
  );
}
