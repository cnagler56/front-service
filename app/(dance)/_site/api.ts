/** What this site keeps on a server: team videos, the codes that let a team change them, and feedback. */
const API = `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8081"}/dance`;

export type Video = { id: number; school: string; youtubeId: string; title: string };
/** A team, its admin's code, and who that admin lets post. */
export type Team = { school: string; code: string; people: string[] };
export type Person = { id: number; name: string; code: string };
/** News, or an event if it has a day. Day and time are as the team typed them: "2027-01-15", "18:30". */
export type Post = { id: number; school: string; title: string; details: string; day: string | null; time: string | null; place: string | null; address: string | null; pinned: boolean; teamOnly: boolean; postedAt: string };
export type NewPost = { title: string; details: string; day: string; time: string; place: string; address: string; pinned: boolean; teamOnly: boolean };
/** A viewer only sees team-only posts. A poster also changes the videos, and an admin runs the team's pages. */
export type Role = "ADMIN" | "POSTER" | "VIEWER";
export type Feedback = { id: number; message: string; email: string | null; sentAt: string };

/** A refusal whose message can be shown as it is. */
export class Refused extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function call<T>(method: string, path: string, { code, body, admin }: { code?: string; body?: object; admin?: boolean } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API + path, {
      method,
      credentials: admin ? "include" : "omit",
      headers: { ...(code && { "X-Team-Code": code }), ...(body && { "Content-Type": "application/json" }) },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Refused(0, "Couldn't reach the server. Check your connection and try again.");
  }
  if (!res.ok) {
    const error = await res.json().catch(() => null);
    throw new Refused(res.status, error?.message ?? "Something went wrong. Try again.");
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

/** Codes are typed from a message or read out loud, so drop anything a header can't carry. */
const clean = (code: string) => code.replace(/[^a-z0-9]/gi, "");

export const getVideos = (school: string) => call<Video[]>("GET", `/videos/${school}`);
export const checkCode = (school: string, code: string) => call<{ role: Role }>("POST", `/videos/${school}/check`, { code: clean(code) });
export const addVideo = (school: string, code: string, link: string, title: string) => call<Video[]>("POST", `/videos/${school}`, { code: clean(code), body: { link, title } });
export const removeVideo = (school: string, code: string, id: number) => call<Video[]>("DELETE", `/videos/${school}/${id}`, { code: clean(code) });

/** Without a code, only the posts everyone may see. */
export const getPosts = (school: string, code: string) => call<Post[]>("GET", `/posts/${school}`, { code: clean(code) });
/** With an id it changes that post; without one it adds a new one. */
export const savePost = (school: string, code: string, post: NewPost, id?: number) => call<Post[]>("POST", `/posts/${school}${id ? `/${id}` : ""}`, { code: clean(code), body: post });
export const removePost = (school: string, code: string, id: number) => call<Post[]>("DELETE", `/posts/${school}/${id}`, { code: clean(code) });

export const getPeople = (school: string, code: string) => call<Person[]>("GET", `/people/${school}`, { code: clean(code) });
export const addPerson = (school: string, code: string, name: string) => call<Person[]>("POST", `/people/${school}`, { code: clean(code), body: { name } });
export const removePerson = (school: string, code: string, id: number) => call<Person[]>("DELETE", `/people/${school}/${id}`, { code: clean(code) });

/** What every page checks for when it opens. */
export type Announcement = { message: string; postedAt: string };
export type Latest = { rounds: Record<string, string>; announcement: Announcement | null };
/** The code a team shares so its members and families see team-only posts. Null until there is one. */
export const getViewCode = (school: string, code: string) => call<{ code: string | null }>("GET", `/view-code/${school}`, { code: clean(code) });
export const makeViewCode = (school: string, code: string) => call<{ code: string }>("POST", `/view-code/${school}`, { code: clean(code) });

export const getLatest = () => call<Latest>("GET", "/latest");
/** Replaces the one that's up. An empty message takes it down. */
export const announce = (message: string) => call<Latest>("POST", "/admin/announcement", { admin: true, body: { message } });
export const saveRounds = (spots: Record<string, string>) => call<Record<string, string>>("POST", "/admin/rounds", { admin: true, body: spots });
/** A helper's code for filling in rounds is filed with the team codes under this name. */
export const HELPER = "rounds-helper";
export const saveRoundsAsHelper = (code: string, spots: Record<string, string>) => call<Record<string, string>>("POST", "/rounds", { code: clean(code), body: spots });

export const sendFeedback = (message: string, email: string) => call<void>("POST", "/feedback", { body: { message, email } });

export const signIn = (email: string, password: string) => call<void>("POST", "/admin/sign-in", { admin: true, body: { email, password } });
export const signOut = () => call<void>("POST", "/admin/sign-out", { admin: true });
export const getFeedback = () => call<Feedback[]>("GET", "/admin/feedback", { admin: true });
export const removeFeedback = (id: number) => call<Feedback[]>("DELETE", `/admin/feedback/${id}`, { admin: true });
export const getCodes = () => call<Team[]>("GET", "/admin/codes", { admin: true });
export const makeCode = (school: string) => call<Team[]>("POST", `/admin/codes/${school}`, { admin: true });
export const dropCode = (school: string) => call<Team[]>("DELETE", `/admin/codes/${school}`, { admin: true });
export const getAllVideos = () => call<Video[]>("GET", "/admin/videos", { admin: true });
export const adminRemoveVideo = (id: number) => call<Video[]>("DELETE", `/admin/videos/${id}`, { admin: true });
export const getAllPosts = () => call<Post[]>("GET", "/admin/posts", { admin: true });
export const adminRemovePost = (id: number) => call<Post[]>("DELETE", `/admin/posts/${id}`, { admin: true });

/** Codes are shown in two halves, which are easier to read out. */
export const shown = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

export const watch = (v: Video) => `https://www.youtube.com/watch?v=${v.youtubeId}`;
