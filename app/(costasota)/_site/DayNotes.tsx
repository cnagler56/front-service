"use client";

import { useState } from "react";
import { addNote, removeNote } from "./ownerActions";
import { HOSTS, type Note } from "./owners";

/** Notes on one day of the calendar, for owners. `notes` only holds what this person may see. */
export default function DayNotes({ day, said, notes, me, onSaved }: { day: string; said: string; notes: Note[]; me: string; onSaved: (notes: Note[]) => void }) {
  const [text, setText] = useState("");
  const [shared, setShared] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const others = HOSTS.filter((h) => h !== me);
  const everyone = (first: string) => [first, ...others.slice(0, -1)].join(", ") + ` and ${others.at(-1)}`;

  const run = async (action: () => ReturnType<typeof removeNote>) => {
    setBusy(true);
    setError("");
    const result = await action().catch(() => ({ error: "That didn\u2019t save. Check your connection and try again." }));
    setBusy(false);
    if ("error" in result) return setError(result.error);
    setText("");
    onSaved(result.notes);
  };

  return (
    <form className="day-notes" onSubmit={(e) => { e.preventDefault(); void run(() => addNote(day, text, shared)); }}>
      <h3>Notes for {said}</h3>
      {notes.map((n) => (
        <div key={n.id}>
          <p className="avail-note">{n.text}</p>
          <p className="day-notes-who">
            {n.by !== me ? `From ${n.by}` : n.shared ? `${everyone("You")} see this` : "Only you see this"}
            {n.by === me && <button type="button" disabled={busy} onClick={() => run(() => removeNote(n.id))}>Remove</button>}
          </p>
        </div>
      ))}
      <label>New note
        <textarea rows={2} maxLength={500} required value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <fieldset>
        <legend>Who can see it</legend>
        <label><input type="radio" name="shared" checked={!shared} onChange={() => setShared(false)} />Just me</label>
        <label><input type="radio" name="shared" checked={shared} onChange={() => setShared(true)} />{everyone("Me")}</label>
      </fieldset>
      <div className="avail-buttons"><button type="submit" disabled={busy}>{busy ? "Saving" : "Save note"}</button></div>
      {error && <p role="alert" className="avail-error">{error}</p>}
    </form>
  );
}
