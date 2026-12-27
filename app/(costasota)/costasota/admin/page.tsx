import type { Metadata } from "next";
import SiteHeader from "../../_site/SiteHeader";
import SignIn from "../../_site/SignIn";
import VisitStats from "../../_site/VisitStats";
import { signOut } from "../../_site/adminActions";
import { checkStats } from "../../_site/stats";
import { hasPassword, isSignedIn } from "../../_site/session";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ days?: string; check?: string }> }) {
  const signedIn = await isSignedIn(); // reads the cookie, so this page is never prebuilt or shared
  const { days, check } = await searchParams;
  return (
    <>
      <SiteHeader tone="night" />
      <main className={signedIn ? "admin" : "admin admin-out"}>
        <div className="admin-head">
          <h1>{signedIn ? "Website visitors" : "Owner login"}</h1>
          {signedIn && <form action={signOut}><button type="submit">Sign out</button></form>}
        </div>
        {signedIn && check ? <pre className="stat-check">{(await checkStats()).join("\n\n")}</pre>
          : signedIn ? <VisitStats length={Number(days)} />
          : hasPassword() ? <SignIn /> : <p className="stat-message">This page isn&rsquo;t set up yet.</p>}
      </main>
    </>
  );
}
