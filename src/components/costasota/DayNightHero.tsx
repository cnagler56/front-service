"use client";

import { useRef } from "react";
import Logo from "./Logo";
import { photo } from "./photo";

const PHOTO_SIZES = "(max-aspect-ratio: 1/1) 180vw, 100vw";

/**
 * The opening screen exists twice, once in daylight and once after dark, stacked
 * exactly on top of each other. The night copy is clipped at the seam, so
 * dragging the seam changes the photo, the colors and the lettering together.
 * The night photo was straightened to line up with the day one.
 */
function Scene({ night = false }: { night?: boolean }) {
  // The night copy repeats the day one, so screen readers and Tab skip it. It still takes clicks.
  const tab = night ? -1 : undefined;
  const Name = night ? "div" : "h1";
  return (
    <div className={`scene ${night ? "scene-night" : "scene-day"}`} aria-hidden={night || undefined}>
      <div className="scene-top">
        <Logo className="scene-logo" />
        <nav aria-label={night ? undefined : "Main"}>
          <a href="#beds" tabIndex={tab}>Beds</a>
          <a href="#photos" tabIndex={tab}>Photos</a>
          <a href="#reviews" tabIndex={tab}>Reviews</a>
          <a href="#ask" tabIndex={tab}>Contact</a>
        </nav>
      </div>
      <Name className="scene-name"><span>Costa</span> <span>Sota</span></Name>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files; keeps Vercel image billing at zero */}
      <img className="scene-photo" {...photo(night ? "house-night" : "house-day")} sizes={PHOTO_SIZES}
        width={2400} height={1162} fetchPriority="high"
        alt={night ? "" : "The two-story house on its hillside, with a long deck and an infinity pool along the front"} />
      <div className="scene-foot">
        <p>
          A house for seventeen in the hills above Playas del Coco, Costa Rica, with a pool off the deck and a
          pickleball court right below it.
        </p>
        <a className="button" href="#ask" tabIndex={tab}>Ask about dates</a>
      </div>
    </div>
  );
}

export default function DayNightHero() {
  const hero = useRef<HTMLElement>(null);

  const moveSeam = (value: string) => {
    hero.current?.classList.add("seam-moved"); // stops the opening sweep
    hero.current?.style.setProperty("--v", value);
  };

  return (
    <header className="hero" ref={hero}>
      <Scene />
      <Scene night />
      <input className="seam-input" type="range" min={0} max={1} step={0.005} defaultValue={0.54}
        aria-label="Slide between day and night" onInput={(e) => moveSeam(e.currentTarget.value)} />
      <div className="seam" aria-hidden="true">
        <span className="seam-grip"><span>Day</span><span>Night</span></span>
      </div>
    </header>
  );
}
