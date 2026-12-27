import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminNav from "../../_site/AdminNav";
import SiteHeader from "../../_site/SiteHeader";
import VisitStats from "../../_site/VisitStats";
import { LOGIN } from "../../_site/pages";
import { isOwner } from "../../_site/session";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  if (!(await isOwner())) redirect(LOGIN); // reads the cookie, so this page is never prebuilt or shared
  return (
    <>
      <SiteHeader tone="night" />
      <main className="admin">
        <AdminNav on="visitors" />
        <h1>Website visitors</h1>
        <VisitStats length={Number((await searchParams).days)} />
      </main>
    </>
  );
}
