/** src and srcSet for a photo in public/costasota, saved at three widths. */
export function photo(name: string) {
  const at = (w: number) => `/costasota/${name}-${w}.webp`;
  return { src: at(1600), srcSet: `${at(900)} 900w, ${at(1600)} 1600w, ${at(2400)} 2400w` };
}
