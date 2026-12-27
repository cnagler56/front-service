/** Where the site lives. Set to "" when it moves to its own domain. */
export const BASE = "/costasota";

export const HOME = BASE || "/";
/** For the owners. Not in the menu. */
export const ADMIN = `${BASE}/admin`;
export const CONTACT = `${BASE}/contact`;

/** The menu, in order. */
export const PAGES = [
  { href: `${BASE}/beds`, label: "Beds" },
  { href: `${BASE}/photos`, label: "Photos" },
  { href: `${BASE}/things-to-do`, label: "Things to do" },
  { href: `${BASE}/reviews`, label: "Reviews" },
  { href: CONTACT, label: "Contact" },
];
