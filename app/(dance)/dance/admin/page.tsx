import type { Metadata } from "next";
import Admin from "../../_site/Admin";

export const metadata: Metadata = { title: "Site admin" };

export default function AdminPage() {
  return <><h1>Site admin</h1><Admin /></>;
}
