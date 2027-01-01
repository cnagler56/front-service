import type { Metadata } from "next";
import TeamAdmin from "../../../_site/TeamAdmin";

export const metadata: Metadata = { title: "Team admin" };

export default function TeamAdminPage() {
  return <TeamAdmin />;
}
