import { ADMIN, EDIT, LOGINS, REQUESTS } from "./pages";

/** Plain links, so the browser can warn an owner who leaves with unsaved changes. */
export default function AdminNav({ on }: { on: "visitors" | "requests" | "edit" | "logins" }) {
  return (
    <nav className="admin-tabs" aria-label="Admin">
      <a href={ADMIN} aria-current={on === "visitors" ? "page" : undefined}>Visitors</a>
      <a href={REQUESTS} aria-current={on === "requests" ? "page" : undefined}>Requests</a>
      <a href={EDIT} aria-current={on === "edit" ? "page" : undefined}>Edit site</a>
      <a href={LOGINS} aria-current={on === "logins" ? "page" : undefined}>Logins</a>
    </nav>
  );
}
