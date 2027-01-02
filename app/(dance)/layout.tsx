import type { Metadata } from "next";
import { Archivo } from "next/font/google";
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
  robots: { index: false, follow: false },
};

export default function DanceRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={archivo.variable}>{children}</body>
    </html>
  );
}
