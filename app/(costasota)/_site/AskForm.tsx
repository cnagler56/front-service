"use client";

import Link from "next/link";
import { useState } from "react";
import { overlaps, type Stay } from "./booked";
import { MAX_GUESTS } from "./guests";
import { AVAILABILITY } from "./pages";
import { askForDates } from "./requestActions";
import { useTrip } from "./trip";

const readable = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric" });

/** Sends the dates to the owners. `website` is a trap: it's off screen, so only robots fill it in. */
export default function AskForm({ booked, title, email }: { booked: Stay[] | null; title: string; email: string }) {
  const { guests, arrive, leave, change } = useTrip();
  const [who, setWho] = useState({ name: "", email: "", message: "", website: "" });
  const [error, setError] = useState("");
  const [state, setState] = useState<"" | "busy" | "sent">("");
  const type = (key: keyof typeof who) => ({
    value: who[key],
    onChange: (e: { target: { value: string } }) => { const v = e.target.value; setWho((now) => ({ ...now, [key]: v })); setError(""); },
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (leave <= arrive) return setError("The leaving date needs to be after the arriving date.");
    if (booked && overlaps(booked, arrive, leave)) return setError("Some of those nights are already booked. The Availability page shows which ones are open.");
    setError("");
    setState("busy");
    const result = await askForDates({ arrive, leave, guests, ...who }).catch(() => ({ error: "That didn\u2019t send. Check your connection and try again." }));
    if ("error" in result) { setError(result.error); setState(""); } else setState("sent");
  };

  if (state === "sent") {
    return (
      <section className="ask" id="ask">
        <h1>Thanks, we have your dates</h1>
        <p className="ask-sent" role="status">
          You asked about {readable(arrive)} to {readable(leave)} for {guests} {guests === 1 ? "person" : "people"}. We&rsquo;ll write back
          to {who.email.trim()}. Nothing is booked until you hear from us.
        </p>
        <button className="button" type="button" onClick={() => setState("")}>Ask about other dates</button>
      </section>
    );
  }
  return (
    <section className="ask" id="ask">
      <h1>{title}</h1>
      <form onSubmit={submit}>
        <label>Arriving
          <input type="date" required value={arrive} onChange={(e) => { change({ arrive: e.target.value }); setError(""); }} />
        </label>
        <label>Leaving
          <input type="date" required value={leave} onChange={(e) => { change({ leave: e.target.value }); setError(""); }} />
        </label>
        <label>People
          <select value={guests} onChange={(e) => change({ guests: Number(e.target.value) })}>
            {Array.from({ length: MAX_GUESTS }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </label>
        <div className="ask-who">
          <label>Your name<input required maxLength={100} autoComplete="name" {...type("name")} /></label>
          <label>Your email<input type="email" required maxLength={200} autoComplete="email" {...type("email")} /></label>
          <label className="ask-message">Anything we should know? <textarea rows={2} maxLength={1500} {...type("message")} /></label>
          <label className="ask-trap" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" {...type("website")} /></label>
        </div>
        <button className="button" type="submit" disabled={state === "busy"}>{state === "busy" ? "Sending" : "Send request"}</button>
        {error && <p className="ask-error" role="alert">{error}</p>}
      </form>
      <p className="ask-note">
        You can also pick your dates on the <Link href={AVAILABILITY}>calendar</Link>, or write to us at <a href={`mailto:${email}`}>{email}</a>.
      </p>
    </section>
  );
}
