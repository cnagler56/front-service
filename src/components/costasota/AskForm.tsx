"use client";

import { useState } from "react";
import { MAX_GUESTS } from "./BedPlan";
import Logo from "./Logo";

const EMAIL = "info.costasota@gmail.com";

const readable = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" });

/** No server behind it yet: it writes the email and hands it to the visitor's own mail app. */
export default function AskForm({ guests, onGuests }: { guests: number; onGuests: (n: number) => void }) {
  const [arrive, setArrive] = useState("");
  const [leave, setLeave] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (leave <= arrive) {
      setError("The leaving date needs to be after the arriving date.");
      return;
    }
    setError("");
    const body = `Hi,\n\nIs Costa Sota open for these dates?\n\nArriving: ${readable(arrive)}\nLeaving: ${readable(leave)}\nPeople: ${guests}\n\nThanks!`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Dates at Costa Sota")}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section className="ask" id="ask">
      <div className="ask-main">
        <h2>When are you thinking?</h2>
        <form onSubmit={submit}>
          <label>Arriving
            <input type="date" required value={arrive} onChange={(e) => setArrive(e.target.value)} />
          </label>
          <label>Leaving
            <input type="date" required value={leave} aria-invalid={!!error} aria-describedby={error ? "ask-error" : undefined}
              onChange={(e) => { setLeave(e.target.value); setError(""); }} />
          </label>
          <label>People
            <select value={guests} onChange={(e) => onGuests(Number(e.target.value))}>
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
      <footer>
        <Logo className="ask-logo" />
        <p>Scott &amp; Sue Vickerman<br />Scott &amp; Jean Nagel</p>
        <p>Coco Bay Estates, Lot 31<br />Coco, Guanacaste, Costa Rica</p>
        <p>
          <a href="https://www.instagram.com/costasota31/">Instagram</a><br />
          <a href="https://www.facebook.com/profile.php?id=61554806332099">Facebook</a>
        </p>
        {/* Remove when the site moves to its own domain. A plain link: Just4Ag is a separate root layout. */}
        <p><a href="/home">Back to Just4Ag</a></p>
      </footer>
    </section>
  );
}
