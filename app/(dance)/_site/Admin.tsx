"use client";

import { useEffect, useState } from "react";
import { adminRemovePost, adminRemoveVideo, announce, dropCode, HELPER, saveRounds, getAllPosts, getAllVideos, getCodes, getFeedback, makeCode, Refused, removeFeedback, shown, signIn, signOut, watch, type Feedback, type Post, type Team, type Video } from "./api";
import { ROUNDS, TEAM_ADMIN } from "./pages";
import { teamName as schoolName } from "./results";
import Rounds from "./Rounds";
import SchoolSelect from "./SchoolSelect";
import { fromTeamKey, keepLatest, teamKey, useAnnouncement, useSport } from "./store";
import { useJob } from "./teamCode";

type Data = { feedback: Feedback[]; teams: Team[]; videos: Video[]; posts: Post[] };
const load = async (): Promise<Data> => {
  const [feedback, teams, videos, posts] = await Promise.all([getFeedback(), getCodes(), getAllVideos(), getAllPosts()]);
  return { feedback, teams, videos, posts };
};
const isOut = (e: unknown) => e instanceof Refused && (e.status === 401 || e.status === 403);
const sentOn = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

function SignIn({ onIn }: { onIn: (d: Data) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { busy, error, run } = useJob();
  return (
    <>
      <p>Sign in with your Just4Ag admin email and password.</p>
      <form className="fields" onSubmit={(e) => { e.preventDefault(); run(async () => { await signIn(email, password); onIn(await load()); }); }}>
        <label className="field">Email<input required type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="field">Password<input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button type="submit" className="button" disabled={busy}>Sign in</button>
      </form>
      <p role="alert" className="error">{error}</p>
    </>
  );
}

const teamName = (key: string) => { const { sport, id } = fromTeamKey(key); return `${schoolName(id)} ${sport}`; };

const TABS = ["Rounds", "Announcement", "Feedback", "Teams", "Posts", "Videos"] as const;

/** The message across the top of every page. */
function Announce({ busy, post }: { busy: boolean; post: (message: string) => Promise<void> }) {
  const now = useAnnouncement();
  const [message, setMessage] = useState("");
  return (
    <>
      <p className="quiet">This shows across the top of every page, for dance and cheer. People see it when they open the site or come back to it. A new one replaces the last, even for anyone who hid it.</p>
      {now && (
        <section className="family">
          <h2>Showing now</h2>
          <p className="note">{now.message}</p>
          <p className="quiet">Posted {sentOn.format(new Date(now.postedAt))}</p>
          <p><button type="button" className="link" disabled={busy} onClick={() => post("")}>Take it down</button></p>
        </section>
      )}
      <form className="fields" onSubmit={async (e) => { e.preventDefault(); await post(message); setMessage(""); }}>
        <label className="field field-wide">{now ? "Replace it with" : "Announcement"}<input required maxLength={200} autoComplete="off" value={message} onChange={(e) => setMessage(e.target.value)} /></label>
        <button type="submit" className="button" disabled={busy}>Show it to everyone</button>
      </form>
    </>
  );
}

/** For whoever runs the site: read feedback, give each team an admin, and take down any video. */
export default function Admin() {
  const [data, setData] = useState<Data | "out" | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Rounds");
  const [school, setSchool] = useState("");
  const { sport } = useSport();
  const key = teamKey(sport, school);
  const [copied, setCopied] = useState("");
  const { busy, error, setError, run } = useJob();

  useEffect(() => { load().then(setData, (e) => (isOut(e) ? setData("out") : setError(e.message))); }, [setError]);

  if (data === "out") return <SignIn onIn={setData} />;
  if (data === null) return <><p role="alert" className="error">{error}</p>{!error && <p className="quiet">Loading.</p>}</>;

  /** A change that ends with a fresh list. If the session has ended, back to signing in. */
  const change = (job: () => Promise<Partial<Data>>) => run(async () => {
    try { setData({ ...data, ...(await job()) }); } catch (e) { if (isOut(e)) setData("out"); throw e; }
  });
  const make = (id: string) => change(async () => { const teams = await makeCode(id); setSchool(""); return { teams }; });
  const copy = (t: Team) => run(async () => {
    const message = t.school === HELPER
      ? `You can fill in the semifinal and final rounds on the nationals site. Go to ${window.location.origin}${ROUNDS} and enter this helper code: ${shown(t.code)}`
      : `You're the team admin for ${teamName(t.school)}. Go to ${window.location.origin}${TEAM_ADMIN}?sport=${fromTeamKey(t.school).sport}, choose your school, then enter your team admin code: ${shown(t.code)}. You can post news, events and YouTube videos for your team, and choose who else can add videos.`;
    try { await navigator.clipboard.writeText(message); } catch { throw new Error("Copying was blocked. Select the code and copy it yourself."); }
    setCopied(t.school);
  });
  const has = data.teams.some((t) => t.school === key);
  const helper = data.teams.find((t) => t.school === HELPER);
  const teams = data.teams.filter((t) => t !== helper);
  const counts = { Feedback: data.feedback.length, Teams: teams.length, Videos: data.videos.length, Posts: data.posts.length };

  return (
    <>
      <div className="tabs" role="group" aria-label="Show">
        {TABS.map((t) => <button key={t} type="button" aria-pressed={t === tab} onClick={() => setTab(t)}>{t}{t !== "Rounds" && t !== "Announcement" && ` (${counts[t]})`}</button>)}
      </div>
      <p role="alert" className="error">{error}</p>

      {/* hidden, not gone, so a half-entered round survives a look at another tab */}
      <div hidden={tab !== "Rounds"}>
        <Rounds save={async (spots) => { try { return await saveRounds(spots); } catch (e) { if (isOut(e)) throw new Error("You've been signed out. Sign in again in another tab, then save here."); throw e; } }} />
        <section className="family">
          <h2>Get help with this</h2>
          <p>A helper can fill in rounds with a code, without seeing the rest of this page.</p>
          {helper ? (
            <p className="actions">
              <b>{shown(helper.code)}</b>
              <button type="button" className="link" onClick={() => copy(helper)}>{copied === HELPER ? "Copied" : "Copy message"}</button>
              <button type="button" className="link" disabled={busy} onClick={() => window.confirm("Remove the helper code? It stops working. Rounds already saved stay.") && change(async () => ({ teams: await dropCode(HELPER) }))}>Remove code</button>
            </p>
          ) : <p><button type="button" className="button" disabled={busy} onClick={() => make(HELPER)}>Make a helper code</button></p>}
        </section>
      </div>

      {tab === "Announcement" && <Announce busy={busy} post={(message) => change(async () => { keepLatest(await announce(message)); return {}; })} />}

      {tab === "Feedback" && (!data.feedback.length ? <p>No feedback yet.</p> : (
        <ul className="notes">
          {data.feedback.map((f) => (
            <li key={f.id}>
              <p className="note">{f.message}</p>
              <p className="quiet">{sentOn.format(new Date(f.sentAt))}{f.email && <>, from <a href={`mailto:${f.email}`}>{f.email}</a></>}</p>
              <button type="button" className="link" disabled={busy} onClick={() => window.confirm("Delete this feedback? It can't be brought back.") && change(async () => ({ feedback: await removeFeedback(f.id) }))}>Delete</button>
            </li>
          ))}
        </ul>
      ))}

      {tab === "Teams" && (
        <>
          <p className="quiet">Give each team&rsquo;s code to one coach or captain. That makes them the team admin: they can post news, events and videos for their team, and choose who else can add videos. Cheer and dance teams have separate codes, so use the switch at the top for the other one.</p>
          <form className="fields" onSubmit={(e) => { e.preventDefault(); if (!has) make(key); }}>
            <SchoolSelect key={sport} label={`School (${sport} team)`} value={school} onChange={setSchool} />
            <button type="submit" className="button" disabled={busy || has}>{has ? "Already has an admin code" : "Make an admin code"}</button>
          </form>
          {!teams.length && <p>No teams yet.</p>}
          <ul className="codes">
            {teams.toSorted((a, b) => teamName(a.school).localeCompare(teamName(b.school))).map((t) => (
              <li key={t.school}>
                <span><b>{teamName(t.school)}</b>{t.people.length > 0 && <small>Also posting: {t.people.join(", ")}</small>}</span>
                <b>{shown(t.code)}</b>
                <span className="actions">
                  <button type="button" className="link" onClick={() => copy(t)}>{copied === t.school ? "Copied" : "Copy message"}</button>
                  <button type="button" className="link" disabled={busy} onClick={() => window.confirm(`Replace the admin code for ${teamName(t.school)}? The old one stops working. People the admin added keep theirs.`) && make(t.school)}>New code</button>
                  <button type="button" className="link" disabled={busy} onClick={() => window.confirm(`Remove ${teamName(t.school)}? Its admin and everyone they added lose access. Their posts and videos stay up.`) && change(async () => ({ teams: await dropCode(t.school) }))}>Remove team</button>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {tab === "Posts" && (!data.posts.length ? <p>No team news or events yet.</p> : (
        <ul className="notes">
          {data.posts.map((p) => (
            <li key={p.id}>
              <p><b>{p.title}</b></p>
              <p className="quiet">{teamName(p.school)}, {p.day ? `event on ${p.day}${p.time ? ` at ${p.time}` : ""}` : "news"}{p.place && `, ${p.place}`}{p.address && `, ${p.address}`}{p.teamOnly && ", only their team sees it"}</p>
              {p.details && <p className="note">{p.details}</p>}
              <button type="button" className="link" disabled={busy} onClick={() => window.confirm(`Remove "${p.title}"? It can't be brought back.`) && change(async () => ({ posts: await adminRemovePost(p.id) }))}>Remove</button>
            </li>
          ))}
        </ul>
      ))}

      {tab === "Videos" && (!data.videos.length ? <p>No videos yet.</p> : (
        <ul className="codes">
          {data.videos.map((v) => (
            <li key={v.id}>
              <span>{teamName(v.school)}</span><a href={watch(v)} target="_blank" rel="noopener">{v.title}</a>
              <span><button type="button" className="link" disabled={busy} onClick={() => window.confirm(`Remove "${v.title}"?`) && change(async () => ({ videos: await adminRemoveVideo(v.id) }))}>Remove</button></span>
            </li>
          ))}
        </ul>
      ))}

      <p><button type="button" className="link" disabled={busy} onClick={() => run(async () => { await signOut(); setData("out"); })}>Sign out</button></p>
    </>
  );
}
