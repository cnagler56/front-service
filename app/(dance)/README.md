# Dance

A site that lives inside Just4Ag for now and moves to its own domain later.

Everything is in `app/(dance)/`, and nothing in it uses Just4Ag code:

- `dance/`: the pages
- `_site/`: what the pages are made of, and the menu (`pages.ts`)
- `dance.css`: the styles

Put pictures in `public/dance/`.

## Moving it to its own project

1. Start a Next.js project and copy `app/(dance)/` (and `public/dance/`, if there is one) into it.
2. Move the contents of `app/(dance)/dance/` up into `app/(dance)/`, and merge the two `layout.tsx` files.
3. Each page is now one folder higher, so take one `../` off its `_site` imports.
4. In `_site/pages.ts`, set `BASE` to `""`.
5. In `layout.tsx`, remove `robots` so search engines can list the site.
6. In `_site/SiteFooter.tsx`, remove the "Back to Just4Ag" link.
7. In Just4Ag, delete the folders and the Dance link in `src/components/NavigationBar/navigationBar.tsx`.
