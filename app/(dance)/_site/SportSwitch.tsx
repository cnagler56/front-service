"use client";

import { useEffect } from "react";
import { useLatestRounds, useSport } from "./store";

/** Turns the whole site between dance and cheer. A shared link can say which with ?sport=. */
export default function SportSwitch() {
  const { sport, setSport } = useSport();
  useLatestRounds(); // here because this is on every page
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("sport");
    if (asked === "cheer" || asked === "dance") setSport(asked);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- only when the page opens, so the buttons still work after

  return (
    <div className="sport" role="group" aria-label="Sport">
      <button type="button" aria-pressed={sport === "dance"} onClick={() => setSport("dance")}>Dance</button>
      <button type="button" aria-pressed={sport === "cheer"} onClick={() => setSport("cheer")}>Cheer</button>
    </div>
  );
}
