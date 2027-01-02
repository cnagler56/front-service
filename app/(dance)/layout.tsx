import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { BASE, NAME, SITE } from "./_site/pages";
import Visits from "./_site/Visits";
import "./dance.css";

/**
 * Root layout for Dance, a site being built here before it moves to its own
 * domain. Its own root layout on purpose: no Just4Ag header, styles, sign-in or
 * API calls. README.md here says how to move it.
 *
 * Kept out of search results while it lives on this domain.
 */
const archivo = Archivo({ variable: "--font-dance", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: { default: "College Cheer and Dance Nationals 2027, a fan guide", template: "%s | College Nationals 2027" },
  description: "Find your teams, see when and where they compete, and know what comes next if they advance. January 15 to 17 in Orlando.",
  robots: { index: false, follow: false },
  metadataBase: new URL(SITE),
  manifest: `${BASE}/app.webmanifest`,
  icons: { icon: "/dance/app/icon-192.png", apple: "/dance/app/icon-180.png" },
  appleWebApp: { capable: true, title: "Dance" },
  openGraph: { type: "website", siteName: NAME, images: [{ url: "/dance/app/preview.png", width: 1200, height: 630, alt: "College Nationals 2027, January 15 to 17 in Orlando" }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#2438b8" };

export default function DanceRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={archivo.variable}>
        {children}
        <Visits />
      </body>
    </html>
  );
}
