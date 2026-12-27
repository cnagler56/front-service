import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminNav from "../../../_site/AdminNav";
import { ChangePassword, OtherLogins } from "../../../_site/PasswordForms";
import SiteHeader from "../../../_site/SiteHeader";
import { SHORTEST, stampOf } from "../../../_site/logins";
import { KEEPER, OWNERS } from "../../../_site/owners";
import { LOGIN } from "../../../_site/pages";
import { whoIsIn } from "../../../_site/session";

export const metadata: Metadata = { title: "Logins", robots: { index: false, follow: false } };

export default async function LoginsPage() {
  const name = await whoIsIn();
  if (!name) redirect(LOGIN);
  const others = name !== KEEPER ? null : await Promise.all(
    OWNERS.filter((o) => o !== KEEPER).map(async (o) => ({ name: o, ready: (await stampOf(o)) !== null })),
  ).catch(() => "down" as const);
  return (
    <>
      <SiteHeader tone="night" />
      <main className="admin">
        <AdminNav on="logins" />
        <h1>Logins</h1>
        <div className="logins">
          <section>
            <h2>Your password</h2>
            <p>You&rsquo;re logged in as <strong>{name}</strong>.</p>
            <ChangePassword name={name} shortest={SHORTEST} />
          </section>
          {others && (
            <section>
              <h2>Other owners</h2>
              {others === "down" ? <p>The other logins couldn&rsquo;t be loaded. Try again in a minute.</p> : (
                <>
                  <p>They can change their password themselves once they&rsquo;re in.</p>
                  <OtherLogins others={others} />
                </>
              )}
            </section>
          )}
        </div>
      </main>
    </>
  );
}
