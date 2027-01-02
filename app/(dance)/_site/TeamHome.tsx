"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Address from "./Address";
import { getPosts, Refused, type NewPost, type Post, removePost, savePost } from "./api";
import { Venue } from "./Days";
import { TEAM, TEAM_ADMIN, WEEKEND } from "./pages";
import { LENGTH, type School } from "./schedule";
import { useNow, useSaved, useSport } from "./store";
import { CodeForm, useJob, useTeamCode } from "./teamCode";
import TeamPage from "./TeamPage";
import { dayName, useTimes, weekday } from "./time";

const clock = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", hour: "numeric", minute: "2-digit" });
const postedOn = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric" });
/** The year shows only when it isn't this one, so a date typed with the wrong year stands out. */
const year = (day: string) => (day.slice(0, 4) === today().slice(0, 4) ? "" : `, ${day.slice(0, 4)}`);
const when = (p: Post) => `${dayName(p.day!)}${year(p.day!)}${p.time ? `, ${clock.format(Date.parse(`1970-01-01T${p.time}Z`))}` : ""}`;
/** The visitor's own date, written like an event's. */
const today = () => new Intl.DateTimeFormat("en-CA").format(new Date());

/** The team's next time on a floor. */
function NextUp({ team }: { team: School }) {
  const now = useNow() ?? 0;
  const { time } = useTimes();
  const next = useSport().guide.slotsOf(team.id).find((s) => s.start + LENGTH > now);
  return (
    <section className="welcome">
      <h2>{next ? "Next performance" : "Our weekend"}</h2>
      {next ? <p><b>{weekday(next.day)}, {time(next.start)}</b><br />{next.division} {next.round}<Venue floor={next.floor} /></p> : <p>All of the team&rsquo;s times are over.</p>}
      <p><Link href={WEEKEND}>See our weekend</Link></p>
    </section>
  );
}

/** A post as the form holds it. */
const draft = (p?: Post): NewPost => ({ title: p?.title ?? "", details: p?.details ?? "", day: p?.day ?? "", time: p?.time ?? "", place: p?.place ?? "", address: p?.address ?? "", pinned: p?.pinned ?? false, teamOnly: p?.teamOnly ?? true });

function PostForm({ post, busy, save, cancel }: { post?: Post; busy: boolean; save: (p: NewPost) => void; cancel: () => void }) {
  const [event, setEvent] = useState(Boolean(post?.day));
  const [p, setP] = useState(draft(post));
  const on = (name: keyof NewPost) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { const { value } = e.target; setP((was) => ({ ...was, [name]: value })); };
  const submit = (e: React.FormEvent) => { e.preventDefault(); save(event ? p : { ...p, day: "", time: "", place: "", address: "" }); };
  return (
    <form className="post-form" onSubmit={submit}>
      <h2>{post ? "Edit post" : "Add news or an event"}</h2>
      <div className="choices" role="group" aria-label="Kind of post">
        <button type="button" aria-pressed={!event} onClick={() => setEvent(false)}>News</button>
        <button type="button" aria-pressed={event} onClick={() => setEvent(true)}>Event</button>
      </div>
      <label className="field">Title<input required maxLength={100} value={p.title} onChange={on("title")} /></label>
      {event && p.day.length === 10 && p.day < today() && <p role="alert" className="error">That date has passed, so only you will see this event. Check the year.</p>}
      {event && (
        <div className="fields">
          <label className="field">Date<input required type="date" min={post?.day && post.day < today() ? undefined : today()} value={p.day} onChange={on("day")} /></label>
          <label className="field">Time, where it&rsquo;s happening (optional)<input type="time" value={p.time} onChange={on("time")} /></label>
          <label className="field field-wide">Place (optional)<input maxLength={120} value={p.place} onChange={on("place")} /></label>
          <label className="field field-wide">Address, with city and state (optional)<input maxLength={200} autoComplete="off" value={p.address} onChange={on("address")} /></label>
        </div>
      )}
      <label className="field">Details (optional)<textarea rows={5} maxLength={2000} value={p.details} onChange={on("details")} /></label>
      <label className="check"><input type="checkbox" checked={p.pinned} onChange={(e) => { const { checked } = e.target; setP((was) => ({ ...was, pinned: checked })); }} /> Pin to the top</label>
      <div className="field">
        <span id="who">Who can see it</span>
        <div className="choices" role="group" aria-labelledby="who">
          <button type="button" aria-pressed={p.teamOnly} onClick={() => setP((was) => ({ ...was, teamOnly: true }))}>Only our team</button>
          <button type="button" aria-pressed={!p.teamOnly} onClick={() => setP((was) => ({ ...was, teamOnly: false }))}>Anyone</button>
        </div>
      </div>
      <p className="quiet">{p.teamOnly ? <>People need your team code to see this. Get it on the <Link href={TEAM_ADMIN}>Team admin page</Link>.</> : "Anyone who opens your team's page can see this, so leave out anything private."}</p>
      <p className="actions"><button type="submit" className="button" disabled={busy}>{post ? "Save changes" : "Post"}</button><button type="button" className="link" onClick={cancel}>Cancel</button></p>
    </form>
  );
}

