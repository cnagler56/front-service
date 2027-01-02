import { HOME, KEPT } from "../../_site/pages";

export const dynamic = "force-static";

/** New with every publish, which is what makes phones fetch fresh copies. */
const VERSION = process.env.VERCEL_GIT_COMMIT_SHA ?? String(Date.now());

/**
 * Runs on the visitor's phone and keeps a copy of every page in KEPT. The
 * newest page wins when there's a connection; with none, or a very slow one,
 * the copy opens instead. Talking to the server is left alone: store.ts keeps
 * the last rounds and announcement itself.
 */
const code = `
const MINE = "dance-", CACHE = MINE + ${JSON.stringify(VERSION)}, PAGES = ${JSON.stringify(KEPT)}, PATIENCE = 3000;
const after = (ms, give) => new Promise((done) => setTimeout(() => done(give()), ms));

async function keepAll() {
  const cache = await caches.open(CACHE);
  const pages = await Promise.all(PAGES.map(async (path) => {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(path);
    return [path, await res.text()];
  }));
  const files = new Set(pages.flatMap(([, html]) => html.match(/\\/_next\\/static\\/[^"'\\\\\\s)<>]+/g) ?? []));
  await Promise.all([...files].map(async (file) => { if (!(await cache.match(file))) await cache.add(file); }));
  // pages last, so a page is never kept without what it needs
  await Promise.all(pages.map(([path, html]) => cache.put(path, new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } }))));
}

self.addEventListener("install", (event) => { self.skipWaiting(); event.waitUntil(keepAll()); });
self.addEventListener("activate", (event) => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith(MINE) && name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));

async function openPage(event, path) {
  const fresh = fetch(event.request);
  const copy = await (await caches.open(CACHE)).match(path);
  if (!copy) { // the browser cleared it
    event.waitUntil(fresh.then(keepAll).catch(() => {}));
    return fresh;
  }
  return Promise.race([fresh.then((res) => (res.status < 500 ? res : copy), () => copy), after(PATIENCE, () => copy)]);
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin) return;
  const path = url.pathname.length > 1 ? url.pathname.replace(/\\/$/, "") : url.pathname;
  if (event.request.mode === "navigate") {
    if (PAGES.includes(path)) event.respondWith(openPage(event, path));
  } else if (path.startsWith("/_next/static/")) {
    event.respondWith(caches.open(CACHE).then((c) => c.match(event.request)).then((copy) => copy ?? fetch(event.request)));
  } else if (PAGES.includes(path)) {
    // moving between pages: if this fails, the browser opens the page whole, and the copy above answers
    event.respondWith(Promise.race([fetch(event.request), after(PATIENCE, () => Response.error())]));
  }
});
`;

export function GET() {
  return new Response(code, { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-cache", "Service-Worker-Allowed": HOME } });
}
