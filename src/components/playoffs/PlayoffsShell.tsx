'use client';

import { ReactNode } from 'react';
import { PlayoffsAuthProvider, usePlayoffsAuth } from './PlayoffsAuthContext';
import { LeagueProvider } from './LeagueContext';
import PlayoffsHeader from './PlayoffsHeader';
import PlayoffsAuthCard from './PlayoffsAuthCard';
import styles from './playoffs.module.css';

/**
 * Wraps every page under /playoffs. Pages only render for a signed-in player;
 * everyone else gets the sign-in / create-account card. New game pages added
 * under app/(playoffs)/playoffs/ are protected automatically.
 */
export default function PlayoffsShell({ children }: { children: ReactNode }) {
  return (
    <PlayoffsAuthProvider>
      <LeagueProvider>
        <div className={styles.shell}>
          <PlayoffsHeader />
          <main className={styles.main}>
            <AuthGate>{children}</AuthGate>
          </main>
        </div>
      </LeagueProvider>
    </PlayoffsAuthProvider>
  );
}

function AuthGate({ children }: { children: ReactNode }) {
  const { player, loading } = usePlayoffsAuth();
  if (loading) return <p className={styles.muted}>Loading...</p>;
  if (!player) return <PlayoffsAuthCard />;
  return <>{children}</>;
}
