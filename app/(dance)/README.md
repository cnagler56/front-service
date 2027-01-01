# Dance

A site that lives inside Just4Ag for now and moves to its own domain later.

Everything is in `app/(dance)/`, and nothing in it uses Just4Ag code:

- `dance/`: the pages
- `_site/`: what the pages are made of, and the menu (`pages.ts`)
- `dance.css`: the styles

Put pictures in `public/dance/`.

## Schedule data

Everything is typed in by hand or from the official order of competition (December 22, 2026). Nothing is fetched while the site runs, and there is no database: picks are saved in each visitor's browser.

- `_site/schedule.json`: one line per performance: time (Orlando, 24-hour), division, round, school id. `null` means the team isn't known yet; replace it with a school id to fill the spot.
- `_site/schools.json`: schools and their states (`PR` Puerto Rico, `INTL` outside the US)
- `_site/states.ts`: which states border which, for the school picker
- `_site/notices.ts`: announcements and awards

Varsity's web article about the order has the Saturday Division IA Pom and Division I Hip Hop labels swapped. The official PDF has them right, and so does this data.

## Past results

`_site/results.json` has the top five in each dance final since 2022: place, school id, score. It was typed in from the Varsity TV standings linked in `_site/pages.ts`. A school that isn't in `schools.json` is written out by name. To add a year, add its finals here and its link there.

## Moving it to its own project

1. Start a Next.js project and copy `app/(dance)/` (and `public/dance/`, if there is one) into it.
2. Move the contents of `app/(dance)/dance/` up into `app/(dance)/`, and merge the two `layout.tsx` files.
3. Each page is now one folder higher, so take one `../` off its `_site` imports.
4. In `_site/pages.ts`, set `BASE` to `""`.
5. In `layout.tsx`, remove `robots` so search engines can list the site.
6. In `_site/SiteFooter.tsx`, remove the "Back to Just4Ag" link.
7. In Just4Ag, delete the folders and the Dance link in `src/components/NavigationBar/navigationBar.tsx`.
