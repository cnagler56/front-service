"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PAGES } from "./pages";

export default function Menu() {
  const path = usePathname();
  return (
    <nav aria-label="Main">
      {PAGES.map((p) => (
        <Link key={p.href} href={p.href} aria-current={path === p.href ? "page" : undefined}>{p.label}</Link>
      ))}
    </nav>
  );
}
