import type { Metadata } from "next";
import TeamVideos from "../../../_site/TeamVideos";

export const metadata: Metadata = { title: "Team videos" };

export default function TeamVideosPage() {
  return <TeamVideos />;
}
