'use client';

import Link from 'next/link';
import type { LeaderRow } from './playoffsApi';
import { pts } from './format';
import { usePlayoffsAuth } from './PlayoffsAuthContext';
import styles from './playoffs.module.css';

/** Players ranked by estimated value; your own row is highlighted. The commissioner can open anyone's portfolio. */
export default function LeaderTable({ rows }: { rows: LeaderRow[] }) {
  const admin = usePlayoffsAuth().player?.admin ?? false;
  return (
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
          {rows.map(r => (
            <tr key={r.playerId} className={r.you ? styles.rowYou : undefined}>
              <td>{r.rank}</td>
              <td className={styles.left}>
                {admin && !r.you
                  ? <Link href={`/teamexchange/portfolio?player=${r.playerId}`} className={styles.teamLink}>{r.displayName}</Link>
                  : r.displayName}
                {r.you ? ' (you)' : ''}
              </td>
              <td>{pts(r.estimatedValue)}</td>
              <td>{pts(r.points)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
