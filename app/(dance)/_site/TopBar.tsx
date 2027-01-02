"use client";

import { useEffect, useSyncExternalStore } from "react";
import { BASE, HOME } from "./pages";
import { useAnnouncement, useSaved } from "./store";

const posted = new Intl.DateTimeFormat("en-US", { weekday: "long", hour: "numeric", minute: "2-digit" });

function onChange(l: () => void) {
  window.addEventListener("online", l);
  window.addEventListener("offline", l);
  return () => { window.removeEventListener("online", l); window.removeEventListener("offline", l); };
}

/** Under the header on every page: the site admin's announcement, and a note when there's no connection. */
export default function TopBar() {
  const news = useAnnouncement();
  const [hidden, hide] = useSaved("announcement.hidden");
  const online = useSyncExternalStore(onChange, () => navigator.onLine, () => true);

  // keeps the site's pages on the phone. Only once published, as pages change under it while being worked on
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register(`${BASE}/sw.js`, { scope: HOME }).catch(() => {});
  }, []);

  return (
    <div role="status">
      {news && hidden !== news.postedAt && (
        <div className="bar">
          <p>{news.message} <small>{posted.format(new Date(news.postedAt))}</small></p>
          <button type="button" className="link" onClick={() => hide(news.postedAt)}>Hide</button>
        </div>
      )}
      {!online && <p className="bar bar-offline">You&rsquo;re offline. This is the schedule from the last time you were connected.</p>}
    </div>
  );
}
