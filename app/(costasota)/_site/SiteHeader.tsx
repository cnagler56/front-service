import Link from "next/link";
import Logo from "./Logo";
import Menu from "./Menu";
import { HOME } from "./pages";

/** Top of every page but the opening one, which has its own. `tone` matches the color of the page below it. */
export default function SiteHeader({ tone }: { tone: "court" | "night" | "lamp" | "bloom" | "hill" | "mist" }) {
  return (
    <header className={`site-top tone-${tone}`}>
      <Link href={HOME} className="site-home"><Logo className="scene-logo" />Costa Sota</Link>
      <Menu />
    </header>
  );
}
