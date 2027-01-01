import { redirect } from "next/navigation";
import { ADMIN } from "../../_site/pages";

/** The admin page's first address, in case someone saved it. */
export default function CodesPage() {
  redirect(ADMIN);
}
