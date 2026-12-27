"use client";

import { useState } from "react";
import { youtubeId } from "./content";

/** The owners' video tour. YouTube only loads once someone presses play, so the page stays fast. */
export default function HouseVideo({ link }: { link: string }) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(link);
  if (!id) return null;

  return (
    <div className="video">
      {playing ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title="Video tour of Villa Costa Sota"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen ref={(el) => el?.focus()} />
      ) : (
        <button type="button" onClick={() => setPlaying(true)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files; keeps Vercel image billing at zero */}
          <img src="/costasota/tour/deck-loungers-1600.webp" alt="" loading="lazy" />
          <span className="button">Play the video</span>
        </button>
      )}
    </div>
  );
}
