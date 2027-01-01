/** Where the site lives. Set to "" when it moves to its own domain. */
export const BASE = "/dance";

export const HOME = BASE || "/";
export const SCHEDULE = `${BASE}/schedule`;
export const PLAN = `${BASE}/plan`;
export const TEAM = `${BASE}/team`;
export const COMPETITION = `${TEAM}/competition`;
export const VIDEOS = `${TEAM}/videos`;
/** Where a team's admin says who else can post. */
export const TEAM_ADMIN = `${TEAM}/admin`;
export const FEEDBACK = `${BASE}/feedback`;
/** For whoever runs this site. Linked from the footer, not the menu. */
export const ADMIN = `${BASE}/admin`;
export const PAST = `${BASE}/results`;
export const GOING = `${BASE}/going`;

/** The menu, in order. My team joins it for anyone who says they're with one. A new page needs a line here and a folder in dance/. */
export const PAGES = [
  { href: HOME, label: "Home" },
  { href: SCHEDULE, label: "Schedule" },
  { href: PLAN, label: "My plan" },
  { href: PAST, label: "Past results" },
  { href: GOING, label: "Going" },
  { href: FEEDBACK, label: "Feedback" },
];

/** Official places to check, all outside this site. */
export const OFFICIAL = {
  order: "https://www.varsity.com/wp-content/uploads/2026/12/27-College-Order-12.22.2.pdf",
  event: "https://tv.varsity.com/events/2B8tZiZEzwj7FtM4/information",
  live: "https://tv.varsity.com/events/2B8tZiZEzwj7FtM4/live",
  results: "https://tv.varsity.com/results",
  tickets: "https://disneyevent.com/27college",
};

/** Where each year in results.json came from. */
export const PAST_SOURCES = [
  { year: 2026, href: "https://tv.varsity.com/events/14479062-2026-uca-uda-college-cheerleading-and-dance-team-national-championship/results?tab=dance" },
  { year: 2025, href: "https://tv.varsity.com/events/12789328-2025-uca-uda-college-cheerleading-dance-team-national-championship/results" },
  { year: 2024, href: "https://tv.varsity.com/articles/11867681" },
  { year: 2023, href: "https://tv.varsity.com/events/7976194/results" },
  { year: 2022, href: "https://tv.varsity.com/events/7150714-2022-uca-uda-college-cheerleading-and-dance-team-national-championship/results" },
];
