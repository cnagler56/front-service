"use client";

import { useState } from "react";
import { PLAN } from "./pages";
import { useSport } from "./store";

export default function ShareLink({ picks, label = "Link to share this plan" }: { picks: string[]; label?: string }) {
  const [copied, setCopied] = useState("");
  const { sport } = useSport();
  const link = `${window.location.origin}${PLAN}?sport=${sport}&teams=${picks.join(",")}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(link); } catch { setCopied(""); }
  };
  return (
    <div className="share">
      <label className="field">{label}<input readOnly value={link} onFocus={(e) => e.target.select()} /></label>
      <button type="button" className="button" onClick={copy}>{copied === link ? "Copied" : "Copy link"}</button>
    </div>
  );
}
