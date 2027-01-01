"use client";

import { useState } from "react";
import SchoolSelect from "./SchoolSelect";
import { usePicks, useTeam } from "./store";

/** Say which team you're with. It goes into My plan too. */
export default function TeamSelect({ onDone }: { onDone?: () => void }) {
  const { team, choose } = useTeam();
  const { set } = usePicks();
  const [id, setId] = useState(team?.id ?? "");
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    set([id], true);
    choose(id);
    onDone?.();
  };
  return (
    <form className="fields" onSubmit={save}>
      <SchoolSelect label="Your school" value={id} onChange={setId} />
      <button type="submit" className="button">This is my team</button>
    </form>
  );
}
