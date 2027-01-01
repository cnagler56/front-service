"use client";

import { useEffect, useState } from "react";
import { addVideo, checkCode, getVideos, Refused, removeVideo, watch, type Video } from "./api";
import { VIDEOS } from "./pages";
import { type School } from "./schedule";
import { useSaved } from "./store";
import TeamPage from "./TeamPage";

function Videos({ team }: { team: School }) {
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [error, setError] = useState("");
  const [tries, setTries] = useState(0);
  const [code, saveCode] = useSaved(`code.${team.id}`); // only ever a code the server accepted
  const [typed, setTyped] = useState("");
  const [link, setLink] = useState("");
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let here = true;
    getVideos(team.id).then((v) => here && setVideos(v), (e) => here && setError(e.message));
    return () => { here = false; };
  }, [team.id, tries]);

  /** Runs one change at a time. If the code was replaced, asks for the new one. */
  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await job(); } catch (e) {
      if (e instanceof Refused && e.status === 403) saveCode("");
      setError((e as Error).message);
    }
    setBusy(false);
  };
  const unlock = (e: React.FormEvent) => { e.preventDefault(); run(async () => { await checkCode(team.id, typed); saveCode(typed); setTyped(""); }); };
  const add = (e: React.FormEvent) => { e.preventDefault(); run(async () => { setVideos(await addVideo(team.id, code, link, title)); setLink(""); setTitle(""); }); };
  const remove = (v: Video) => { if (window.confirm(`Remove "${v.title}"?`)) run(async () => setVideos(await removeVideo(team.id, code, v.id))); };

  return (
    <>
      {videos === null ? (error ? <p><button type="button" className="button" onClick={() => { setError(""); setTries(tries + 1); }}>Try again</button></p> : <p className="quiet">Loading videos. This can take a few seconds.</p>)
        : !videos.length ? <p>No videos yet.</p> : (
          <ul className="videos">
            {videos.map((v) => (
              <li key={v.id}>
                <a href={watch(v)} target="_blank" rel="noopener">
                  {/* eslint-disable-next-line @next/next/no-img-element -- straight from YouTube, so it costs nothing to serve */}
                  <img src={`https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`} alt="" width={320} height={180} loading="lazy" />
                  <span>{v.title}</span>
                </a>
                {code && <button type="button" className="link" disabled={busy} onClick={() => remove(v)} aria-label={`Remove ${v.title}`}>Remove</button>}
              </li>
            ))}
          </ul>
        )}
      <p role="alert" className="error">{error}</p>
      <section className="family">
        <h2>Add a video</h2>
        {code ? (
          <>
            <form className="fields" onSubmit={add}>
              <label className="field field-wide">YouTube link<input required inputMode="url" value={link} onChange={(e) => setLink(e.target.value)} /></label>
              <label className="field field-wide">Title<input required maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
              <button type="submit" className="button" disabled={busy}>Add video</button>
            </form>
            <p className="quiet">Anyone who opens this page can see and watch these, so leave out anything you want to keep private.</p>
            <p><button type="button" className="link" onClick={() => saveCode("")}>Forget the code on this device</button></p>
          </>
        ) : (
          <>
            <p>Your coach or captain has a code for your team. Enter it once to add and remove videos on this device.</p>
            <form className="fields" onSubmit={unlock}>
              <label className="field">Team code<input required autoComplete="off" autoCapitalize="characters" value={typed} onChange={(e) => setTyped(e.target.value)} /></label>
              <button type="submit" className="button" disabled={busy}>Use code</button>
            </form>
          </>
        )}
      </section>
    </>
  );
}

export default function TeamVideos() {
  return <TeamPage here={VIDEOS}>{(team) => <Videos key={team.id} team={team} />}</TeamPage>;
}
