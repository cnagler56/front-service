import type { Metadata } from "next";
import SiteHeader from "../../_site/SiteHeader";
import Featured from "../../_site/Diamante";
import Nearby from "../../_site/Nearby";
import { getContent } from "../../_site/siteContent";

export const metadata: Metadata = {
  title: "Things to do",
  description: "Diamante Eco Adventure Park, beaches, boat trips and volcanoes near Villa Costa Sota in Playas del Coco.",
};

export const revalidate = 3600; // what owners edit shows at once; this is only a safety net

export default async function ThingsToDoPage() {
  const { title, featured, groups, note } = (await getContent()).todo;
  return (
    <>
      <SiteHeader tone="lamp" />
      <main className="todo">
        <h1 className="todo-title">{title}</h1>
        <a className="todo-jump" href="#nearby">Skip to everything else nearby</a>
        <Featured {...featured} />
        <Nearby groups={groups} note={note} />
      </main>
    </>
  );
}
