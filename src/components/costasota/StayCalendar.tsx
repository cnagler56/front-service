"use client";

import { useState, useSyncExternalStore } from "react";
import { addDays, overlaps, type Stay } from "./booked";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n: number) => String(n).padStart(2, "0");
const named = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleDateString("en-US", { timeZone: "UTC", ...options });

const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const never = () => () => {};
/** The visitor's date, or null while the page is still the prebuilt copy, which doesn't know what day it is. */
const useToday = () => useSyncExternalStore(never, localToday, () => null);

const monthAfter = (iso: string, n: number) => {
  const [y, m] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 10);
};

type Props = { arrive: string; leave: string; booked: Stay[] | null; onPick: (arrive: string, leave: string) => void };

export default function StayCalendar({ arrive, leave, booked, onPick }: Props) {
  const today = useToday();
  const [skip, setSkip] = useState(0);
  if (!today) return <div className="cal" />;

  const stays = booked ?? [];
  const choosingLeave = !!arrive && !leave;
  const canLeave = (day: string) => choosingLeave && day > arrive && !overlaps(stays, arrive, day);
  const canArrive = (day: string) => day >= today && !overlaps(stays, day, addDays(day, 1));
  const nights = arrive && leave > arrive ? (Date.parse(leave) - Date.parse(arrive)) / 86_400_000 : 0;
  const prompt = nights ? `${nights} ${nights === 1 ? "night" : "nights"}. Pick another day to start over.`
    : choosingLeave ? "Now pick the day you leave." : "Pick the day you arrive.";
  const pick = (day: string) => (canLeave(day) ? onPick(arrive, day) : onPick(day, ""));

  return (
    <div className="cal">
      <div className="cal-bar">
        <p aria-live="polite">{prompt}</p>
        <button type="button" disabled={skip === 0} onClick={() => setSkip(skip - 1)}>Earlier</button>
        <button type="button" disabled={skip === 22} onClick={() => setSkip(skip + 1)}>Later</button>
      </div>
      <div className="cal-months">
        {[skip, skip + 1].map((n) => {
          const first = monthAfter(today, n);
          const days = (Date.parse(monthAfter(first, 1)) - Date.parse(first)) / 86_400_000;
          return (
            <div key={first} className="cal-month">
              <h2>{named(first, { month: "long", year: "numeric" })}</h2>
              <div className="cal-grid">
                {WEEKDAYS.map((d) => <span key={d} aria-hidden="true">{d}</span>)}
                {Array.from({ length: days }, (_, i) => {
                  const day = addDays(first, i);
                  const taken = day >= today && overlaps(stays, day, addDays(day, 1));
                  const end = day === arrive || day === leave;
                  const look = end ? "cal-end" : arrive && leave && day > arrive && day < leave ? "cal-in" : taken ? "cal-taken" : undefined;
                  return (
                    <button key={day} type="button" className={look} aria-pressed={end}
                      style={i === 0 ? { gridColumnStart: new Date(first).getUTCDay() + 1 } : undefined}
                      disabled={!canArrive(day) && !canLeave(day)} onClick={() => pick(day)}
                      aria-label={named(day, { weekday: "long", month: "long", day: "numeric" }) + (taken ? ", booked" : "")}>
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <p className="cal-note">
        {booked ? <>Crossed-out nights are <span className="cal-taken">booked</span>. We&rsquo;ll confirm the rest when you write.</>
          : "Pick any dates you like. We’ll write back to say if the house is open."}
      </p>
    </div>
  );
}
