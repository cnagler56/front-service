/** A stay, as ISO dates. `end` is the morning they leave, so that night is free. */
export type Stay = { start: string; end: string };

/** A stay an owner marked. The note is only ever sent to signed-in owners. `request` is the guest request it came from. */
export type Booking = Stay & { id: string; note: string; request?: string };

const DAY = 86_400_000;
export const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);

export const nightsBetween = (start: string, end: string) => (Date.parse(end) - Date.parse(start)) / DAY;

export const isDate = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) && addDays(s, 0) === s;

/** True if any night from `from` up to (not including) `to` is taken. */
export const overlaps = (stays: Stay[], from: string, to: string) => stays.some((s) => s.start < to && s.end > from);
