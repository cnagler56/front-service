import { START } from "./content";
import Logo from "./Logo";
import { getContent } from "./siteContent";

export default async function SiteFooter() {
  const { hosts, address, instagram, facebook } = (await getContent().catch(() => START)).contact;
  return (
    <footer className="site-foot">
      <Logo className="foot-logo" words />
      <p className="foot-lines">{hosts}</p>
      <p className="foot-lines">{address}</p>
      <p className="foot-links">
        {instagram && <a href={instagram} target="_blank" rel="noopener">Instagram</a>}
        {facebook && <a href={facebook} target="_blank" rel="noopener">Facebook</a>}
      </p>
    </footer>
  );
}
