"use client";

import Link from "next/link";
import { useRef } from "react";
import Logo from "./Logo";
import Menu from "./Menu";
import type { Shot } from "./content";
import { AVAILABILITY } from "./pages";
import { photo } from "./photo";

const PHOTO_SIZES = "(max-aspect-ratio: 1/1) 180vw, 100vw";

/**
 * The opening screen exists twice, once in daylight and once after dark, stacked
 * exactly on top of each other. The night copy is clipped at the seam, so
 * dragging the seam changes the photo, the colors and the lettering together.
 * The night photo was straightened to line up with the day one.
 */
function Scene({ intro, shot, night = false }: { intro: string; shot: Shot; night?: boolean }) {
  // The night copy repeats the day one, so screen readers and Tab skip it. It still takes clicks.
  const tab = night ? -1 : undefined;
  const Name = night ? "div" : "h1";
  return (
    <div className={`scene ${night ? "scene-night" : "scene-day"}`} aria-hidden={night || undefined}>
      <div className="scene-top">
        <Logo className="scene-logo" />
        <Menu copy={night} />
      </div>
      <Name className="scene-name"><span>Costa</span> <span>Sota</span></Name>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files; keeps Vercel image billing at zero */}
      <img className="scene-photo" {...photo(shot)} sizes={PHOTO_SIZES}
        width={2400} height={1162} fetchPriority="high"
        alt={night ? "" : shot.alt} />
      <div className="scene-foot">
        <p>{intro}</p>
        <Link className="button" href={AVAILABILITY} tabIndex={tab}>Ask about dates</Link>
      </div>
    </div>
  );
}

export default function DayNightHero({ intro, day, night }: { intro: string; day: Shot; night: Shot }) {
  const hero = useRef<HTMLElement>(null);

  const moveSeam = (value: string) => {
    hero.current?.classList.add("seam-moved"); // stops the opening sweep
    hero.current?.style.setProperty("--v", value);
  };

  return (
    <header className="hero" ref={hero}>
      <Scene intro={intro} shot={day} />
      <Scene intro={intro} shot={night} night />
      <input className="seam-input" type="range" min={0} max={1} step={0.005} defaultValue={0.54}
        aria-label="Slide between day and night" onInput={(e) => moveSeam(e.currentTarget.value)} />
      <div className="seam" aria-hidden="true">
        <span className="seam-grip"><span>Day</span><span>Night</span></span>
      </div>
    </header>
  );
}
