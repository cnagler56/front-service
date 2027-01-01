import type { Metadata } from "next";
import "./dance.css";

/**
 * Root layout for Dance, a site being built here before it moves to its own
 * domain. Its own root layout on purpose: no Just4Ag header, styles, sign-in or
 * API calls. README.md here says how to move it.
 *
 * Kept out of search results while it lives on this domain.
 */
export const metadata: Metadata = {
  title: { default: "Dance", template: "%s | Dance" },
  robots: { index: false, follow: false },
};

export default function DanceRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
