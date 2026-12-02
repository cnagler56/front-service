import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./../globals.css";
import PlayoffsShell from "@/src/components/playoffs/PlayoffsShell";
import { Analytics } from "@vercel/analytics/next";

/**
 * Root layout for the NFL Playoffs section. A separate root layout from
 * app/(site) on purpose: no Just4Ag header, menu or sign-in, its own player
 * accounts, and easy to move to its own site later. Kept out of search results
 * while it's a proof of concept.
 */
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "NFL Playoffs", template: "%s | NFL Playoffs" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#13294b",
};

export default function PlayoffsRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} antialiased`}>
        <PlayoffsShell>{children}</PlayoffsShell>
        <Analytics />
      </body>
    </html>
  );
}
