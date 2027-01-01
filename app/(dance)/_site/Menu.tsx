"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HOME, PAGES, TEAM } from "./pages";
import { useTeam } from "./store";

export default function Menu() {
  const path = usePathname();
  const { team } = useTeam();
  const pages = team ? PAGES.flatMap((p) => (p.href === HOME ? [p, { href: TEAM, label: "My team" }] : [p])) : PAGES;
  return (
    <nav aria-label="Main">
      {pages.map((p) => (
        <Link key={p.href} href={p.href} aria-current={path === p.href || (p.href === TEAM && path.startsWith(TEAM)) ? "page" : undefined}>{p.label}</Link>
      ))}
    </nav>
  );
}
