"use client";

import { useActionState } from "react";
import { signIn } from "./adminActions";

export default function SignIn() {
  const [error, action, busy] = useActionState(signIn, "");
  return (
    <form action={action} className="admin-signin">
      <label>Password
        <input type="password" name="password" required autoComplete="current-password"
          aria-invalid={!!error} aria-describedby={error ? "signin-error" : undefined} />
      </label>
      <button className="button" type="submit" disabled={busy}>{busy ? "Checking" : "Sign in"}</button>
      {error && <p id="signin-error" role="alert">{error}</p>}
    </form>
  );
}
