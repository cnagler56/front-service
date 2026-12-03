'use client';

import Link from 'next/link';
import { playoffsApi } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import AccountSummary from './AccountSummary';
import MyOrdersTable from './MyOrdersTable';
import { positionLabel, pts, shortTime, signedPts, teamStatus } from './format';
import Flash from './Flash';
import styles from './playoffs.module.css';

/** The player's positions, open orders and payouts so far. */
export default function PortfolioPage() {
  const { data, error, reload } = usePlayoffsData(playoffsApi.portfolio, 15_000);

  if (!data) return error ? <p className={styles.error}>{error}</p> : <p className={styles.muted}>Loading...</p>;

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Portfolio</h1>
      {error && <p className={styles.error}>{error}</p>}
      <AccountSummary account={data.account} />

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Positions</h2>
        {data.positions.length === 0 ? (
          <p className={styles.muted}>You don&apos;t hold any teams yet. <Link href="/teamexchange">Go to the market</Link></p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.left}>Team</th>
                  <th className={styles.left}>Contract</th>
                  <th className={styles.left}>Held</th>
                  <th className={styles.left}>Status</th>
                  <th>Price now</th>
                  <th>Value now</th>
                  <th>Expected value</th>
                  <th>Range at payout</th>
                </tr>
              </thead>
              <tbody>
                {data.positions.map(p => {
                  const lo = p.quantity * p.low;
                  const hi = p.quantity * p.high;
                  return (
                    <tr key={`${p.team.id}-${p.instrument}`}>
                      <td className={styles.left}>
                        <Link href={`/teamexchange/team?id=${p.team.id}`} className={styles.teamLink}>
                          <span className={styles.abbr}>{p.team.abbreviation}</span> {p.team.shortName}
                          {p.team.league === 'CFB' && <span className={styles.leagueTag}>College</span>}
                        </Link>
                      </td>
                      <td className={styles.left}>{p.instrumentLabel}</td>
                      <td className={`${styles.left} ${p.quantity < 0 ? styles.neg : styles.pos}`}>{positionLabel(p.quantity)}</td>
                      <td className={styles.left}>{teamStatus(p.team)}</td>
                      <td><Flash value={p.mark}>{pts(p.mark)}</Flash></td>
                      <td>{signedPts(p.value)}</td>
                      <td>{p.fairValue === null ? '-' : signedPts(p.quantity * p.fairValue)}</td>
                      <td>{signedPts(Math.min(lo, hi))} to {signedPts(Math.max(lo, hi))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className={styles.hint}>
          Value now uses the last trade price. Expected value uses our power-rating model instead. Range at payout is what the
          position will pay (or cost, for a short) between the team going out now and winning it all. Options are counted
          per contract.
        </p>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Open orders</h2>
        <MyOrdersTable orders={data.openOrders} showTeam onChanged={() => void reload()} />
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Payouts</h2>
        {data.settlements.length === 0 ? <p className={styles.muted}>None of your teams have paid out yet.</p> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.left}>Team</th>
                  <th className={styles.left}>Contract</th>
                  <th className={styles.left}>Held</th>
                  <th>Each paid</th>
                  <th>Paid to you</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {data.settlements.map((s, i) => (
                  <tr key={i}>
                    <td className={styles.left}>{s.teamName}</td>
                    <td className={styles.left}>{s.instrumentLabel}</td>
                    <td className={styles.left}>{positionLabel(s.quantity)}</td>
                    <td>{pts(s.valuePerShare)}</td>
                    <td className={s.amount < 0 ? styles.neg : styles.pos}>{signedPts(s.amount)}</td>
                    <td>{shortTime(s.time)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
