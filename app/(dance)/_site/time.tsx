"use client";

import { useSaved } from "./store";

const ZONES = [
  { id: "America/New_York", label: "Eastern (Orlando)" },
  { id: "America/Chicago", label: "Central" },
  { id: "America/Denver", label: "Mountain" },
  { id: "America/Los_Angeles", label: "Pacific" },
];

/** Shows times in the zone the visitor chose. Days always stay the event's own days. */
export function useTimes() {
  const [saved] = useSaved("zone");
  const zone = ZONES.find((z) => z.id === saved) ?? ZONES[0];
  const format = new Intl.DateTimeFormat("en-US", { timeZone: zone.id, hour: "numeric", minute: "2-digit" });
  return { zone: zone.label, time: (ms: number) => format.format(ms) };
}

export function ZonePicker() {
  const [saved, save] = useSaved("zone");
  return (
    <label className="field">
      Times shown in
      <select value={saved || ZONES[0].id} onChange={(e) => save(e.target.value)}>
        {ZONES.map((z) => <option key={z.id} value={z.id}>{z.label}</option>)}
      </select>
    </label>
  );
}

const dayFormat = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" });
export const dayName = (day: string) => dayFormat.format(Date.parse(day));
export const weekday = (day: string) => dayName(day).split(",")[0];
