import type { Metadata } from "next";
import SiteHeader from "../../_site/SiteHeader";
import AskForm from "../../_site/AskForm";
import { getBooked } from "../../_site/bookings";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask about dates at Villa Costa Sota in Playas del Coco, Costa Rica.",
};

export const revalidate = 3600; // booked dates

export default async function ContactPage() {
  return (
    <>
      <SiteHeader tone="hill" />
      <main>
        <AskForm booked={await getBooked()} />
      </main>
    </>
  );
}
