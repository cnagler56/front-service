"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { school } from "./schedule";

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

export const parseTeams = (text: string) => [...new Set(text.split(","))].filter((id) => school.has(id));

/** The schools picked for My plan. */
export function usePicks() {
  const [text, save] = useSaved("teams");
  const picks = useMemo(() => parseTeams(text), [text]);
  const set = (ids: string[], on: boolean) => {
    const rest = picks.filter((id) => !ids.includes(id));
    save((on ? [...rest, ...ids] : rest).join(","));
  };
  return { picks, set };
}

/** Who the visitor is here with: a school id, "fan", or nothing chosen yet. */
export function useTeam() {
  const [saved, save] = useSaved("team");
  return { team: school.get(saved), fan: saved === "fan", choose: save };
}

const TICK = 15_000;
function everyTick(l: () => void) {
  const t = setInterval(l, TICK);
  return () => clearInterval(t);
}
/** The time now, moving every 15 seconds. Null until the page is running in a browser. */
export const useNow = () => useSyncExternalStore(everyTick, () => Math.floor(Date.now() / TICK) * TICK, () => null);
