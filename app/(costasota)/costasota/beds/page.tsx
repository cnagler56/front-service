import type { Metadata } from "next";
import SiteHeader from "../../_site/SiteHeader";
import BedPlan from "../../_site/BedPlan";

export const metadata: Metadata = {
  title: "Beds",
  description: "Ten beds for seventeen people at Villa Costa Sota: four king rooms and a bunk room, drawn to scale.",
};

export default function BedsPage() {
  return (
    <>
      <SiteHeader tone="court" />
      <main>
        <BedPlan />
      </main>
    </>
  );
}
