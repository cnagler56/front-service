"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { signOut } from "./adminActions";
import { ADMIN, HOME, LOGIN, PAGES, ROLE_COOKIE } from "./pages";

const subscribe = () => () => {};
const hasOwnerRole = () => document.cookie.split("; ").includes(`${ROLE_COOKIE}=owner`);

async function logout() {
  await signOut();
  window.location.assign(HOME); // a full load, so nothing from the admin page stays in memory
}

/** The menu on every page. `copy` is for the opening page's night version, which screen readers and Tab skip. */
export default function Menu({ copy = false }: { copy?: boolean }) {
  const path = usePathname();
  // Only decides what to show. The admin page does its own check of who is signed in.
  const owner = useSyncExternalStore(subscribe, hasOwnerRole, () => false);
  const tab = copy ? -1 : undefined;
  const link = (href: string, label: string, prefetch?: false) => (
    <Link key={href} href={href} tabIndex={tab} prefetch={prefetch} aria-current={path === href ? "page" : undefined}>{label}</Link>
  );
  return (
    <nav aria-label={copy ? undefined : "Main"}>
      {PAGES.map((p) => link(p.href, p.label))}
      <span className="menu-account">
        {owner ? <>{link(ADMIN, "Admin", false)}<button type="button" tabIndex={tab} onClick={logout}>Logout</button></> : link(LOGIN, "Login", false)}
      </span>
    </nav>
  );
}
