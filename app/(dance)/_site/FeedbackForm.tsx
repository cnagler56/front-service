"use client";

import { useState } from "react";
import { sendFeedback } from "./api";
import { useJob } from "./teamCode";

export default function FeedbackForm() {
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const { busy, error, run } = useJob();

  if (sent) {
    return (
      <>
        <p role="status"><b>Thank you. Your suggestion was sent.</b></p>
        <p><button type="button" className="link" onClick={() => setSent(false)}>Send another</button></p>
      </>
    );
  }
  return (
    <form className="feedback" onSubmit={(e) => { e.preventDefault(); run(async () => { await sendFeedback(message, email); setMessage(""); setSent(true); }); }}>
      <label className="field">Your suggestion<textarea required rows={6} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
      <label className="field">Your email, only if you&rsquo;d like a reply<input type="email" autoComplete="email" maxLength={120} value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <p role="alert" className="error">{error}</p>
      <button type="submit" className="button" disabled={busy}>Send suggestion</button>
    </form>
  );
}
