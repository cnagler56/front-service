"use client";

import { useState } from "react";
import { nightsBetween, type Booking } from "./booked";
import { markBooked, removeBooking, type Saved } from "./ownerActions";

type Props = {
  ready: boolean;
  /** Whether this person can write notes on days. */
  notes: boolean;
  /** The days being marked. `leave` is empty until the second one is picked. */
  arrive: string;
  leave: string;
  /** The booking that was clicked, or "feed" for one that came from Airbnb or Vrbo. */
  selected: Booking | "feed" | null;
  say: (iso: string) => string;
  onSaved: (marked: Booking[]) => void;
  onClear: () => void;
};

/** The left column for signed-in owners: mark the picked days as booked, or look at and remove a booking. */
export default function OwnerPanel({ ready, notes, arrive, leave, selected, say, onSaved, onClear }: Props) {
  const [note, setNote] = useState("");
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action: () => Promise<Saved>) => {
    setBusy(true);
    setError("");
    const result = await action().catch((): Saved => ({ error: "That didn\u2019t save. Check your connection and try again." }));
    setBusy(false);
    if ("error" in result) setError(result.error);
    else onSaved(result.marked);
  };
  const stay = (from: string, to: string) => {
    const n = nightsBetween(from, to);
    return <p><b>{say(from)} to {say(to)}</b><br />{n} {n === 1 ? "night" : "nights"}</p>;
  };
  const problem = error && <p role="alert" className="avail-error">{error}</p>;

  if (!ready) return <p>Owners will be able to mark booked days here once the site has somewhere to save them.</p>;
  if (selected === "feed") return <><p><b>Booked</b><br />This one comes from your Airbnb or Vrbo calendar, so change it there.</p><button type="button" onClick={onClear}>Close</button></>;
  if (selected) {
    return (
      <>
        {stay(selected.start, selected.end)}
        {selected.note && <p className="avail-note">{selected.note}</p>}
        {sure ? (
          <>
            <p>Open these days again?</p>
            <div className="avail-buttons">
              <button type="button" disabled={busy} onClick={() => run(() => removeBooking(selected.id))}>{busy ? "Saving" : "Yes, remove"}</button>
              <button type="button" disabled={busy} onClick={() => setSure(false)}>Keep it</button>
            </div>
          </>
        ) : (
          <div className="avail-buttons">
            <button type="button" onClick={() => setSure(true)}>Remove booking</button>
            <button type="button" onClick={onClear}>Close</button>
          </div>
        )}
        {problem}
      </>
    );
  }
  if (!arrive) return <p><b>Mark days as booked</b><br />Pick the day they arrive, then the day they leave. Click a booking to see or remove it.{notes && " Click any day to add a note."}</p>;
  if (!leave) return <><p><b>Arriving {say(arrive)}</b><br />Now pick the day they leave{notes && ", or add a note below"}.</p><button type="button" onClick={onClear}>Clear</button></>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); void run(() => markBooked(arrive, leave, note)); }}>
      {stay(arrive, leave)}
      <label>Booking note, all owners see it
        <input value={note} maxLength={200} placeholder="Who's staying" onChange={(e) => setNote(e.target.value)} />
      </label>
      <div className="avail-buttons">
        <button className="is-main" type="submit" disabled={busy}>{busy ? "Saving" : "Mark as booked"}</button>
        <button type="button" disabled={busy} onClick={onClear}>Clear</button>
      </div>
      {problem}
    </form>
  );
}
