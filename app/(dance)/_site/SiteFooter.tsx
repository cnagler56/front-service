/** A plain link, not next/link: Just4Ag has its own root layout, so this is a full page load. */
export default function SiteFooter() {
  return (
    <footer className="site-foot">
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/">Back to Just4Ag</a>
    </footer>
  );
}
