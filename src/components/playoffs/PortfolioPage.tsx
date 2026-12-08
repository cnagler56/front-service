'use client';

import { useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { playoffsApi, PortfolioView, PositionView } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import { usePlayoffsAuth } from './PlayoffsAuthContext';
import AccountSummary from './AccountSummary';
import MyOrdersTable from './MyOrdersTable';
import { positionLabel, pts, shortTime, signedPts, teamStatus } from './format';
import Flash from './Flash';
import styles from './playoffs.module.css';

/**
 * The player's positions, open orders and payouts so far. The commissioner can
 * open any player's (from the leaderboard) with ?player=id: read-only.
 */
export default function PortfolioPage() {
  const { player } = usePlayoffsAuth();
  const asked = Number(useSearchParams().get('player'));
  const otherId = player?.admin && asked > 0 && asked !== player.id ? asked : null;
  const load = useCallback(
    (): Promise<PortfolioView & { name?: string }> => otherId === null
      ? playoffsApi.portfolio()
      : playoffsApi.playerPortfolio(otherId).then(v => ({ ...v.portfolio, name: v.displayName })),
    [otherId]);
  const { data, error, reload } = usePlayoffsData(load, 15_000);

  if (!data) return error ? <p className={styles.error}>{error}</p> : <p className={styles.muted}>Loading...</p>;
  const viewing = otherId !== null;
  const ahead = (p: PositionView, per: number | null) =>
    p.avgPrice === null || per === null ? null : (per - p.avgPrice) * p.quantity || 0;
  const total = (per: (p: PositionView) => number | null) =>
    data.positions.reduce((sum, p) => sum + (ahead(p, per(p)) ?? 0), 0);

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>{viewing ? `${data.name ?? 'Player'}: portfolio` : 'Portfolio'}</h1>
      {viewing && (
        <p className={styles.hintBox}>
          You&apos;re viewing this player&apos;s portfolio as commissioner. Only you can see it, and nothing here can be changed.{' '}
          <Link href="/teamexchange/leaderboard">Back to the leaderboard</Link>
        </p>
      )}
      {error && <p className={styles.error}>{error}</p>}
      <AccountSummary account={data.account} />

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Positions</h2>
        {data.positions.length === 0 ? (
          <p className={styles.muted}>{viewing ? 'No positions.' : <>You don&apos;t hold any teams yet. <Link href="/teamexchange">Go to the market</Link></>}</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.left}>Team</th>
                  <th className={styles.left}>Contract</th>
                  <th className={styles.left}>Held</th>
                  <th className={styles.left}>Status</th>
                  <th>Your price</th>
                  <th>Price now</th>
                  <th>EV each</th>
                  <th>Ahead at price</th>
                  <th>Ahead at EV</th>
                  <th>Value now</th>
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
                      <td>{pts(p.avgPrice)}</td>
                      <td><Flash value={p.mark}>{pts(p.mark)}</Flash></td>
                      <td>{p.fairValue === null ? '-' : pts(p.fairValue)}</td>
                      <AheadCell n={ahead(p, p.mark)} />
                      <AheadCell n={ahead(p, p.fairValue)} />
                      <td>{signedPts(p.value)}</td>
                      <td>{signedPts(Math.min(lo, hi))} to {signedPts(Math.max(lo, hi))}</td>
                    </tr>
                  );
                })}
                {data.positions.length > 1 && (
                  <tr className={styles.totalRow}>
                    <td className={styles.left} colSpan={7}>Total</td>
                    <AheadCell n={total(p => p.mark)} />
                    <AheadCell n={total(p => p.fairValue)} />
                    <td>{signedPts(data.positions.reduce((sum, p) => sum + p.value, 0))}</td>
                    <td />
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <p className={styles.hint}>
          Your price is the average you paid for what you hold (for a short, the average you sold at). Price now is the
          last trade; EV each is our power-rating model&apos;s value. The Ahead columns are how much better or worse off the
          position is than what you traded at, valued at the last trade or at EV. Range at payout is what the position will
          pay (or cost, for a short) between the team going out now and winning it all. Options are counted per contract.
        </p>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Open orders</h2>
        <MyOrdersTable orders={data.openOrders} showTeam readOnly={viewing} onChanged={() => void reload()} />
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Payouts</h2>
        {data.settlements.length === 0 ? <p className={styles.muted}>{viewing ? 'Nothing has paid out yet.' : 'None of your teams have paid out yet.'}</p> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.left}>Team</th>
                  <th className={styles.left}>Contract</th>
                  <th className={styles.left}>Held</th>
                  <th>Each paid</th>
                  <th>{viewing ? 'Paid' : 'Paid to you'}</th>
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

/** Points ahead (green) or behind (red) of the price traded at; a dash when unknown. */
function AheadCell({ n }: { n: number | null }) {
  if (n === null) return <td>-</td>;
  return <td className={n > 0 ? styles.pos : n < 0 ? styles.neg : undefined}>{signedPts(n)}</td>;
}
