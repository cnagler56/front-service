"use client";

import { useState } from "react";
import { youtubeId } from "./content";

/** A YouTube video behind a still picture: `poster`, or YouTube's own. YouTube's player only loads once someone presses play, so the page stays fast. */
export default function Video({ link, title, poster, className = "video" }: { link: string; title: string; poster?: string; className?: string }) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(link);
  if (!id) return null;
  const still = poster ?? `https://i.ytimg.com/vi/${id}/${link.includes("/shorts/") ? "oar2" : "hqdefault"}.jpg`;

  return (
    <div className={className}>
      {playing ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen ref={(el) => el?.focus()} />
      ) : (
        <button type="button" aria-label={`Play the video: ${title}`} onClick={() => setPlaying(true)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files; keeps Vercel image billing at zero */}
          <img src={still} alt="" loading="lazy" />
          <span className="button">Play the video</span>
        </button>
      )}
    </div>
  );
}
