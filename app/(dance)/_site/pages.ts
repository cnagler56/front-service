/** Where the site lives. Set to "" when it moves to its own domain. */
export const BASE = "/dance";

export const HOME = BASE || "/";
export const SCHEDULE = `${BASE}/schedule`;
export const PLAN = `${BASE}/plan`;
export const GOING = `${BASE}/going`;

/** The menu, in order. A new page needs a line here and a folder in dance/. */
export const PAGES = [
  { href: HOME, label: "Home" },
  { href: SCHEDULE, label: "Schedule" },
  { href: PLAN, label: "My plan" },
  { href: GOING, label: "Going" },
];

/** Official places to check, all outside this site. */
export const OFFICIAL = {
  order: "https://www.varsity.com/wp-content/uploads/2026/12/27-College-Order-12.22.2.pdf",
  event: "https://tv.varsity.com/events/2B8tZiZEzwj7FtM4/information",
  live: "https://tv.varsity.com/events/2B8tZiZEzwj7FtM4/live",
  results: "https://tv.varsity.com/results",
  tickets: "https://disneyevent.com/27college",
};
