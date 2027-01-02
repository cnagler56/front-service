# Dance

A site that lives inside Just4Ag for now and moves to its own domain later.

Everything is in `app/(dance)/`, and nothing in it uses Just4Ag code:

- `dance/`: the pages
- `_site/`: what the pages are made of, and the menu (`pages.ts`)
- `dance.css`: the styles

## Dance and Cheer

The switch at the top turns the whole site between the two (`useSport` in `_site/store.ts`, saved in the browser; a link can choose with `?sport=cheer`). `GUIDES` in `_site/schedule.ts` and `PAST_RESULTS` in `_site/results.ts` hold each sport's data. Each sport has its own list of picked schools. A visitor's own school can show both its teams on one schedule (`useOtherTeam`). Spirit Program divisions have cheerleaders and dancers together, so they show in both.

Put pictures in `public/dance/`. The app icons and the picture shown when a link is shared are in `public/dance/app/`.

## On phones

`dance/app.webmanifest` lets a phone add the site to its home screen. `dance/sw.js` keeps the pages in `KEPT` (`_site/pages.ts`) on the phone, so they open with no signal; a new menu page is kept too. It only runs in a published build: to try it, `npm run build`, then `npx next start`. The last rounds, announcement and team posts are kept in the browser by the code that fetches them.

## Visits

`_site/Visits.tsx` counts page views with Vercel Analytics (`@vercel/analytics`), which has to be turned on for the project in Vercel. Admin pages are left out, and so is anything after a `?` or `#`.

## Schedule data

The schedule is typed in from the official order of competition (December 22, 2026). Only the semifinal and final orders are fetched while the site runs (see below). Picks are saved in each visitor's browser.

- `_site/schedule.json`: one line per performance: time (Orlando, 24-hour), division, round, school id. `null` means the team isn't known yet; replace it with a school id to fill the spot.
- `_site/cheer.json`: the same for cheer. Partner stunt, group stunt and mascot entries show the school only; athletes' names are left out on purpose. Empty "Open" spots are left out too.
- `_site/schools.json`: schools and their states (`PR` Puerto Rico, `INTL` outside the US)
- `_site/states.ts`: which states border which, for the school picker
- `_site/notices.ts`: announcements and awards

Varsity's web article about the order has the Saturday Division IA Pom and Division I Hip Hop labels swapped. The official PDF has them right, and so does this data.

Page 24 of the PDF labels Sunday evening's World Cup coed teams "Game Day". They compete after the Game Day awards and their numbering starts over, so `cheer.json` has them as Premier Small Coed and Premier Large Coed. Page 21 prints "11:00pm" and "11:45pm" for awards that fall in the morning.

## Filling in semifinals and finals

Two ways, and they can be mixed:

- On the site: the Rounds tab at `/dance/admin`, or `/dance/rounds` for a helper with a code. Saved on the server and picked up when someone opens the site or comes back to it. Each browser keeps the last copy, so the schedule works without a connection.
- In the files: replace `null` with a school id in `schedule.json` or `cheer.json` and publish. A school in the files wins over one saved on the site.

`makeGuides` in `_site/schedule.ts` puts the two together. Once a round's spots are all filled (or marked not used), schools that aren't in it stop showing that division's later rounds. The Rounds tab can't change times or add spots; do that in the files.

## Videos, feedback and who can do what

The only part with a server. `_site/api.ts` talks to the `com.home.dance` package in AgriServer at `NEXT_PUBLIC_API_URL`.

- Site admin (`/dance/admin`, linked in the footer): signs in with a Just4Ag admin account. Fills in rounds, puts an announcement across the top of every page, reads feedback, gives each team an admin code, and can remove any post or video.
- Team admin (`/dance/team/admin`): holds the team's admin code. Writes the news and events on the team's home page (`/dance/team`), posts videos, and chooses who else can post videos.
- Poster (`/dance/team/videos`): holds a code from their team admin. Adds and removes that team's videos.

- Viewer: holds the team code its admin shares with members and families (a link from the Team admin page fills it in). Sees posts marked "Only our team" and changes nothing.

Every other visitor sees only the posts marked "Anyone". The server decides which posts to send.

A school's cheer and dance teams have separate codes and videos. The server files cheer under `cheer-<school id>` and dance under `<school id>` (`teamKey` in `_site/store.ts`).

Something new for team admins to hand out goes in `DanceAccess` on the server and on the Team admin page here. Only YouTube video ids and titles are stored; pictures and playback come from YouTube.

To try it without MySQL, run `com.home.dance.DanceTestApp` from AgriServer's test classes. It starts with a made-up admin account.

## Past results

`_site/results.json` has the top five in each dance final since 2022: place, school id, score. `_site/cheerResults.json` is the same for cheer, without stunts, mascots or pep bands. Both were typed in from the Varsity TV standings linked in `_site/pages.ts`. A school that isn't in `schools.json` is written out by name. To add a year, add its finals here and its link there.

## Moving it to its own project

1. Start a Next.js project and copy `app/(dance)/` (and `public/dance/`, if there is one) into it.
2. Move the contents of `app/(dance)/dance/` up into `app/(dance)/`, and merge the two `layout.tsx` files.
3. Each page is now one folder higher, so take one `../` off its `_site` imports.
4. In `_site/pages.ts`, set `BASE` to `""` and `SITE` to the new address.
5. In `layout.tsx`, remove `robots` so search engines can list the site.
6. In `_site/SiteFooter.tsx`, remove the "Back to Just4Ag" link.
7. Move the `com.home.dance` package to the new site's server, or keep using AgriServer and add the new address to its `CORS_ALLOWED_ORIGINS`. The admin page signs in with Just4Ag accounts, which won't exist there, so give the new site its own admin sign-in.
8. In Just4Ag, delete the folders and the Dance link in `src/components/NavigationBar/navigationBar.tsx`.
