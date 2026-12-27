import type { Metadata } from "next";
import SiteHeader from "../../_site/SiteHeader";
import Reviews from "../../_site/Reviews";
import { getContent } from "../../_site/siteContent";

export const metadata: Metadata = {
  title: "Reviews",
  description: "What guests say about staying at Villa Costa Sota.",
};

export const revalidate = 3600; // what owners edit shows at once; this is only a safety net

export default async function ReviewsPage() {
  return (
    <>
      <SiteHeader tone="bloom" />
      <main>
        <Reviews {...(await getContent()).reviews} />
      </main>
    </>
  );
}
