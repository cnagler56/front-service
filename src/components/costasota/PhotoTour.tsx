"use client";

import { useRef, useState } from "react";
import HouseVideo from "./HouseVideo";
import { TOUR, type Shot } from "./tour";

const SHOTS = TOUR.flatMap((group) => group.rows.flat());
const at = (shot: Shot, width: 800 | 1600) => `/costasota/tour/${shot.file}-${width}.webp`;

export default function PhotoTour() {
  const viewer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const shot = open === null ? null : SHOTS[open];

  const show = (index: number) => {
    setOpen(index);
    viewer.current?.showModal();
  };
  const step = (by: number) => setOpen((i) => (i === null ? i : (i + by + SHOTS.length) % SHOTS.length));

  return (
    <section className="tour" id="photos">
      <h1>Have a look around</h1>
      <HouseVideo />
      {TOUR.map((group) => (
        <div key={group.room} className="tour-group">
          <h2>{group.room}</h2>
          <div className="tour-rows">
            {group.rows.map((row) => (
              <div key={row[0].file} className="tour-row">
                {row.map((s) => {
                  const ratio = s.ratio ?? 1.5;
                  return (
                    <button key={s.file} type="button" className="tour-shot" style={{ flexGrow: ratio, aspectRatio: ratio }}
                      onClick={() => show(SHOTS.indexOf(s))}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files; keeps Vercel image billing at zero */}
                      <img src={at(s, 800)} srcSet={`${at(s, 800)} 800w, ${at(s, 1600)} 1600w`}
                        sizes={`(max-width: 760px) 80vw, ${Math.round(100 / row.length)}vw`} alt={s.alt} loading="lazy" />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ))}

      <dialog ref={viewer} className="viewer" aria-label="Photo viewer" onClose={() => setOpen(null)}
        onClick={(e) => { if (e.target === e.currentTarget) viewer.current?.close(); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}>
        {shot && open !== null && (
          <div className="viewer-inner">
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files; keeps Vercel image billing at zero */}
            <img key={shot.file} src={at(shot, 1600)} alt={shot.alt} />
            <div className="viewer-bar">
              <p aria-live="polite">{shot.alt} <span>({open + 1} of {SHOTS.length})</span></p>
              <div className="viewer-buttons">
                <button type="button" onClick={() => step(-1)}>Previous</button>
                <button type="button" onClick={() => step(1)}>Next</button>
                <button type="button" onClick={() => viewer.current?.close()}>Close</button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
