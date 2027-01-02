"use client";

import { useEffect, useState } from "react";
import { checkCode, Refused, type Role } from "./api";
import { school as schools } from "./schedule";
import { fromTeamKey, savedFor, saveFor, useSaved } from "./store";

/** The code this device uses for a team. Only ever one the server accepted. */
export function useTeamCode(school: string) {
  const [code, saveCode] = useSaved(`code.${school}`);
  const [role, saveRole] = useSaved(`role.${school}`);
  const [, savePosts] = useSaved(`posts.${school}`); // may hold team-only ones
  const keep = (c: string, r: Role) => { saveRole(r); saveCode(c); };
  const forget = () => { saveCode(""); saveRole(""); savePosts(""); };
  return { code, admin: Boolean(code) && role === "ADMIN", poster: Boolean(code) && role !== "VIEWER", keep, forget };
}

/** A link with this after the # puts the code on the device it's opened on. What follows a # is never sent to a server. */
const JOIN = "join=";
export const joinHash = (school: string, code: string) => `${JOIN}${school}.${code}`;

/** Takes in a link made with joinHash: picks the team and keeps the code, unless this device has a stronger one. */
export function useJoinLink() {
  const [problem, setProblem] = useState("");
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash.startsWith(JOIN)) return;
    const [key, code = ""] = hash.slice(JOIN.length).split(".");
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    const { sport, id } = fromTeamKey(key);
    if (!schools.has(id)) return;
    saveFor("sport", sport);
    saveFor("team", id);
    if (savedFor(`code.${key}`) && savedFor(`role.${key}`) !== "VIEWER") return;
    checkCode(key, code).then(({ role }) => { saveFor(`role.${key}`, role); saveFor(`code.${key}`, code); }, (e) => setProblem(e.message));
  }, []);
  return problem;
}

/** Runs one job at a time and holds on to what went wrong. Forgets the code if the server no longer takes it. */
export function useJob(onBadCode?: () => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await job(); } catch (e) {
      if (e instanceof Refused && e.status === 403) onBadCode?.();
      setError((e as Error).message);
    }
    setBusy(false);
  };
  return { busy, error, setError, run };
}

export function CodeForm({ school, label, keep }: { school: string; label: string; keep: (code: string, role: Role) => void }) {
  const [typed, setTyped] = useState("");
  const { busy, error, run } = useJob();
  const submit = (e: React.FormEvent) => { e.preventDefault(); run(async () => keep(typed, (await checkCode(school, typed)).role)); };
  return (
    <>
      <form className="fields" onSubmit={submit}>
        <label className="field">{label}<input required autoComplete="off" autoCapitalize="characters" value={typed} onChange={(e) => setTyped(e.target.value)} /></label>
        <button type="submit" className="button" disabled={busy}>Use code</button>
      </form>
      <p role="alert" className="error">{error}</p>
    </>
  );
}
