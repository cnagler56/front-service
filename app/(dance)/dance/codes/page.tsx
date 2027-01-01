import type { Metadata } from "next";
import TeamCodes from "../../_site/TeamCodes";

export const metadata: Metadata = { title: "Team codes" };

export default function CodesPage() {
  return <><h1>Team codes</h1><TeamCodes /></>;
}
