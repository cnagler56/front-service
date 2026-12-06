'use client';

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { playoffsApi, Player, SignUpBody } from './playoffsApi';

/**
 * "Who's signed in" for Team Exchange (the /teamexchange pages) only. Independent of the
 * main site's UserContext: being signed in to Just4Ag does not sign you in
 * here, and the reverse. With no player, the visitor is a guest who can look
 * around the market; anything that needs an account calls askToJoin.
 */

export type JoinMode = 'signin' | 'signup';
/** Why the sign-up popup is open, shown at its top, and which tab it starts on. */
export interface JoinPrompt { mode: JoinMode; reason?: string }

/** A guest closed the welcome popup on this device (guests have no account to remember it on). */
const GUEST_WELCOME_KEY = 'teamexchange-guest-welcome-seen';

function guestSawWelcome(): boolean {
  try { return window.localStorage.getItem(GUEST_WELCOME_KEY) === '1'; } catch { return false; }
}
interface PlayoffsAuthValue {
  player: Player | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (body: SignUpBody) => Promise<void>;
  signOut: () => Promise<void>;
  /** Close the first-visit welcome popup for good. */
  dismissWelcome: () => void;
  /** Guests only: the welcome popup hasn't been closed on this device yet. */
  guestWelcome: boolean;
  /** Open the sign-in / create-account popup, e.g. when a guest tries to trade. */
  askToJoin: (reason?: string, mode?: JoinMode) => void;
  joinPrompt: JoinPrompt | null;
  closeJoin: () => void;
}

const PlayoffsAuthContext = createContext<PlayoffsAuthValue | null>(null);

export function PlayoffsAuthProvider({ children }: { children: ReactNode }) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);
  const [joinPrompt, setJoinPrompt] = useState<JoinPrompt | null>(null);
  const [guestWelcome, setGuestWelcome] = useState(() => typeof window !== 'undefined' && !guestSawWelcome());

  useEffect(() => {
    playoffsApi.me()
      .then(setPlayer)
      .catch(() => setPlayer(null))
      .finally(() => setLoading(false));
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setPlayer(await playoffsApi.login(email, password));
    setJoinPrompt(null);
  }, []);

  const signUp = useCallback(async (body: SignUpBody) => {
    let p = await playoffsApi.register(body);
    // Already read the welcome as a guest on this device: don't show it again.
    if (p.showWelcome && guestSawWelcome()) {
      p = { ...p, showWelcome: false };
      playoffsApi.welcomeSeen().catch(() => { /* shows once more; harmless */ });
    }
    setPlayer(p);
    setJoinPrompt(null);
  }, []);

  const signOut = useCallback(async () => {
    try { await playoffsApi.logout(); } catch { /* best effort */ }
    setPlayer(null);
  }, []);

  const dismissWelcome = useCallback(() => {
    if (!player) {
      setGuestWelcome(false);
      try { window.localStorage.setItem(GUEST_WELCOME_KEY, '1'); } catch { /* shows again next visit */ }
      return;
    }
    setPlayer(p => (p ? { ...p, showWelcome: false } : p));
    playoffsApi.welcomeSeen().catch(() => { /* shows again next visit; harmless */ });
  }, [player]);

  const askToJoin = useCallback((reason?: string, mode: JoinMode = 'signup') => setJoinPrompt({ mode, reason }), []);
  const closeJoin = useCallback(() => setJoinPrompt(null), []);

  return (
    <PlayoffsAuthContext.Provider value={{
      player, loading, signIn, signUp, signOut, dismissWelcome, guestWelcome, askToJoin, joinPrompt, closeJoin,
    }}>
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
