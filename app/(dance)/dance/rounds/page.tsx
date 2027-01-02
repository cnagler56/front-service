import type { Metadata } from "next";
import RoundsHelper from "../../_site/RoundsHelper";

export const metadata: Metadata = { title: "Fill in rounds" };

export default function RoundsPage() {
  return <><h1>Fill in rounds</h1><RoundsHelper /></>;
}
