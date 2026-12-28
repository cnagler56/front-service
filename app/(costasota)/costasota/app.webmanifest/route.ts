import type { MetadataRoute } from "next";
import { HOME } from "../../_site/pages";

export const dynamic = "force-static";

/** What a phone needs to add the site to its home screen as an app of its own. */
export function GET() {
  const icon = (file: string, size: number, purpose: "any" | "maskable" = "any") =>
    ({ src: `/costasota/app/${file}.png`, sizes: `${size}x${size}`, type: "image/png", purpose });
  const app: MetadataRoute.Manifest = {
    id: HOME,
    name: "Villa Costa Sota",
    short_name: "Costa Sota",
    description: "A house for seventeen above Playas del Coco, Costa Rica.",
    start_url: HOME,
    scope: HOME,
    display: "standalone",
    background_color: "#f9b527",
    theme_color: "#f9b527",
    icons: [icon("oval-192", 192), icon("oval-512", 512), icon("oval-round-512", 512, "maskable")],
  };
  return Response.json(app, { headers: { "Content-Type": "application/manifest+json" } });
}
