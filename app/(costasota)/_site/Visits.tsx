"use client";

import { Analytics } from "@vercel/analytics/next";
import { ADMIN, LOGIN } from "./pages";

/** Counts page views with Vercel Web Analytics, leaving out the owners' own pages. */
export default function Visits() {
  return <Analytics beforeSend={(e) => ([ADMIN, LOGIN].some((p) => new URL(e.url).pathname.startsWith(p)) ? null : e)} />;
}
