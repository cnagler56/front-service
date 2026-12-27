/** Who can log in. The first one runs the site and hands out the passwords. */
export const OWNERS = ["cnagel", "snagel", "svickerman"];
export const KEEPER = OWNERS[0];
/** The ones who host guests. Only they get notified of requests and write notes on the calendar. */
export const HOSTS = OWNERS.filter((o) => o !== KEEPER);

/** A note on one day of the calendar. Unless it's shared, only the person who wrote it ever gets it. */
export type Note = { id: string; day: string; text: string; by: string; shared: boolean };

/** Dates a guest asked about on the Contact page. `unsent` means the email to the owners failed. */
export type Request = {
  id: string; at: string; name: string; email: string; arrive: string; leave: string; guests: number; message: string; unsent?: true;
};
/** Who is emailed about requests, by username. */
export type Alerts = Record<string, { on: boolean; email: string }>;