function Home({ team, teamKey }: { team: School; teamKey: string }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  /** The last list this device got, shown until a newer one arrives. */
  const [copy, keepCopy] = useSaved(`posts.${teamKey}`);
  const [tries, setTries] = useState(0);
  /** The post being changed, or "new". */
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const { code, admin, keep, forget } = useTeamCode(teamKey);
  const [entering, setEntering] = useState(false);
  /** The code on this device was replaced or removed. */
  const [ended, setEnded] = useState(false);
  const { busy, error, setError, run } = useJob(forget);

  useEffect(() => {
    let here = true;
    getPosts(teamKey, code).then((p) => { if (here) { setPosts(p); keepCopy(JSON.stringify(p)); } }, (e) => {
      if (!here) return;
      if (code && e instanceof Refused && e.status === 403) { setEnded(true); setPosts(null); forget(); } // and then this runs again without it
      else setError(e.message);
    });
    return () => { here = false; };
  }, [teamKey, code, tries, setError, keepCopy]); // eslint-disable-line react-hooks/exhaustive-deps -- forget is new each time

  const take = (p: Post[]) => { setPosts(p); keepCopy(JSON.stringify(p)); };
  const close = () => { setEditing(null); setError(""); };
  const save = (id?: number) => (p: NewPost) => run(async () => { take(await savePost(teamKey, code, p, id)); setEditing(null); });
  const remove = (p: Post) => { if (window.confirm(`Remove "${p.title}"? It can't be brought back.`)) run(async () => take(await removePost(teamKey, code, p.id))); };

  const known: Post[] = posts ?? JSON.parse(copy || "[]");
  const events = known.filter((p) => p.day).sort((a, b) => `${a.day}${a.time ?? ""}`.localeCompare(`${b.day}${b.time ?? ""}`));
  const coming = events.filter((p) => p.day! >= today());
  const past = events.filter((p) => p.day! < today()).reverse();
  const news = known.filter((p) => !p.day);
  const showing = [...coming, ...news].sort((a, b) => Number(b.pinned) - Number(a.pinned)); // pinned, then events by date, then news
  const pin = (p: Post) => run(async () => take(await savePost(teamKey, code, { ...draft(p), pinned: !p.pinned }, p.id)));
  const problem = <p role="alert" className="error">{error}</p>;

  const list = (items: Post[]) => (
    <ul className="posts">
      {items.map((p) => (
        <li key={p.id} className={p.day ? "post" : "post post-news"}>
          {admin && editing === p.id ? <PostForm post={p} busy={busy} save={save(p.id)} cancel={close} /> : (
            <>
              {p.day && <p className="post-when">{when(p)}</p>}
              <h2>{p.title}</h2>
              {p.teamOnly && <p className="quiet">Only your team sees this</p>}
              {p.place && <p className="post-place">{p.place}</p>}
              {p.address && <Address address={p.address} event={p.title} />}
              {p.details && <p className="note">{p.details}</p>}
              {!p.day && <p className="quiet">{postedOn.format(new Date(p.postedAt))}</p>}
              {admin && (
                <p className="actions post-tools">
                  {(!p.day || p.day >= today()) && <button type="button" className="link" disabled={busy} onClick={() => pin(p)} aria-label={`${p.pinned ? "Unpin" : "Pin to top"}: ${p.title}`}>{p.pinned ? "Unpin" : "Pin to top"}</button>}
                  <button type="button" className="link" disabled={busy} onClick={() => { close(); setEditing(p.id); }} aria-label={`Edit ${p.title}`}>Edit</button>
                  <button type="button" className="link" disabled={busy} onClick={() => remove(p)} aria-label={`Remove ${p.title}`}>Remove</button>
                </p>
              )}
            </>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <div className="team-home" data-empty={showing.length ? undefined : ""}>
        {showing.length > 0 && list(showing)}
        {posts === null && !copy && !error && <p className="quiet">Loading news and events. This can take a few seconds.</p>}
        {posts === null && error && <p><button type="button" className="button" onClick={() => { setError(""); setTries(tries + 1); }}>Try again</button></p>}
        {editing !== "new" && error && problem}
        <NextUp team={team} />
      </div>
      {admin && past.length > 0 && <section className="family"><p>These events are over. Only you see them.</p>{list(past)}</section>}
      {admin && (editing === "new" ? <><PostForm busy={busy} save={save()} cancel={close} />{problem}</> : <p><button type="button" className="button" onClick={() => { close(); setEditing("new"); }}>Add news or an event</button></p>)}
      {ended && !code && <p role="alert" className="error">The code on this device stopped working. Ask your team admin for the new one.</p>}
      {!admin && (code ? <p className="quiet">You&rsquo;re seeing your team&rsquo;s private posts. <button type="button" className="link" onClick={() => { setPosts(null); forget(); }}>Forget the code on this device</button></p>
        : entering ? <section className="family"><h2>Enter your team&rsquo;s code</h2><CodeForm school={teamKey} label="Code" keep={(c, role) => { setEnded(false); setEntering(false); keep(c, role); }} /></section>
          : <p>On this team, or family? Some posts are only for you. <button type="button" className="link" onClick={() => setEntering(true)}>Enter your team&rsquo;s code</button></p>)}
    </>
  );
}

export default function TeamHome() {
  return <TeamPage here={TEAM}>{(team, key) => <Home key={key} team={team} teamKey={key} />}</TeamPage>;
}
