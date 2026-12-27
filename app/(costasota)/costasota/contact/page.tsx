import type { Metadata } from "next";
import SiteHeader from "@/src/components/costasota/SiteHeader";
import AskForm from "@/src/components/costasota/AskForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask about dates at Villa Costa Sota in Playas del Coco, Costa Rica.",
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader tone="hill" />
      <main>
        <AskForm />
      </main>
    </>
  );
}
