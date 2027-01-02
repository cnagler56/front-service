/** Where the site lives. Set to "" when it moves to its own domain. */
export const BASE = "/dance";
/** The address links and previews are written with. Change it with BASE. */
export const SITE = "https://www.just4ag.com";
export const NAME = "College Nationals 2027";

export const HOME = BASE || "/";
export const SCHEDULE = `${BASE}/schedule`;
export const PLAN = `${BASE}/plan`;
export const TEAM = `${BASE}/team`;
export const WEEKEND = `${TEAM}/weekend`;
export const COMPETITION = `${TEAM}/competition`;
export const VIDEOS = `${TEAM}/videos`;
/** Where a team's admin says who else can post. */
export const TEAM_ADMIN = `${TEAM}/admin`;
export const FEEDBACK = `${BASE}/feedback`;
/** For whoever runs this site. Linked from the footer, not the menu. */
export const ADMIN = `${BASE}/admin`;
/** For a helper with a code to fill in semifinals and finals. Not linked. */
export const ROUNDS = `${BASE}/rounds`;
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

/** Kept on the phone, so they open with no signal. */
export const KEPT = [...PAGES.map((p) => p.href), TEAM, WEEKEND, COMPETITION, VIDEOS];

/** Official places to check, all outside this site. */
export const OFFICIAL = {
  order: "https://www.varsity.com/wp-content/uploads/2026/12/27-College-Order-12.22.2.pdf",
  event: "https://tv.varsity.com/events/2B8tZiZEzwj7FtM4/information",
  live: "https://tv.varsity.com/events/2B8tZiZEzwj7FtM4/live",
  results: "https://tv.varsity.com/results",
  tickets: "https://disneyevent.com/27college",
  guide: "https://www.varsity.com/wp-content/uploads/2026/12/27-College-Event-Information-5-2.pdf",
  parking: "https://www.eventswithdisney.com/profile/form/index.cfm?PKformID=0x987545abcd",
  venue: "https://www.espnwwos.com/a-z-guide",
  rules: "https://disneyworld.disney.go.com/park-rules/",
  food: "https://www.espnwwos.com/complex/services/complex-dining",
};

const EVENTS = "https://tv.varsity.com/events";
/** Where each year's past results came from. */
export const PAST_SOURCES = {
  dance: [
    { year: 2026, href: `${EVENTS}/14479062-2026-uca-uda-college-cheerleading-and-dance-team-national-championship/results?tab=dance` },
    { year: 2025, href: `${EVENTS}/12789328-2025-uca-uda-college-cheerleading-dance-team-national-championship/results` },
    { year: 2024, href: "https://tv.varsity.com/articles/11867681" },
    { year: 2023, href: `${EVENTS}/7976194/results` },
    { year: 2022, href: `${EVENTS}/7150714-2022-uca-uda-college-cheerleading-and-dance-team-national-championship/results` },
  ],
  cheer: [
    { year: 2026, href: `${EVENTS}/14479062-2026-uca-uda-college-cheerleading-and-dance-team-national-championship/results?tab=cheer` },
    { year: 2025, href: `${EVENTS}/12789328-2025-uca-uda-college-cheerleading-dance-team-national-championship/results` },
    { year: 2024, href: `${EVENTS}/11267291-2024-uca-uda-college-cheerleading-dance-team-national-championship/results` },
    { year: 2023, href: `${EVENTS}/7976194/results` },
    { year: 2022, href: `${EVENTS}/7150714-2022-uca-uda-college-cheerleading-and-dance-team-national-championship/results` },
  ],
};
