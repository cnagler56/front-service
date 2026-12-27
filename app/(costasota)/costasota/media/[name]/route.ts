import { get } from "@vercel/blob";

/** Hands out the photos owners added. Each has its own name for good, so it can be kept close to visitors. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const missing = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!/^u-[0-9a-f-]{36}-(800|1600|2400)$/.test(name)) return missing();
  const photo = await get(`costasota/photos/${name}`, { access: "private" }).catch(() => null);
  if (!photo?.stream) return missing();
  return new Response(photo.stream, {
    headers: {
      "Content-Type": photo.blob.contentType === "image/jpeg" ? "image/jpeg" : "image/webp",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
