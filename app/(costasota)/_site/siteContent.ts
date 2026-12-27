import "server-only";
import { cache } from "react";
import { START, type Content } from "./content";
import { changeJson, readJson } from "./storage";

const FILE = "costasota/content.json";

/** Fills in the starting text for whatever owners haven't saved, including the video, which was added after they could save. */
export const withStart = (saved: Partial<Content> | null): Content => {
  const all = { ...START, ...saved };
  return { ...all, todo: { ...all.todo, featured: { ...START.todo.featured, ...all.todo.featured } } };
};

/** The site's words and photo lists: what owners saved, and the starting text for anything they haven't touched. */
export const getContent = cache(async (): Promise<Content> => {
  try {
    return withStart(await readJson<Partial<Content>>(FILE));
  } catch (e) {
    console.error("Costa Sota content could not be read:", e instanceof Error ? e.message : e);
    // While the site is running, failing here keeps the last good copy of the page up. A build has no copy to keep.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    return START;
  }
});

export const changeContent = (change: (now: Partial<Content>) => Partial<Content>) =>
  changeJson<Partial<Content>>(FILE, (now) => change(now ?? {}));
