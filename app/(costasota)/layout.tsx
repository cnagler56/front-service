import type { Metadata, Viewport } from "next";
import { National_Park } from "next/font/google";
import { APP } from "./_site/pages";
import Visits from "./_site/Visits";
import "./costasota.css";

/**
 * Root layout for Costa Sota, a vacation rental site being built here before it
 * moves to costasota.com. Its own root layout on purpose: no Just4Ag header,
 * styles, sign-in or API calls. Everything it needs is in this folder and
 * public/costasota; README.md here says how to move it.
 *
 * Kept out of search results while it lives on this domain.
 */
const nationalPark = National_Park({ variable: "--font-sign", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Villa Costa Sota | A house for seventeen above Playas del Coco",
    template: "%s | Villa Costa Sota",
  },
  description:
    "Villa Costa Sota sleeps 17 in Coco Bay Estates, Guanacaste, Costa Rica, with an infinity pool, ocean views and a pickleball court.",
  manifest: APP,
  applicationName: "Costa Sota",
  appleWebApp: { capable: true, title: "Costa Sota", statusBarStyle: "default" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f9b527" };

export default function CostaSotaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={nationalPark.variable}>{children}<Visits /></body>
    </html>
  );
}
