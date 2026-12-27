import type { Metadata } from "next";
import SiteHeader from "@/src/components/costasota/SiteHeader";
import AskForm from "@/src/components/costasota/AskForm";
import { getBooked } from "@/src/components/costasota/booked";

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
