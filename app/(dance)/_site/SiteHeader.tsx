import Link from "next/link";
import Menu from "./Menu";
import { HOME } from "./pages";
import SportSwitch from "./SportSwitch";

export default function SiteHeader() {
  return (
    <header className="site-top">
      <Link href={HOME} className="site-name">College Nationals 2027</Link>
      <SportSwitch />
      <Menu />
    </header>
  );
}
