import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminNav from "../../../_site/AdminNav";
import Editor from "../../../_site/Editor";
import SiteHeader from "../../../_site/SiteHeader";
import { PARTS, type Part } from "../../../_site/content";
import { BASE, CLUB, CONTACT, EDIT, HOME, LOGIN } from "../../../_site/pages";
import { isOwner } from "../../../_site/session";
import { getContent } from "../../../_site/siteContent";
import { canSave } from "../../../_site/storage";

export const metadata: Metadata = { title: "Edit site", robots: { index: false, follow: false } };

const PAGE: Record<Part, string> = {
  home: HOME, photos: `${BASE}/photos`, club: CLUB, todo: `${BASE}/things-to-do`, beds: `${BASE}/beds`, reviews: `${BASE}/reviews`, contact: CONTACT,
};

export default async function EditPage({ searchParams }: { searchParams: Promise<{ part?: string }> }) {
  if (!(await isOwner())) redirect(LOGIN);
  const wanted = (await searchParams).part;
  const part = PARTS.find((p) => p.key === wanted) ?? PARTS[0];
  const content = canSave() ? await getContent().catch(() => null) : null;
  return (
    <>
      <SiteHeader tone="night" />
      <main className="admin">
        <AdminNav on="edit" />
        <h1>Edit site</h1>
        {content ? (
          <div className="edit-cols">
            <nav className="edit-parts" aria-label="Pages to edit">
              {PARTS.map((p) => <a key={p.key} href={`${EDIT}?part=${p.key}`} aria-current={p === part ? "page" : undefined}>{p.label}</a>)}
            </nav>
            <Editor key={part.key} part={part.key} content={content[part.key]} page={PAGE[part.key]} />
          </div>
        ) : canSave() ? <p className="stat-message">The saved pages couldn’t be loaded. Try again in a minute.</p>
          : <p className="stat-message">Editing starts working once the site has somewhere to save changes: a private Blob store, connected in Vercel.</p>}
      </main>
    </>
  );
}
