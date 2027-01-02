"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { addPerson, getPeople, removePerson, shown, type Person } from "./api";
import { TEAM, TEAM_ADMIN, VIDEOS } from "./pages";
import { type School } from "./schedule";
import { fromTeamKey } from "./store";
import { CodeForm, useJob, useTeamCode } from "./teamCode";
import TeamPage from "./TeamPage";

function People({ team, teamKey, code, forget }: { team: School; teamKey: string; code: string; forget: () => void }) {
  const { sport } = fromTeamKey(teamKey);
  const [people, setPeople] = useState<Person[] | null>(null);
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(0);
  const { busy, error, run } = useJob(forget);

  // once, on opening: changes after that come back with their own new list
  useEffect(() => { run(async () => setPeople(await getPeople(teamKey, code))); }, [teamKey, code]); // eslint-disable-line react-hooks/exhaustive-deps

  const add = (e: React.FormEvent) => { e.preventDefault(); run(async () => { setPeople(await addPerson(teamKey, code, name)); setName(""); }); };
  const copy = (p: Person) => run(async () => {
    const message = `${p.name}, you can add YouTube videos for ${team.name} ${sport} at ${window.location.origin}${VIDEOS}?sport=${sport}. Choose our school, then enter your code: ${shown(p.code)}`;
    try { await navigator.clipboard.writeText(message); } catch { throw new Error("Copying was blocked. Select the code and copy it yourself."); }
    setCopied(p.id);
  });
  const remove = (p: Person) => { if (window.confirm(`Remove ${p.name}? Their code stops working.`)) run(async () => setPeople(await removePerson(teamKey, code, p.id))); };

  return (
    <section className="family">
      <h2>News and events</h2>
      <p>Add and change them on your <Link href={TEAM}>team home page</Link>. Only you can.</p>
      <h2>Who can post videos</h2>
      <p>You can, with your team admin code. Add anyone else here and each gets a code of their own, so you can remove one person without changing it for the rest.</p>
      <form className="fields" onSubmit={add}>
        <label className="field">Name<input required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></label>
        <button type="submit" className="button" disabled={busy}>Add person</button>
      </form>
      <p role="alert" className="error">{error}</p>
      {people === null ? !error && <p className="quiet">Loading.</p> : !people.length ? <p>Nobody else yet.</p> : (
        <ul className="codes">
          {people.map((p) => (
            <li key={p.id}>
              <span>{p.name}</span><b>{shown(p.code)}</b>
              <span className="actions">
                <button type="button" className="link" onClick={() => copy(p)}>{copied === p.id ? "Copied" : "Copy message"}</button>
                <button type="button" className="link" disabled={busy} onClick={() => remove(p)}>Remove</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p><button type="button" className="link" onClick={forget}>Forget the code on this device</button></p>
    </section>
  );
}

function Gate({ team, teamKey }: { team: School; teamKey: string }) {
  const { code, admin, keep, forget } = useTeamCode(teamKey);
  if (admin) return <People team={team} teamKey={teamKey} code={code} forget={forget} />;
  return (
    <section className="family">
      <h2>Team admin</h2>
      <p>{code ? "The code on this device is for posting videos. " : ""}Enter your team admin code to add news and events for {team.name} and choose who can post videos.</p>
      <CodeForm school={teamKey} label="Team admin code" keep={(c, role) => { if (role !== "ADMIN") throw new Error("That code is for posting videos. This page needs the team admin code."); keep(c, role); }} />
    </section>
  );
}

export default function TeamAdmin() {
  return <TeamPage here={TEAM_ADMIN}>{(team, key) => <Gate key={key} team={team} teamKey={key} />}</TeamPage>;
}
