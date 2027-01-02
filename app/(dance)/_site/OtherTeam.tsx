"use client";

import { type Sport } from "./schedule";
import { type OtherTeam } from "./store";

/** Marks a row that belongs to the sport you're not looking at. Goes with the row-other color. */
export const SportTag = ({ sport }: { sport: Sport }) => <span className="sport-tag">{sport === "cheer" ? "Cheer" : "Dance"}</span>;

/** Puts the cheer team on the dance schedule, or the other way round. Nothing to show for a school with only one. */
export default function OtherTeamBox({ other }: { other: OtherTeam }) {
  if (!other.school) return null;
  return (
    <label className="check check-other">
      <input type="checkbox" checked={other.on} onChange={(e) => other.setOn(e.target.checked)} />
      Also show {other.school.name} {other.sport}
    </label>
  );
}
