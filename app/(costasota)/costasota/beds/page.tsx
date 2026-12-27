import type { Metadata } from "next";
import SiteHeader from "@/src/components/costasota/SiteHeader";
import BedPlan from "@/src/components/costasota/BedPlan";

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
