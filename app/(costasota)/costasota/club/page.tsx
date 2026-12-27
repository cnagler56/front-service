import type { Metadata } from "next";
import SiteHeader from "../../_site/SiteHeader";
import Club from "../../_site/Club";
import { getContent } from "../../_site/siteContent";

export const metadata: Metadata = {
  title: "The club",
  description: "The Club at Coco Bay, near Villa Costa Sota: a tropical pool with a slide, tennis and pickleball courts, and a gym.",
};

export const revalidate = 3600; // what owners edit shows at once; this is only a safety net

export default async function ClubPage() {
  return (
    <>
      <SiteHeader tone="hill" />
      <main>
        <Club {...(await getContent()).club} />
      </main>
    </>
  );
}
