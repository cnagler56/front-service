import Link from "next/link";
import { ADMIN, OFFICIAL } from "./pages";

/** The way back is a plain link, not next/link: Just4Ag has its own root layout, so this is a full page load. */
export default function SiteFooter() {
  return (
    <footer className="site-foot">
      <p>
        An unofficial fan guide, not connected with UCA, UDA, Varsity or ESPN. Times come from the order of competition dated December 22, 2026 and can change.
        Check the <a href={OFFICIAL.order} target="_blank" rel="noopener">official order</a> before you rely on one.
      </p>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/">Back to Just4Ag</a>
      <Link href={ADMIN}>Site admin</Link>
    </footer>
  );
}
