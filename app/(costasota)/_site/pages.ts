/** Where the site lives. Set to "" when it moves to its own domain. */
export const BASE = "/costasota";

export const HOME = BASE || "/";
/** For the owners. Last in the menu, as "Owner login" or "Admin". */
export const ADMIN = `${BASE}/admin`;
/** Cookie that says an owner is signed in, so the menu can say "Admin". It opens nothing by itself. */
export const OWNER_HINT = "costasota_owner";
export const CONTACT = `${BASE}/contact`;

/** The menu, in order. */
export const PAGES = [
  { href: `${BASE}/beds`, label: "Beds" },
  { href: `${BASE}/photos`, label: "Photos" },
  { href: `${BASE}/things-to-do`, label: "Things to do" },
  { href: `${BASE}/reviews`, label: "Reviews" },
  { href: CONTACT, label: "Contact" },
];
