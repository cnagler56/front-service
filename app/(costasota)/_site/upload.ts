import type { Shot } from "./content";

async function shrink(image: ImageBitmap, width: number): Promise<Blob> {
  const scale = Math.min(1, width / image.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const ink = canvas.getContext("2d")!;
  ink.imageSmoothingQuality = "high";
  ink.drawImage(image, 0, 0, canvas.width, canvas.height);
  const save = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.82));
  const webp = await save("image/webp");
  const blob = webp?.type === "image/webp" ? webp : await save("image/jpeg"); // older Safari can't write webp
  if (!blob) throw new Error();
  return blob;
}

/** Shrinks a photo in the browser, which also drops the location phones hide in the file, and sends it. */
export async function upload(photo: File, to: string, widths: number[]): Promise<Shot> {
  let image: ImageBitmap;
  try {
    image = await createImageBitmap(photo);
  } catch {
    throw new Error(`This browser can\u2019t open ${photo.name}. Save it as a JPEG and try again.`);
  }
  const form = new FormData();
  for (const width of widths) form.set(String(width), await shrink(image, width));
  const ratio = Math.round((image.width / image.height) * 100) / 100;
  image.close();
  const res = await fetch(to, { method: "POST", body: form }).catch(() => null);
  const answer = await res?.json().catch(() => null);
  if (!answer?.file) throw new Error(answer?.error ?? `${photo.name} didn\u2019t upload. Check your connection and try again.`);
  return { file: answer.file, alt: "", ratio: Math.min(2.4, Math.max(0.6, ratio)) };
}
