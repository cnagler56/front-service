"use client";

import { useState } from "react";
import { MAX_GUESTS } from "./BedPlan";
import { overlaps, type Stay } from "./booked";
import { useGuests } from "./guests";
import StayCalendar from "./StayCalendar";

const EMAIL = "info.costasota@gmail.com";

const readable = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" });

/** No server behind it yet: it writes the email and hands it to the visitor's own mail app. */
export default function AskForm({ booked }: { booked: Stay[] | null }) {
  const { guests, setGuests } = useGuests();
  const [arrive, setArrive] = useState("");
  const [leave, setLeave] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (leave <= arrive) {
      setError("The leaving date needs to be after the arriving date.");
      return;
    }
    if (booked && overlaps(booked, arrive, leave)) {
      setError("Some of those nights are already booked. The crossed-out ones on the calendar are taken.");
      return;
    }
    setError("");
    const body = `Hi,\n\nIs Costa Sota open for these dates?\n\nArriving: ${readable(arrive)}\nLeaving: ${readable(leave)}\nPeople: ${guests}\n\nThanks!`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Dates at Costa Sota")}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section className="ask" id="ask">
      <h1>When are you thinking?</h1>
      <div className="ask-cols">
        <div>
          <form onSubmit={submit}>
            <label>Arriving
              <input type="date" required value={arrive} onChange={(e) => { setArrive(e.target.value); setError(""); }} />
            </label>
            <label>Leaving
              <input type="date" required value={leave} aria-invalid={!!error} aria-describedby={error ? "ask-error" : undefined}
                onChange={(e) => { setLeave(e.target.value); setError(""); }} />
            </label>
            <label>People
              <select value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
                {Array.from({ length: MAX_GUESTS }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
              </select>
            </label>
            <button className="button" type="submit">Write the email</button>
            {error && <p id="ask-error" className="ask-error" role="alert">{error}</p>}
          </form>
          <p className="ask-note">
            This opens your own email with the dates filled in. You can also write to us
            at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
          </p>
        </div>
        <StayCalendar arrive={arrive} leave={leave} booked={booked}
          onPick={(a, l) => { setArrive(a); setLeave(l); setError(""); }} />
      </div>
    </section>
  );
}
