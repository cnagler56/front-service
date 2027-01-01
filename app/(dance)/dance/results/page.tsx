import type { Metadata } from "next";
import PastResults from "../../_site/PastResults";

export const metadata: Metadata = { title: "Past results" };

export default function ResultsPage() {
  return <><h1>Past results</h1><PastResults /></>;
}
