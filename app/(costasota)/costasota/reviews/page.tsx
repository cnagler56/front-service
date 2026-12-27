import type { Metadata } from "next";
import SiteHeader from "../../_site/SiteHeader";
import Reviews from "../../_site/Reviews";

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
