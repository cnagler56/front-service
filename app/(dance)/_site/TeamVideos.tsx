"use client";

import { useEffect, useState } from "react";
import { addVideo, getVideos, removeVideo, watch, type Video } from "./api";
import { VIDEOS } from "./pages";
import { type School } from "./schedule";
import { CodeForm, useJob, useTeamCode } from "./teamCode";
import TeamPage from "./TeamPage";

function Videos({ team }: { team: School }) {
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [tries, setTries] = useState(0);
  const { code, keep, forget } = useTeamCode(team.id);
  const { busy, error, setError, run } = useJob(forget);
  const [link, setLink] = useState("");
  const [title, setTitle] = useState("");

  useEffect(() => {
    let here = true;
    getVideos(team.id).then((v) => here && setVideos(v), (e) => here && setError(e.message));
    return () => { here = false; };
  }, [team.id, tries, setError]);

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
            <p><button type="button" className="link" onClick={forget}>Forget the code on this device</button></p>
          </>
        ) : (
          <>
            <p>Have a code from your coach or captain? Enter it once to add and remove videos on this device.</p>
            <CodeForm school={team.id} label="Your code" keep={(c, role) => { setError(""); keep(c, role); }} />
          </>
        )}
      </section>
    </>
  );
}

export default function TeamVideos() {
  return <TeamPage here={VIDEOS}>{(team) => <Videos key={team.id} team={team} />}</TeamPage>;
}
