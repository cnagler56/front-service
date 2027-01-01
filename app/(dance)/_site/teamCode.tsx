"use client";

import { useState } from "react";
import { checkCode, Refused, type Role } from "./api";
import { useSaved } from "./store";

/** The code this device uses for a team. Only ever one the server accepted. */
export function useTeamCode(school: string) {
  const [code, saveCode] = useSaved(`code.${school}`);
  const [role, saveRole] = useSaved(`role.${school}`);
  const keep = (c: string, r: Role) => { saveRole(r); saveCode(c); };
  const forget = () => { saveCode(""); saveRole(""); };
  return { code, admin: Boolean(code) && role === "ADMIN", keep, forget };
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
