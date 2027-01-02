import type { MetadataRoute } from "next";
import { BASE, HOME, NAME } from "../../_site/pages";

export const dynamic = "force-static";

/** What a phone needs to add the site to its home screen as an app of its own. */
export function GET() {
  const icon = (file: string, size: number, purpose: "any" | "maskable" = "any") =>
    ({ src: `/dance/app/${file}.png`, sizes: `${size}x${size}`, type: "image/png", purpose });
  const app: MetadataRoute.Manifest = {
    id: `${BASE}/`,
    name: NAME,
    short_name: "Nationals 27",
    description: "An unofficial fan guide to the college dance and cheer nationals.",
    start_url: HOME,
    scope: HOME,
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2438b8",
    icons: [icon("icon-192", 192), icon("icon-512", 512), icon("icon-round-512", 512, "maskable")],
  };
  return Response.json(app, { headers: { "Content-Type": "application/manifest+json" } });
}
