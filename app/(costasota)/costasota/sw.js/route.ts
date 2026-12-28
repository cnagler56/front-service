import { HOME, REQUESTS } from "../../_site/pages";

export const dynamic = "force-static";

/** Runs on an owner's phone, even with the site closed: shows an alert, and opens Requests when it's tapped. */
const code = `
self.addEventListener("push", (event) => {
  let said = {};
  try { said = event.data.json(); } catch {}
  event.waitUntil(self.registration.showNotification(said.title || "Villa Costa Sota", {
    body: said.body || "Open the site to see what's new.",
    icon: "/costasota/app/oval-192.png",
    tag: said.tag,
  }));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: "window" });
    const page = open.find((w) => new URL(w.url).pathname.startsWith(${JSON.stringify(HOME)}));
    if (page) {
      try { await page.focus(); await page.navigate(${JSON.stringify(REQUESTS)}); return; } catch {}
    }
    await self.clients.openWindow(${JSON.stringify(REQUESTS)});
  })());
});
`;

export function GET() {
  return new Response(code, { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-cache" } });
}
