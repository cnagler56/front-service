'use client';

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { playoffsApi, Player, SignUpBody } from './playoffsApi';

/**
 * "Who's signed in" for Team Exchange (the /teamexchange pages) only. Independent of the
 * main site's UserContext: being signed in to Just4Ag does not sign you in
 * here, and the reverse.
 */
interface PlayoffsAuthValue {
  player: Player | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (body: SignUpBody) => Promise<void>;
  signOut: () => Promise<void>;
  /** Close the first-visit welcome popup for good. */
  dismissWelcome: () => void;
}

const PlayoffsAuthContext = createContext<PlayoffsAuthValue | null>(null);

export function PlayoffsAuthProvider({ children }: { children: ReactNode }) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    playoffsApi.me()
      .then(setPlayer)
      .catch(() => setPlayer(null))
      .finally(() => setLoading(false));
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setPlayer(await playoffsApi.login(email, password));
  }, []);

  const signUp = useCallback(async (body: SignUpBody) => {
    setPlayer(await playoffsApi.register(body));
  }, []);

  const signOut = useCallback(async () => {
    try { await playoffsApi.logout(); } catch { /* best effort */ }
    setPlayer(null);
  }, []);

  const dismissWelcome = useCallback(() => {
    setPlayer(p => (p ? { ...p, showWelcome: false } : p));
    playoffsApi.welcomeSeen().catch(() => { /* shows again next visit; harmless */ });
  }, []);

  return (
    <PlayoffsAuthContext.Provider value={{ player, loading, signIn, signUp, signOut, dismissWelcome }}>
      {children}
    </PlayoffsAuthContext.Provider>
  );
}

export function usePlayoffsAuth(): PlayoffsAuthValue {
  const ctx = useContext(PlayoffsAuthContext);
  if (!ctx) throw new Error('usePlayoffsAuth must be used inside <PlayoffsAuthProvider>');
  return ctx;
}

/** The signed-in player. Only call from pages inside the auth gate, where a player is guaranteed. */
export function usePlayer(): Player {
  const { player } = usePlayoffsAuth();
  if (!player) throw new Error('usePlayer called outside the signed-in area');
  return player;
}
