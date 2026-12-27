import type { Shot } from "./content";
import { MEDIA } from "./pages";

/** src and srcSet for a full-width photo: one in public/costasota, or one an owner added. Both are saved at three widths. */
export function photo({ file }: Shot) {
  const added = file.startsWith("u-");
  const at = (w: number) => (added ? `${MEDIA}/${file}-${w}` : `/costasota/${file}-${w}.webp`);
  const small = added ? 800 : 900;
  return { src: at(1600), srcSet: `${at(small)} ${small}w, ${at(1600)} 1600w, ${at(2400)} 2400w` };
}
