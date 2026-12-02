import type { LeaderRow } from './playoffsApi';
import { pts } from './format';
import styles from './playoffs.module.css';

/** Players ranked by estimated value; your own row is highlighted. */
export default function LeaderTable({ rows }: { rows: LeaderRow[] }) {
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
              <td className={styles.left}>{r.displayName}{r.you ? ' (you)' : ''}</td>
              <td>{pts(r.estimatedValue)}</td>
              <td>{pts(r.points)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
