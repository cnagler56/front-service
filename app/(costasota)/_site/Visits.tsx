"use client";

import { Analytics } from "@vercel/analytics/next";
import { ADMIN, LOGIN } from "./pages";

/** Counts page views with Vercel Web Analytics, leaving out the owners' own pages. */
export default function Visits() {
  return <Analytics beforeSend={(e) => ([ADMIN, LOGIN].includes(new URL(e.url).pathname) ? null : e)} />;
}
