"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "./adminActions";
import { ADMIN, HOME, LOGIN, PAGES } from "./pages";
import { stopAlerts } from "./phone";
import { useOwnerRole } from "./role";

async function logout() {
  await Promise.race([stopAlerts().catch(() => {}), new Promise((r) => setTimeout(r, 4000))]); // guests' names shouldn't reach a phone nobody is logged in on
  await signOut();
  window.location.assign(HOME); // a full load, so nothing from the admin page stays in memory
}

/** The menu on every page. `copy` is for the opening page's night version, which screen readers and Tab skip. */
export default function Menu({ copy = false }: { copy?: boolean }) {
  const path = usePathname();
  const owner = useOwnerRole();
  const tab = copy ? -1 : undefined;
  const link = (href: string, label: string, prefetch?: false) => (
    <Link key={href} href={href} tabIndex={tab} prefetch={prefetch} aria-current={path === href || (href === ADMIN && path.startsWith(ADMIN)) ? "page" : undefined}>{label}</Link>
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
