import type { Metadata } from "next";
import TeamWeekend from "../../_site/TeamWeekend";

export const metadata: Metadata = { title: "My team" };

export default function TeamWeekendPage() {
  return <TeamWeekend />;
}
