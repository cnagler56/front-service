/** Where the site lives. Set to "" when it moves to its own domain. */
export const BASE = "/dance";

export const HOME = BASE || "/";

/** The menu, in order. A new page needs a line here and a folder in dance/. */
export const PAGES = [{ href: HOME, label: "Home" }];
