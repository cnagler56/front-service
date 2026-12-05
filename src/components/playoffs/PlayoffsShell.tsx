'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PlayoffsAuthProvider, usePlayoffsAuth } from './PlayoffsAuthContext';
import { LeagueProvider } from './LeagueContext';
import PlayoffsHeader from './PlayoffsHeader';
import PlayoffsAuthCard from './PlayoffsAuthCard';
import { InvitePopup } from './GroupInvites';
import WelcomePopup from './WelcomePopup';
import styles from './playoffs.module.css';

/**
 * Wraps every page under /teamexchange. Pages only render for a signed-in player;
 * everyone else gets the sign-in / create-account card (except the OPEN_PAGES,
 * like the password reset page). New game pages added
 * under app/(playoffs)/teamexchange/ are protected automatically.
 */
/** Pages that use the full width of the window instead of the usual column. */
const WIDE_PAGES = ['/teamexchange', '/teamexchange/bracket'];

export default function PlayoffsShell({ children }: { children: ReactNode }) {
  const wide = WIDE_PAGES.includes(usePathname());
  return (
    <PlayoffsAuthProvider>
      <LeagueProvider>
        <div className={styles.shell}>
          <PlayoffsHeader />
          <main className={wide ? `${styles.main} ${styles.mainWide}` : styles.main}>
            <AuthGate>{children}</AuthGate>
          </main>
          <footer className={styles.footer}>
            {/* /home is under a different root layout, so Next does a full page load here. */}
            <Link href="/home" className={styles.footerLink}>Back to Just4Ag</Link>
          </footer>
        </div>
      </LeagueProvider>
    </PlayoffsAuthProvider>
  );
}

/** Pages anyone can open without signing in. */
const OPEN_PAGES = ['/teamexchange/reset-password'];

function AuthGate({ children }: { children: ReactNode }) {
  const { player, loading } = usePlayoffsAuth();
  const path = usePathname();
  if (OPEN_PAGES.includes(path)) return <>{children}</>;
  if (loading) return <p className={styles.muted}>Loading...</p>;
  if (!player) return <PlayoffsAuthCard />;
  // The welcome comes first; group invitations wait until it's closed.
  // Keyed by player so signing in as someone else checks their invitations.
  return <>{children}{player.showWelcome ? <WelcomePopup /> : <InvitePopup key={player.id} />}</>;
}
