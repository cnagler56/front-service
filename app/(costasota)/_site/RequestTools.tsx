"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { bookRequest } from "./ownerActions";
import type { Alerts } from "./owners";
import { changeAlerts, removeRequest } from "./requestActions";

const offline = () => ({ error: "That didn\u2019t work. Check your connection and try again." });

/** `booked` is whether this request is already on the calendar. */
export function RequestButtons({ id, name, booked }: { id: string; name: string; booked: boolean }) {
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (action: (id: string) => Promise<object>) => {
    setBusy(true);
    setError("");
    const result: object = await action(id).catch(offline);
    setBusy(false);
    if ("error" in result) setError(String(result.error));
    else router.refresh();
  };
  return (
    <div className="edit edit-buttons">
      {sure ? (
        <>
          <button type="button" disabled={busy} onClick={() => run(removeRequest)}>{busy ? "Removing" : "Yes, remove it"}</button>
          <button type="button" disabled={busy} onClick={() => setSure(false)}>Keep it</button>
        </>
      ) : (
        <>
          {!booked && <button className="is-main" type="button" disabled={busy} aria-label={`Mark as booked for ${name}`} onClick={() => run(bookRequest)}>{busy ? "Saving" : "Mark as booked"}</button>}
          <button type="button" disabled={busy} aria-label={`Remove the request from ${name}`} onClick={() => setSure(true)}>Remove request</button>
        </>
      )}
      {error && <p role="alert" className="edit-error">{error}</p>}
    </div>
  );
}

export function AlertChoices({ alerts, phones }: { alerts: Alerts; phones: Record<string, number> }) {
  const router = useRouter();
  const [now, setNow] = useState(alerts);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ done: string } | { error: string } | null>(null);
  const set = (host: string, part: Partial<Alerts[string]>) => { setResult(null); setNow((all) => ({ ...all, [host]: { ...all[host], ...part } })); };
  const save = async (test: boolean) => {
    setBusy(true);
    setResult(null);
    setResult(await changeAlerts(now, test).catch(offline));
    setBusy(false);
    router.refresh(); // the phone section above says whether you're picked
  };
  return (
    <form className="edit" noValidate onSubmit={(e) => { e.preventDefault(); void save(false); }}>
      {Object.entries(now).map(([host, { on, email }]) => (
        <div key={host} className="edit-item">
          <label className="alert-on"><input type="checkbox" checked={on} onChange={(e) => set(host, { on: e.target.checked })} />Notify {host}</label>
          <p className="edit-hint">{phones[host] ? `Alerts are on for ${phones[host]} ${phones[host] === 1 ? "phone" : "phones"}.` : `No phone yet. ${host} logs in on their own phone and turns on alerts on this page.`}</p>
          <div>
            <label htmlFor={`alert-${host}`}>Email address (optional)</label>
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
