import Link from "next/link";
import Menu from "./Menu";
import { HOME } from "./pages";

export default function SiteHeader() {
  return (
    <header className="site-top">
      <Link href={HOME} className="site-name">Dance</Link>
      <Menu />
    </header>
  );
}
