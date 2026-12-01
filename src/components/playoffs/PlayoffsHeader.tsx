'use client';

import Link from 'next/link';
import { usePlayoffsAuth } from './PlayoffsAuthContext';
import styles from './playoffs.module.css';

/** Standalone header for the playoffs section, in place of the Just4Ag header and menu. */
export default function PlayoffsHeader() {
  const { player, signOut } = usePlayoffsAuth();

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/playoffs" className={styles.brand}>NFL Playoffs</Link>
        <div className={styles.headerRight}>
          {player && (
            <>
              <span className={styles.signedInAs}>{player.displayName}</span>
              <button type="button" className={styles.headerBtn} onClick={() => void signOut()}>
                Sign out
              </button>
            </>
          )}
          {/* /home is under a different root layout, so Next does a full page load here. */}
          <Link href="/home" className={styles.headerLink}>Back to Just4Ag</Link>
        </div>
      </div>
    </header>
  );
}
