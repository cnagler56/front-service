import type { Metadata } from "next";
import SiteHeader from "../../_site/SiteHeader";
import PhotoTour from "../../_site/PhotoTour";
import { getContent } from "../../_site/siteContent";

export const metadata: Metadata = {
  title: "Photos",
  description: "Photos and video of Villa Costa Sota, inside and out.",
};

export const revalidate = 3600; // what owners edit shows at once; this is only a safety net

export default async function PhotosPage() {
  return (
    <>
      <SiteHeader tone="night" />
      <main>
        <PhotoTour {...(await getContent()).photos} />
      </main>
    </>
  );
}
