"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { ADMIN, OWNER_HINT, PAGES } from "./pages";

const subscribe = () => () => {};
const ownerHere = () => document.cookie.split("; ").includes(`${OWNER_HINT}=1`);

/** The menu on every page. `copy` is for the opening page's night version, which screen readers and Tab skip. */
export default function Menu({ copy = false }: { copy?: boolean }) {
  const path = usePathname();
  // Only picks the word. The admin page does its own check of who is signed in.
  const signedIn = useSyncExternalStore(subscribe, ownerHere, () => false);
  const items = [...PAGES, { href: ADMIN, label: signedIn ? "Admin" : "Owner login" }];
  return (
    <nav aria-label={copy ? undefined : "Main"}>
      {items.map((p) => (
        <Link key={p.href} href={p.href} tabIndex={copy ? -1 : undefined} className={p.href === ADMIN ? "menu-owners" : undefined}
          prefetch={p.href === ADMIN ? false : undefined} aria-current={path === p.href ? "page" : undefined}>{p.label}</Link>
      ))}
    </nav>
  );
}
