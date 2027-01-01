import type { Metadata } from "next";
import { Suspense } from "react";
import Plan from "../../_site/Plan";

export const metadata: Metadata = { title: "My plan" };

export default function PlanPage() {
  return <><h1>My plan</h1><Suspense><Plan /></Suspense></>;
}
