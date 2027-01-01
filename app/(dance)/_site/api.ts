/** The one thing this site keeps on a server: team videos and the codes that let a team change them. */
const API = `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8081"}/dance`;

export type Video = { id: number; school: string; youtubeId: string; title: string };
export type Code = { school: string; code: string };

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
export const checkCode = (school: string, code: string) => call<void>("POST", `/videos/${school}/check`, { code: clean(code) });
export const addVideo = (school: string, code: string, link: string, title: string) => call<Video[]>("POST", `/videos/${school}`, { code: clean(code), body: { link, title } });
export const removeVideo = (school: string, code: string, id: number) => call<Video[]>("DELETE", `/videos/${school}/${id}`, { code: clean(code) });

export const getCodes = () => call<Code[]>("GET", "/admin/codes", { admin: true });
export const makeCode = (school: string) => call<Code[]>("POST", `/admin/codes/${school}`, { admin: true });
export const dropCode = (school: string) => call<Code[]>("DELETE", `/admin/codes/${school}`, { admin: true });
export const getAllVideos = () => call<Video[]>("GET", "/admin/videos", { admin: true });
export const adminRemoveVideo = (id: number) => call<Video[]>("DELETE", `/admin/videos/${id}`, { admin: true });

export const watch = (v: Video) => `https://www.youtube.com/watch?v=${v.youtubeId}`;
