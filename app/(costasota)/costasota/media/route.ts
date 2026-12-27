import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { isOwner } from "../../_site/session";
import { canSave } from "../../_site/storage";

// Tour photos come in two widths; the full-width ones on the opening page have a third.
const LIMIT = 2_000_000;
/** Goes by the first bytes, not by what the upload says it is. */
const typeOf = (b: Buffer) =>
  b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP" ? "image/webp"
  : b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? "image/jpeg" : null;

/** Takes one photo from an owner, already shrunk by their browser. */
export async function POST(request: Request) {
  if (!(await isOwner())) return Response.json({ error: "You\u2019ve been logged out. Log in again to add photos." }, { status: 401 });
  if (!canSave()) return Response.json({ error: "The site has nowhere to save photos yet." }, { status: 503 });
  try {
    const form = await request.formData();
    const sizes = await Promise.all(["800", "1600", ...(form.has("2400") ? ["2400"] : [])].map(async (width) => {
      const file = form.get(width);
      if (!(file instanceof File) || file.size > LIMIT) return null;
      const bytes = Buffer.from(await file.arrayBuffer());
      const contentType = typeOf(bytes);
      return contentType && { width, bytes, contentType };
    }));
    if (sizes.some((s) => !s)) return Response.json({ error: "That file isn\u2019t a photo this page can use." }, { status: 400 });
    const file = `u-${randomUUID()}`;
    await Promise.all(sizes.map((s) => put(`costasota/photos/${file}-${s!.width}`, s!.bytes, { access: "private", contentType: s!.contentType })));
    return Response.json({ file });
  } catch (e) {
    console.error("Costa Sota photo could not be saved:", e instanceof Error ? e.message : e);
    return Response.json({ error: "That photo didn\u2019t save. Try again in a minute." }, { status: 500 });
  }
}
