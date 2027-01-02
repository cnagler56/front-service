"use client";

import { type OtherTeam } from "./store";

/** Puts the cheer team on the dance schedule, or the other way round. Nothing to show for a school with only one. */
export default function OtherTeamBox({ other }: { other: OtherTeam }) {
  if (!other.school) return null;
  return (
    <label className="check">
      <input type="checkbox" checked={other.on} onChange={(e) => other.setOn(e.target.checked)} />
      Also show {other.school.name} {other.sport}
    </label>
  );
}
