'use client';

import { playoffsApi } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import { pts } from './format';
import styles from './playoffs.module.css';

/** Every player ranked by estimated value: points plus positions at current prices. */
export default function LeaderboardPage() {
  const { data, error } = usePlayoffsData(playoffsApi.leaderboard, 30_000);

  if (!data) return error ? <p className={styles.error}>{error}</p> : <p className={styles.muted}>Loading...</p>;

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Leaderboard</h1>
      <section className={styles.card}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Rank</th>
                <th className={styles.left}>Player</th>
                <th>Estimated value</th>
                <th>Points balance</th>
              </tr>
            </thead>
            <tbody>
              {data.map(r => (
                <tr key={r.displayName} className={r.you ? styles.rowYou : undefined}>
                  <td>{r.rank}</td>
                  <td className={styles.left}>{r.displayName}{r.you ? ' (you)' : ''}</td>
                  <td>{pts(r.estimatedValue)}</td>
                  <td>{pts(r.points)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.hint}>
          Estimated value counts each position at its last trade price. Final standings use the real payouts once every
          team has finished.
        </p>
      </section>
    </div>
  );
}
