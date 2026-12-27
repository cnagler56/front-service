"use client";

import { useActionState, useState } from "react";
import { changePassword, givePassword, type Changed } from "./adminActions";

export function ChangePassword({ name, shortest }: { name: string; shortest: number }) {
  const [result, action, busy] = useActionState<Changed, FormData>(changePassword, {});
  return (
    <form className="edit logins-own" action={action}>
      <input type="hidden" name="username" value={name} autoComplete="username" />
      <div><label htmlFor="now">Current password</label><input id="now" name="now" type="password" required autoComplete="current-password" /></div>
      <div>
        <label htmlFor="next">New password</label>
        <input id="next" name="next" type="password" required minLength={shortest} autoComplete="new-password" />
        <p className="edit-hint">At least {shortest} characters.</p>
      </div>
      <div><label htmlFor="again">New password again</label><input id="again" name="again" type="password" required autoComplete="new-password" /></div>
      <div className="edit-buttons"><button className="is-main" type="submit" disabled={busy}>{busy ? "Saving" : "Change password"}</button></div>
      <p aria-live="polite">{result.error ? <span className="edit-error">{result.error}</span> : result.done && "Password changed. Anywhere else you were logged in will ask for it."}</p>
    </form>
  );
}

/** For whoever hands out passwords: one row for each of the other owners. */
export function OtherLogins({ others }: { others: { name: string; ready: boolean }[] }) {
  const [asking, setAsking] = useState("");
  const [busy, setBusy] = useState("");
  const [made, setMade] = useState<Record<string, { password: string } | { error: string }>>({});

  const make = async (name: string) => {
    setAsking("");
    setBusy(name);
    const result = await givePassword(name).catch(() => ({ error: "That didn\u2019t work. Check your connection and try again." }));
    setMade((now) => ({ ...now, [name]: result }));
    setBusy("");
  };

  return (
    <ul className="edit logins-others">
      {others.map(({ name, ready }) => {
        const result = made[name];
        const has = ready || (result && "password" in result);
        return (
          <li key={name}>
            <h3>{name}</h3>
            {asking === name ? (
              <>
                <p>Their current password will stop working.</p>
                <div className="edit-buttons">
                  <button type="button" onClick={() => make(name)}>Yes, reset it</button>
                  <button type="button" onClick={() => setAsking("")}>Keep it</button>
                </div>
              </>
            ) : (
              <div className="edit-buttons">
                <button type="button" disabled={busy === name} onClick={() => (has ? setAsking(name) : make(name))}>
                  {busy === name ? "Creating" : has ? "Reset password" : "Create password"}
                </button>
              </div>
            )}
            <div aria-live="polite">
              {result && "error" in result && <p className="edit-error">{result.error}</p>}
              {result && "password" in result && asking !== name && (
                <><p><output>{result.password}</output></p><p className="edit-hint">Copy it now and send it to them. It won&rsquo;t be shown again.</p></>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
