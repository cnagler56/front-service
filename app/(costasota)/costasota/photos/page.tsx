import type { Metadata } from "next";
import SiteHeader from "@/src/components/costasota/SiteHeader";
import PhotoTour from "@/src/components/costasota/PhotoTour";

export const metadata: Metadata = {
  title: "Photos",
  description: "Photos and a two-minute video of Villa Costa Sota, inside and out.",
};

export default function PhotosPage() {
  return (
    <>
      <SiteHeader tone="night" />
      <main>
        <PhotoTour />
      </main>
    </>
  );
}
