"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { HOME, PAGES } from "./pages";

/** Top of every page but the opening one, which has its own. `tone` matches the color of the page below it. */
export default function SiteHeader({ tone }: { tone: "court" | "night" | "lamp" | "bloom" | "hill" }) {
  const path = usePathname();
  return (
    <header className={`site-top tone-${tone}`}>
      <Link href={HOME} className="site-home"><Logo className="scene-logo" />Costa Sota</Link>
      <nav aria-label="Main">
        {PAGES.map((p) => (
          <Link key={p.href} href={p.href} aria-current={path === p.href ? "page" : undefined}>{p.label}</Link>
        ))}
      </nav>
    </header>
  );
}
