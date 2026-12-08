'use client';

import { Fragment, ReactNode } from 'react';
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
 * Wraps every page under /teamexchange. Guests (not signed in) can look around
 * the GUEST_PAGES; anything there that needs an account opens the sign-up
 * popup. Every other page needs a signed-in player and shows the sign-in /
 * create-account card instead (except the OPEN_PAGES, like the password reset
 * page). New game pages added under app/(playoffs)/teamexchange/ are
 * protected automatically.
 */
/** Pages that use the full width of the window instead of the usual column. */
const WIDE_PAGES = ['/teamexchange', '/teamexchange/bracket', '/teamexchange/portfolio'];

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
/** Pages guests can look around before making an account. Trading on them asks for one. */
const GUEST_PAGES = ['/teamexchange', '/teamexchange/bracket', '/teamexchange/team', '/teamexchange/rules', '/teamexchange/scores'];

function AuthGate({ children }: { children: ReactNode }) {
  const { player, loading, guestWelcome, joinPrompt, closeJoin, askToJoin } = usePlayoffsAuth();
  const path = usePathname();
  if (OPEN_PAGES.includes(path)) return <>{children}</>;
  if (loading) return <p className={styles.muted}>Loading...</p>;
  if (!player) {
    if (!GUEST_PAGES.includes(path)) {
      return <PlayoffsAuthCard initialMode="signup" reason="This page needs an account. Create a free one, or sign in." />;
    }
    return (
      <>
        <div className={styles.guestBar}>
          <p>
            You&apos;re looking around as a guest. To trade, create a free account: it takes a minute, and everyone
            starts with the same points. No money is involved.
          </p>
          <div className={styles.modalButtons}>
            <button type="button" className={styles.btnPrimary} onClick={() => askToJoin()}>Create account</button>
            <button type="button" className={styles.btnSmall} onClick={() => askToJoin(undefined, 'signin')}>Sign in</button>
          </div>
        </div>
        <Fragment key="guest">{children}</Fragment>
        {guestWelcome && !joinPrompt && <WelcomePopup />}
        {joinPrompt && (
          <PlayoffsAuthCard key={`${joinPrompt.mode}-${joinPrompt.reason ?? ''}`}
            initialMode={joinPrompt.mode} reason={joinPrompt.reason} onClose={closeJoin} />
        )}
      </>
    );
  }
  // The welcome comes first; group invitations wait until it's closed.
  // Keyed by player so pages reload as that player (e.g. right after a guest signs up),
  // and signing in as someone else checks their invitations.
  return (
    <>
      <Fragment key={player.id}>{children}</Fragment>
      {player.showWelcome ? <WelcomePopup /> : <InvitePopup key={`invites-${player.id}`} />}
    </>
  );
}
