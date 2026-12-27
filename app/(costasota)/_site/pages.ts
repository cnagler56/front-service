/** Where the site lives. Set to "" when it moves to its own domain. */
export const BASE = "/costasota";

export const HOME = BASE || "/";
/** Only owners see this in the menu, and only they can open it. */
export const ADMIN = `${BASE}/admin`;
export const EDIT = `${ADMIN}/edit`;
export const REQUESTS = `${ADMIN}/requests`;
export const LOGINS = `${ADMIN}/logins`;
export const MEDIA = `${BASE}/media`;
/** Lets a phone add the site to its home screen as an app. */
export const APP = `${BASE}/app.webmanifest`;
export const LOGIN = `${BASE}/login`;
/** Tells the menu whether to show Admin and Logout, or Login. It opens nothing by itself. */
export const ROLE_COOKIE = "costasota_role";
export const AVAILABILITY = `${BASE}/availability`;
export const CLUB = `${BASE}/club`;
export const CONTACT = `${BASE}/contact`;

/** The menu, in order. */
export const PAGES = [
  { href: HOME, label: "Home" },
  { href: `${BASE}/photos`, label: "Photos" },
  { href: `${BASE}/things-to-do`, label: "Things to do" },
  { href: CLUB, label: "The club" },
  { href: `${BASE}/reviews`, label: "Reviews" },
  { href: AVAILABILITY, label: "Availability" },
  { href: `${BASE}/beds`, label: "Beds" },
  { href: CONTACT, label: "Contact" },
];
