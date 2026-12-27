"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Alerts } from "./owners";
import { changeAlerts, removeRequest } from "./requestActions";

const offline = () => ({ error: "That didn\u2019t work. Check your connection and try again." });

export function RemoveRequest({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const remove = async () => {
    setBusy(true);
    const result = await removeRequest(id).catch(offline);
    setBusy(false);
    if ("error" in result) setError(result.error);
    else router.refresh();
  };
  return (
    <div className="edit edit-buttons">
      {sure ? (
        <>
          <button type="button" disabled={busy} onClick={remove}>{busy ? "Removing" : "Yes, remove it"}</button>
          <button type="button" disabled={busy} onClick={() => setSure(false)}>Keep it</button>
        </>
      ) : <button type="button" aria-label={`Remove the request from ${name}`} onClick={() => setSure(true)}>Remove</button>}
      {error && <p role="alert" className="edit-error">{error}</p>}
    </div>
  );
}

export function AlertChoices({ alerts }: { alerts: Alerts }) {
  const [now, setNow] = useState(alerts);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ done: string } | { error: string } | null>(null);
  const set = (host: string, part: Partial<Alerts[string]>) => { setResult(null); setNow((all) => ({ ...all, [host]: { ...all[host], ...part } })); };
  const save = async (test: boolean) => {
    setBusy(true);
    setResult(null);
    setResult(await changeAlerts(now, test).catch(offline));
    setBusy(false);
  };
  return (
    <form className="edit" noValidate onSubmit={(e) => { e.preventDefault(); void save(false); }}>
      {Object.entries(now).map(([host, { on, email }]) => (
        <div key={host} className="edit-item">
          <label className="alert-on"><input type="checkbox" checked={on} onChange={(e) => set(host, { on: e.target.checked })} />Notify {host}</label>
          <div>
            <label htmlFor={`alert-${host}`}>Email address</label>
            <input id={`alert-${host}`} type="email" value={email} maxLength={200} onChange={(e) => set(host, { email: e.target.value })} />
          </div>
        </div>
      ))}
      <div className="edit-buttons">
        <button className="is-main" type="submit" disabled={busy}>{busy ? "Saving" : "Save"}</button>
        <button type="button" disabled={busy} onClick={() => save(true)}>Save and send a test</button>
      </div>
      <p aria-live="polite">{result && ("error" in result ? <span className="edit-error">{result.error}</span> : result.done)}</p>
    </form>
  );
}
