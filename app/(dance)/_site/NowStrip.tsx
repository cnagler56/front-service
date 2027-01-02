"use client";

import { FLOOR_NAMES, school, type Slot } from "./schedule";
import { useNow, useSport } from "./store";
import { useTimes, weekday } from "./time";

const DAY = 86_400_000;
const who = (s: Slot) => (s.school ? school.get(s.school)!.name : "Team to be announced");

/** Counts down to the event, then shows each floor's current and next team by the printed schedule. */
export default function NowStrip() {
  const now = useNow();
  const { time } = useTimes();
  const { FIRST, LAST, onNow } = useSport().guide;
  if (now === null) return <div className="now" />;
  if (now >= LAST) return <p className="now now-line">The 2027 championship has finished.</p>;
  if (now < FIRST) {
    const days = Math.floor((FIRST - now) / DAY);
    const hours = Math.floor(((FIRST - now) % DAY) / 3_600_000);
    return (
      <p className="now now-line">
        {days > 0 ? `${days} ${days === 1 ? "day" : "days"}` : hours > 0 ? `${hours} ${hours === 1 ? "hour" : "hours"}` : "Less than an hour"} until the first routine, Friday at {time(FIRST)}
      </p>
    );
  }
  return (
    <section className="now" aria-label="On the floors now">
      <div className="now-floors">
        {onNow(now).map(({ floor, current, next }) => (
          <div key={floor}>
            <h2>{FLOOR_NAMES[floor]}</h2>
            <p><b>{current ? who(current) : "Between sessions"}</b>{current && <span>{current.division} {current.round}</span>}</p>
            <p className="now-next">{next ? <>Next: {who(next)}, {next.start - now > DAY / 2 && `${weekday(next.day)} `}{time(next.start)}</> : "Finished for the weekend"}</p>
          </div>
        ))}
      </div>
      <p className="now-note">Going by the printed times. The event can run ahead or behind.</p>
    </section>
  );
}
