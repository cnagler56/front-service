# Costa Sota

The rental site for Villa Costa Sota. It lives inside Just4Ag for now and moves to costasota.com later.

It's all in two places, and nothing in them uses Just4Ag code:

- `app/(costasota)/`: pages in `costasota/`, everything they're made of in `_site/`, and the styles
- `public/costasota/`: the photos, and in `app/` the icons phones use when the site is added to a home screen

## Moving it to its own project

1. Start a Next.js project and add `@vercel/analytics`, `@vercel/blob` and `web-push` (with `@types/web-push`).
2. Copy both folders above into it. Move the contents of `app/(costasota)/costasota/` up into `app/(costasota)/`, and merge the two `layout.tsx` files.
3. Each page is now one folder higher, so take one `../` off its `_site` imports (`../../_site/Logo` becomes `../_site/Logo`; in the opening page, `../_site/` becomes `./_site/`).
4. In `_site/pages.ts`, set `BASE` to `""`. The menu, links, admin page and visit counts follow it.
5. In `layout.tsx`, remove `robots` so search engines can list the site.
6. Add the settings below to the new Vercel project, with the new project's own token, and turn on Web Analytics there. Create a private Blob store in it too, and copy the whole `costasota/` folder over from the old one. Owners have to add the app to their phones and turn on alerts again, because phones tie both to the web address.
7. In Just4Ag, delete both folders and the Costa Sota link in `src/components/NavigationBar/navigationBar.tsx`.

## Settings (environment variables)

| Name | What it does |
| --- | --- |
| `COSTASOTA_ADMIN_PASSWORD` | The first password for `cnagel`, at least 12 characters. `cnagel` gives the other owners theirs on the Logins tab in Admin, and everyone can change their own there. If `cnagel` forgets a changed password, put a new one here and redeploy: it takes over again. Changing it logs everyone out, but the others keep their passwords. Usernames are in `_site/owners.ts`. |
| `COSTASOTA_VERCEL_TOKEN` | Vercel access token, for the visit numbers on the admin page. |
| `COSTASOTA_VERCEL_TEAM` | The team's ID, only if the Vercel project belongs to a team. |
| `COSTASOTA_VERCEL_PROJECT` | The project's ID. Only needed when running it on your own computer. |
| `COSTASOTA_BREVO_KEY` | API key from Brevo, for emailing owners when a guest asks about dates. Optional: phone alerts work without it. Who is told is chosen on the Requests tab in Admin. |
| `COSTASOTA_MAIL_FROM` | The address those emails come from. Without it, `costasota@just4ag.com`. The domain has to be approved in Brevo, so set this when the site moves. |
| `BLOB_STORE_ID` | Vercel adds this itself when a private Blob store is connected. It holds everything owners change: booked days, notes, guests' requests, text, photos and (scrambled) passwords. |
| `COSTASOTA_CALENDARS` | Private calendar links from Airbnb, Vrbo or Google, separated by spaces. Marks booked nights on the Availability page. |
