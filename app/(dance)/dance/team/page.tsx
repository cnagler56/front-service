import type { Metadata } from "next";
import TeamHome from "../../_site/TeamHome";

export const metadata: Metadata = { title: "My team" };

export default function TeamHomePage() {
  return <TeamHome />;
}
