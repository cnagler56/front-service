'use client';

import { createContext, ReactNode, useCallback, useContext, useState } from 'react';
import type { League } from './playoffsApi';

const KEY = 'playoffs-league';

interface LeagueValue {
  league: League;
  setLeague: (l: League) => void;
}

const LeagueContext = createContext<LeagueValue | null>(null);

/**
 * Which playoffs the player is looking at: the NFL or the College Football
 * Playoff. Both share one points balance; this only picks what the market,
 * scores and rules pages show. Remembered in this browser, if storage works.
 */
export function LeagueProvider({ children }: { children: ReactNode }) {
  // Read the saved choice up front. Nothing league-specific renders until the
  // player's sign-in has loaded in the browser, so this can't cause a mismatch.
  const [league, setLeagueState] = useState<League>(() => {
    try {
      const saved = typeof window === 'undefined' ? null : window.localStorage.getItem(KEY);
      return saved === 'CFB' ? 'CFB' : 'NFL';
    } catch {
      return 'NFL'; // storage blocked
    }
  });

  const setLeague = useCallback((l: League) => {
    setLeagueState(l);
    try { window.localStorage.setItem(KEY, l); } catch { /* not remembered, that's fine */ }
  }, []);

  return <LeagueContext.Provider value={{ league, setLeague }}>{children}</LeagueContext.Provider>;
}

export function useLeague(): LeagueValue {
  const ctx = useContext(LeagueContext);
  if (!ctx) throw new Error('useLeague must be used inside <LeagueProvider>');
  return ctx;
}
