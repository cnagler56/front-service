'use client';

import { usePlayer } from './PlayoffsAuthContext';
import styles from './playoffs.module.css';

/** Signed-in landing page for the playoffs section. The trading game will be built out from here. */
export default function PlayoffsHomePage() {
  const player = usePlayer();

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Welcome, {player.displayName}</h1>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>NFL Playoffs trading game</h2>
        <p className={styles.muted}>
          The game isn&apos;t open yet. Your account is set up, so you&apos;ll be ready when it is.
        </p>
      </section>
    </div>
  );
}
