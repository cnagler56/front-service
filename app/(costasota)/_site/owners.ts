/** Who can log in. The first one runs the site and hands out the passwords. */
export const OWNERS = ["cnagel", "snagel", "svickerman"];
export const KEEPER = OWNERS[0];
/** The ones who host guests. Only they get notified of requests and are sent shared notes. */
export const HOSTS = OWNERS.filter((o) => o !== KEEPER);

/** A note on one day of the calendar. The person who wrote it gets it, and if it's shared, so do the hosts. */
export type Note = { id: string; day: string; text: string; by: string; shared: boolean };

/** Dates a guest asked about on the Contact page. `unsent` means nobody who was picked could be reached. */
export type Request = {
  id: string; at: string; name: string; email: string; arrive: string; leave: string; guests: number; message: string; unsent?: true;
};
/** Who is notified of requests, by username. Their phones are kept apart, in phones.ts. */
export type Alerts = Record<string, { on: boolean; email: string }>;
