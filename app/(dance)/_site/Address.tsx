"use client";

import { useState } from "react";

/** Opens the map app on a phone: Apple Maps on Apple devices, Google Maps on the rest. Starts from wherever they are. */
function directions(address: string) {
  const to = encodeURIComponent(address);
  return /iPhone|iPad|Macintosh/.test(navigator.userAgent)
    ? `https://maps.apple.com/?daddr=${to}&dirflg=d`
    : `https://www.google.com/maps/dir/?api=1&destination=${to}&travelmode=driving&dir_action=navigate`;
}

/** An event's address, a map that loads only when asked for, and directions. */
export default function Address({ address, event }: { address: string; event: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="address">
      <p>{address}</p>
      <p className="actions">
        <a href={directions(address)} target="_blank" rel="noopener" className="button" aria-label={`Directions to ${event}`}>Directions</a>
        <button type="button" className="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide map" : "Show map"}</button>
      </p>
      {open && <iframe src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`} title={`Map of ${address}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />}
    </div>
  );
}
