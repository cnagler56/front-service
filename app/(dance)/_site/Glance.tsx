"use client";

import { BLOCKS, DAYS, FLOOR_NAMES, FLOORS } from "./schedule";
import { dayName, useTimes } from "./time";

/** Which divisions are on which floor, day by day. */
export default function Glance() {
  const { time } = useTimes();
  return DAYS.map((day) => (
    <section key={day} className="glance">
      <h3>{dayName(day)}</h3>
      <div className="glance-floors">
        {FLOORS.map((floor) => (
          <div key={floor}>
            <h4>{FLOOR_NAMES[floor]}</h4>
            <ul>
              {BLOCKS.filter((b) => b.day === day && b.floor === floor).map((b) => (
                <li key={b.division + b.round}><span className="time">{time(b.start)}</span> {b.division} {b.round}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  ));
}
