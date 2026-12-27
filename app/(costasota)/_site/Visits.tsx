"use client";

import { Analytics } from "@vercel/analytics/next";
import { ADMIN } from "./pages";

/** Counts page views with Vercel Web Analytics, leaving out the owners' own admin page. */
export default function Visits() {
  return <Analytics beforeSend={(e) => (new URL(e.url).pathname.startsWith(ADMIN) ? null : e)} />;
}
