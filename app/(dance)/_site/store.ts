"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { type Announcement, getLatest, type Latest } from "./api";
import { type Filled, GUIDES, makeGuides, school, type Sport } from "./schedule";

/** Choices are kept in this browser only. If it blocks storage, they last until the page closes. */
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function read(key: string) {
  try { return localStorage.getItem(key) ?? memory.get(key) ?? ""; } catch { return memory.get(key) ?? ""; }
}
function write(key: string, value: string) {
  memory.set(key, value);
  try { localStorage.setItem(key, value); } catch { /* kept in memory */ }
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  window.addEventListener("storage", l); // another tab changed it
  return () => { listeners.delete(l); window.removeEventListener("storage", l); };
}

export function useSaved(key: string): [string, (v: string) => void] {
  const name = `dance.${key}`;
  const value = useSyncExternalStore(subscribe, () => read(name), () => "");
  return [value, useCallback((v: string) => write(name, v), [name])];
}

/** The same choices, outside a component's drawing. */
export const savedFor = (key: string) => read(`dance.${key}`);
export const saveFor = (key: string, value: string) => write(`dance.${key}`, value);

export const parseTeams = (text: string) => [...new Set(text.split(","))].filter((id) => school.has(id));

/** A list someone emptied, as opposed to one they never started. */
const EMPTIED = "none";

/** The schools picked for My plan. Dance and cheer have a list each, which starts with the visitor's own school. */
export function usePicks(which?: Sport) {
  const { sport: showing } = useSport();
  const sport = which ?? showing;
  const { team } = useTeam();
  const [text, save] = useSaved(sport === "cheer" ? "teams.cheer" : "teams");
  const own = team && GUIDES[sport].has(team.id) ? team.id : "";
  const picks = useMemo(() => parseTeams(text || own), [text, own]);
  const set = (ids: string[], on: boolean) => {
    const rest = picks.filter((id) => !ids.includes(id));
    save((on ? [...rest, ...ids] : rest).join(",") || EMPTIED);
  };
  return { picks, set };
}

/** Later rounds filled in on the server. The last copy is kept here, so the schedule still works without a connection. */
const ROUNDS = "dance.rounds";
let latest: { text: string; filled: Filled; guides: typeof GUIDES } = { text: "", filled: {}, guides: GUIDES };
function withRounds(text: string) {
  if (text === latest.text) return latest;
  let filled: Filled = {};
  try { filled = JSON.parse(text || "{}"); } catch { /* a damaged copy is replaced by the next one */ }
  return (latest = { text, filled, guides: makeGuides(filled) });
}
const useRounds = () => withRounds(useSaved("rounds")[0]);
export const useFilled = () => useRounds().filled;
export const keepRounds = (filled: Filled) => write(ROUNDS, JSON.stringify(filled));

const ANNOUNCEMENT = "dance.announcement";
export function keepLatest({ rounds, announcement }: Latest) {
  keepRounds(rounds);
  write(ANNOUNCEMENT, announcement ? JSON.stringify(announcement) : "");
}
export function useAnnouncement(): Announcement | null {
  const [text] = useSaved("announcement");
  return useMemo(() => { try { return JSON.parse(text || "null"); } catch { return null; } }, [text]);
}

/** Gets the filled-in rounds and the announcement when the site opens, and again when someone comes back to it. */
export function useLatest() {
  useEffect(() => {
    let last = 0;
    const load = () => {
      if (document.hidden || Date.now() - last < 60_000) return;
      last = Date.now();
      getLatest().then(keepLatest, () => { last = 0; }); // keep what we have, and try again next time
    };
    load();
    document.addEventListener("visibilitychange", load);
    return () => document.removeEventListener("visibilitychange", load);
  }, []);
}

/** Dance or cheer, switched at the top of every page. */
export function useSport() {
  const [saved, save] = useSaved("sport");
  const sport: Sport = saved === "cheer" ? "cheer" : "dance";
  const { guides } = useRounds();
  return { sport, guide: guides[sport], setSport: save as (s: Sport) => void };
}

/** What a team's codes and videos are filed under. A school's cheer and dance teams are separate. */
const CHEER = "cheer-";
export const teamKey = (sport: Sport, id: string) => (sport === "cheer" ? CHEER + id : id);
export const fromTeamKey = (key: string): { sport: Sport; id: string } =>
  key.startsWith(CHEER) ? { sport: "cheer", id: key.slice(CHEER.length) } : { sport: "dance", id: key };

/** Who the visitor is here with: a school id, "fan", or nothing chosen yet. */
export function useTeam() {
  const [saved, save] = useSaved("team");
  return { team: school.get(saved), fan: saved === "fan", choose: save };
}

/** The visitor's own school's team in the sport that isn't showing. On until they uncheck it, separately for each sport. */
export function useOtherTeam() {
  const { sport, guide } = useSport();
  const { team } = useTeam();
  const [saved, save] = useSaved(`other.${sport}`);
  const other = useRounds().guides[sport === "cheer" ? "dance" : "cheer"];
  // spirit programs are in both guides already
  const slots = team ? other.slotsOf(team.id).filter((s) => !guide.slotsOf(team.id).some((x) => x.id === s.id)) : [];
  const on = slots.length > 0 && saved !== "off";
  return {
    sport: other.sport,
    school: slots.length ? team : undefined,
    on,
    setOn: (yes: boolean) => save(yes ? "" : "off"),
    slots: on ? slots : [],
    rounds: on ? other.couldReach([team!.id]) : [],
    notices: on ? other.NOTICES : [],
  };
}
export type OtherTeam = ReturnType<typeof useOtherTeam>;

const TICK = 15_000;
function everyTick(l: () => void) {
  const t = setInterval(l, TICK);
  return () => clearInterval(t);
}
/** The time now, moving every 15 seconds. Null until the page is running in a browser. */
export const useNow = () => useSyncExternalStore(everyTick, () => Math.floor(Date.now() / TICK) * TICK, () => null);
