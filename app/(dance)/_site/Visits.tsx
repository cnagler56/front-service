"use client";

import { Analytics } from "@vercel/analytics/next";
import { ADMIN, ROUNDS, TEAM_ADMIN } from "./pages";

const PRIVATE = [ADMIN, TEAM_ADMIN, ROUNDS];

/** Counts page views in Vercel. Sends the page only: what follows a ? or # can hold picked schools or a team's code. */
export default function Visits() {
  return (
    <Analytics
      beforeSend={(e) => {
        const { origin, pathname } = new URL(e.url);
        return PRIVATE.some((p) => pathname.startsWith(p)) ? null : { ...e, url: origin + pathname };
      }}
    />
  );
}
