"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { phoneState, startAlerts, stopAlerts, type PhoneState } from "./phone";

const SAYS: Record<PhoneState, string> = {
  on: "Alerts are on for this phone. They stay on until you turn them off or log out.",
  off: "This phone can alert you when a guest asks about dates.",
  blocked: "Alerts from Costa Sota are blocked on this phone. Allow them in its settings, then come back here.",
  "needs-app": "On an iPhone or iPad, add the site to your home screen first: tap Share, then Add to Home Screen. Open it from there, log in, and come back to this page.",
  cannot: "This browser can\u2019t show alerts. Try Chrome on Android, or the app on an iPhone.",
};

/** Turns alerts on or off for the phone it's opened on. Only the hosts see it. */
export default function PhoneAlerts({ name, picked }: { name: string; picked: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<PhoneState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { phoneState().then(setState, () => setState("cannot")); }, []);
  const run = async (action: () => Promise<string | null | void>) => {
    setBusy(true);
    setError("");
    setError((await action().catch(() => "That didn\u2019t work. Check your connection and try again.")) || "");
    setState(await phoneState().catch(() => "off" as const));
    setBusy(false);
    router.refresh();
  };
  return (
    <div className="edit phone-alerts">
      <h2>This phone</h2>
      <p aria-live="polite">{state ? SAYS[state] : "Checking this phone."}</p>
      {state === "on" && !picked && <p className="edit-error">{name} isn&rsquo;t picked below, so nothing will be sent yet.</p>}
      {state === "off" && <div className="edit-buttons"><button className="is-main" type="button" disabled={busy} onClick={() => run(startAlerts)}>{busy ? "Turning on" : "Turn on alerts"}</button></div>}
      {state === "on" && <div className="edit-buttons"><button type="button" disabled={busy} onClick={() => run(stopAlerts)}>{busy ? "Turning off" : "Turn off alerts"}</button></div>}
      {error && <p role="alert" className="edit-error">{error}</p>}
    </div>
  );
}
