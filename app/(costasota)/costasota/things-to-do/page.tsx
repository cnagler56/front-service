import type { Metadata } from "next";
import SiteHeader from "../../_site/SiteHeader";
import Diamante from "../../_site/Diamante";
import Nearby from "../../_site/Nearby";

export const metadata: Metadata = {
  title: "Things to do",
  description: "Diamante Eco Adventure Park, beaches, boat trips and volcanoes near Villa Costa Sota in Playas del Coco.",
};

export default function ThingsToDoPage() {
  return (
    <>
      <SiteHeader tone="lamp" />
      <main className="todo">
        <h1 className="todo-title">If you ever leave the pool</h1>
        <a className="todo-jump" href="#nearby">Skip to beaches, boats and day trips</a>
        <Diamante />
        <Nearby />
      </main>
    </>
  );
}
