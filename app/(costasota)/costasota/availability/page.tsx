import type { Metadata } from "next";
import Availability from "../../_site/Availability";
import SiteHeader from "../../_site/SiteHeader";
import { getBooked } from "../../_site/bookings";

export const metadata: Metadata = {
  title: "Availability",
  description: "Pick dates for Villa Costa Sota in Playas del Coco, Costa Rica.",
};

export const revalidate = 3600; // booked dates

export default async function AvailabilityPage() {
  return (
    <>
      <SiteHeader tone="mist" />
      <main>
        <Availability booked={await getBooked()} />
      </main>
    </>
  );
}
