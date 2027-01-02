"use client";

import { useSport } from "./store";

export default function Title() {
  return <h1>{useSport().sport === "cheer" ? "UCA College Cheer Nationals" : "UDA College Dance Nationals"}</h1>;
}
