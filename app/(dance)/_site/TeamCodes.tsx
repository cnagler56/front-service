"use client";

import { useEffect, useState } from "react";
import { adminRemoveVideo, dropCode, getAllVideos, getCodes, makeCode, Refused, watch, type Code, type Video } from "./api";
import { VIDEOS } from "./pages";
import { teamName } from "./results";
import SchoolSelect from "./SchoolSelect";

const shown = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

/** For a Just4Ag admin: make team codes, and take down any video. */
export default function TeamCodes() {
  const [codes, setCodes] = useState<Code[] | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [error, setError] = useState<Error | null>(null);
  const [school, setSchool] = useState("");
  const [copied, setCopied] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([getCodes(), getAllVideos()]).then(([c, v]) => { setCodes(c); setVideos(v); }, setError);
  }, []);

  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try { await job(); } catch (e) { setError(e as Error); }
    setBusy(false);
  };
  const make = (id: string) => run(async () => { setCodes(await makeCode(id)); setSchool(""); });
  const copy = (c: Code) => run(async () => {
    const message = `${teamName(c.school)} can add its YouTube videos at ${window.location.origin}${VIDEOS}. Choose your school, then enter this team code: ${shown(c.code)}`;
    try { await navigator.clipboard.writeText(message); } catch { throw new Error("Copying was blocked. Select the code and copy it yourself."); }
    setCopied(c.school);
  });

  if (error instanceof Refused && (error.status === 401 || error.status === 403)) {
    return (
      <>
        <p>{error.status === 401 ? "Sign in to Just4Ag as an admin, then come back to this page." : "This page is for Just4Ag admins."}</p>
        <p><a href="/signin" className="button">Sign in</a></p>
      </>
    );
  }
  const has = codes?.some((c) => c.school === school);

  return (
    <>
      <p role="alert" className="error">{error?.message}</p>
      {codes === null ? !error && <p className="quiet">Loading.</p> : (
        <>
          <p className="quiet">Give a code to a coach or captain. Anyone who has it can add and remove that team&rsquo;s videos.</p>
          <form className="fields" onSubmit={(e) => { e.preventDefault(); if (!has) make(school); }}>
            <SchoolSelect label="School" value={school} onChange={setSchool} />
            <button type="submit" className="button" disabled={busy || has}>{has ? "Already has a code" : "Make a code"}</button>
          </form>
          <h2>Team codes</h2>
          {!codes.length && <p>No codes yet.</p>}
          <ul className="codes">
            {codes.toSorted((a, b) => teamName(a.school).localeCompare(teamName(b.school))).map((c) => (
              <li key={c.school}>
                <span>{teamName(c.school)}</span><b>{shown(c.code)}</b>
                <span className="actions">
                  <button type="button" className="link" onClick={() => copy(c)}>{copied === c.school ? "Copied" : "Copy message"}</button>
                  <button type="button" className="link" disabled={busy} onClick={() => window.confirm(`Replace the code for ${teamName(c.school)}? The old one stops working.`) && make(c.school)}>New code</button>
                  <button type="button" className="link" disabled={busy} onClick={() => window.confirm(`Delete the code for ${teamName(c.school)}? Its videos stay up.`) && run(async () => setCodes(await dropCode(c.school)))}>Delete code</button>
                </span>
              </li>
            ))}
          </ul>
          <h2>All videos</h2>
          {!videos.length && <p>No videos yet.</p>}
          <ul className="codes">
            {videos.map((v) => (
              <li key={v.id}>
                <span>{teamName(v.school)}</span><a href={watch(v)} target="_blank" rel="noopener">{v.title}</a>
                <span><button type="button" className="link" disabled={busy} onClick={() => window.confirm(`Remove "${v.title}"?`) && run(async () => setVideos(await adminRemoveVideo(v.id)))}>Remove</button></span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
