import type { Metadata } from "next";
import SiteHeader from "../../_site/SiteHeader";
import SignIn from "../../_site/SignIn";
import VisitStats from "../../_site/VisitStats";
import { signOut } from "../../_site/adminActions";
import { hasPassword, isSignedIn } from "../../_site/session";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const signedIn = await isSignedIn(); // reads the cookie, so this page is never prebuilt or shared
  return (
    <>
      <SiteHeader tone="lamp" />
      <main className="admin">
        <div className="admin-head">
          <h1>{signedIn ? "Who\u2019s been looking" : "For the owners"}</h1>
          {signedIn && <form action={signOut}><button type="submit">Sign out</button></form>}
        </div>
        {signedIn ? <VisitStats length={Number((await searchParams).days)} />
          : hasPassword() ? <SignIn /> : <p className="stat-message">This page isn&rsquo;t set up yet.</p>}
      </main>
    </>
  );
}
