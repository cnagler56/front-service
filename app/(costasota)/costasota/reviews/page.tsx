import type { Metadata } from "next";
import SiteHeader from "@/src/components/costasota/SiteHeader";
import Reviews from "@/src/components/costasota/Reviews";

export const metadata: Metadata = {
  title: "Reviews",
  description: "What guests say about staying at Villa Costa Sota.",
};

export default function ReviewsPage() {
  return (
    <>
      <SiteHeader tone="bloom" />
      <main>
        <Reviews />
      </main>
    </>
  );
}
