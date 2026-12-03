import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./../globals.css";
import PlayoffsShell from "@/src/components/playoffs/PlayoffsShell";
import { Analytics } from "@vercel/analytics/next";
import ServiceWorkerRegister from "@/src/components/pwa/ServiceWorkerRegister";
import InstallBanner from "@/src/components/playoffs/InstallBanner";

/**
 * Root layout for Gridiron Exchange, the NFL and College Football Playoff trading game. A separate root layout from
 * app/(site) on purpose: no Just4Ag header, menu or sign-in, its own player
 * accounts, and easy to move to its own site later. Kept out of search results
 * while it's a proof of concept.
 *
 * It's also its own installable app: phones that "Add to Home Screen" from any
 * /gridironexchange page get an app called "Gridiron Exchange" (public/gridironexchange.webmanifest) that
 * opens straight into the game, instead of the Just4Ag app.
 */
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Gridiron Exchange", template: "%s | Gridiron Exchange" },
  robots: { index: false, follow: false },
  manifest: "/gridironexchange.webmanifest",
  applicationName: "Gridiron Exchange",
  appleWebApp: { capable: true, title: "Gridiron", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/icons/playoffs-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/playoffs-apple-180.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#13294b",
};

export default function PlayoffsRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} antialiased`}>
        {/* The offline helper; Android only offers "Install app" for pages it covers. */}
        <ServiceWorkerRegister />
        <PlayoffsShell>{children}</PlayoffsShell>
        {/* Phones don't offer to install on their own; this banner does it. */}
        <InstallBanner />
        <Analytics />
      </body>
    </html>
  );
}
