import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SignIn from "../../_site/SignIn";
import SiteHeader from "../../_site/SiteHeader";
import { HOME } from "../../_site/pages";
import { hasPassword, isOwner } from "../../_site/session";

export const metadata: Metadata = { title: "Login", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isOwner()) redirect(HOME);
  return (
    <>
      <SiteHeader tone="night" />
      <main className="login">
        <h1>Login</h1>
        {hasPassword() ? <SignIn /> : <p>Login isn&rsquo;t set up yet.</p>}
      </main>
    </>
  );
}
