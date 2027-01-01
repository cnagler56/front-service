import type { Metadata } from "next";
import Competition from "../../../_site/Competition";

export const metadata: Metadata = { title: "Who we're up against" };

export default function CompetitionPage() {
  return <Competition />;
}
