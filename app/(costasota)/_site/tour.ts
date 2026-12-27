import type { Shot } from "./content";
import { MEDIA } from "./pages";

/** Where a tour photo is, at one of its two saved widths. */
export const at = (shot: Shot, width: 800 | 1600) =>
  shot.file.startsWith("u-") ? `${MEDIA}/${shot.file}-${width}` : `/costasota/tour/${shot.file}-${width}.webp`;

/** Splits a room's photos into rows for a wide screen, alternating two or so large ones with three or so smaller ones. */
export function toRows(shots: Shot[]): Shot[][] {
  const rows: Shot[][] = [];
  let row: Shot[] = [];
  for (const shot of shots) {
    row.push(shot);
    if (row.reduce((sum, s) => sum + s.ratio, 0) >= (rows.length % 2 ? 4.4 : 2.9)) {
      rows.push(row);
      row = [];
    }
  }
  if (row.length === 1 && rows.length) rows[rows.length - 1].push(row[0]); // one alone would fill the screen
  else if (row.length) rows.push(row);
  return rows;
}
