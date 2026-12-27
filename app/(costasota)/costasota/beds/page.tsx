import type { Metadata } from "next";
import SiteHeader from "../../_site/SiteHeader";
import BedPlan from "../../_site/BedPlan";
import { getContent } from "../../_site/siteContent";

export const metadata: Metadata = {
  title: "Beds",
  description: "Ten beds for seventeen people at Villa Costa Sota: four king rooms and a bunk room, drawn to scale.",
};

export const revalidate = 3600; // what owners edit shows at once; this is only a safety net

export default async function BedsPage() {
  return (
    <>
      <SiteHeader tone="court" />
      <main>
        <BedPlan {...(await getContent()).beds} />
      </main>
    </>
  );
}
