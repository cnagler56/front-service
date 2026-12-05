'use client';

import { useState } from 'react';
import Link from 'next/link';
import { League, Rules, TeamRow } from './playoffsApi';
import { isClosed, LEVEL_COLORS, LEVEL_LABELS, pct, pts } from './format';
import styles from './playoffs.module.css';

/** Every way a team's season can end, worst to best. Index = payout levels reached. */
const FINISHES: Record<League, string[]> = {
  NFL: ['Misses the playoffs', 'Loses in the Wild Card round', 'Loses in the Divisional round',
    'Loses the Conference final', 'Loses the Super Bowl', 'Wins the Super Bowl'],
  CFB: ['Misses the playoff', 'Loses in the First Round', 'Loses in the Quarterfinal',
    'Loses in the Semifinal', 'Loses the Championship', 'Wins the Championship'],
};

/**
 * "How a share pays", beside the market board: each way a team can finish,
 * what one share pays for it, and the bar of levels that adds up to it. Pick a
 * team to see its chance of each finish, and enter a price to see the profit or
 * loss on one share bought at that price.
 */
export default function PayoutGuide({ rules, teams, league, onHide }: {
  rules: Rules;
  teams: TeamRow[];
  league: League;
  onHide: () => void;
}) {
  const [teamId, setTeamId] = useState<number | null>(null);
  const [price, setPrice] = useState('');

  const pay = [rules.payoutPlayoffs, rules.payoutWildCard, rules.payoutDivisional, rules.payoutConference, rules.payoutSuperBowl];
  const totals = FINISHES[league].map((_, k) => pay.slice(0, k).reduce((a, b) => a + b, 0));
  const open = teams.filter(t => !isClosed(t)).sort((a, b) => (b.expectedValue ?? 0) - (a.expectedValue ?? 0));
  const team = open.find(t => t.id === teamId) ?? null;
  const c = team ? [team.chancePlayoffs, team.chanceWildCard, team.chanceDivisional, team.chanceConference, team.chanceSuperBowl] : null;
  const hasChances = !!c && c.every(x => x !== null);
  // Chance of finishing exactly at k = chance of reaching level k minus chance of reaching the next one.
  const finishChance = (k: number) => {
    if (!c || !hasChances) return null;
    const reach = k === 0 ? 1 : (c[k - 1] ?? 0);
    const next = k === 5 ? 0 : (c[k] ?? 0);
    return Math.max(0, reach - next);
  };
  const cost = price.trim() === '' ? null : Number(price.replace(/,/g, ''));
  const validCost = cost !== null && Number.isFinite(cost) && cost >= 0 ? cost : null;

  function pickTeam(id: string) {
    const t = open.find(x => String(x.id) === id) ?? null;
    setTeamId(t ? t.id : null);
    // Start from what it costs to buy now: the best offer, or the expected value if nobody's selling.
    if (t) {
      const start = t.bestAsk ?? (t.expectedValue !== null ? Math.round(t.expectedValue) : null);
      setPrice(start === null ? '' : String(start));
    }
  }

  const rows = FINISHES[league].map((label, k) => ({ label, k })).reverse();

  return (
    <section className={styles.guideCard} aria-labelledby="payout-guide-title">
      <div className={styles.guideHead}>
        <h2 id="payout-guide-title" className={styles.boardTitle}>How a share pays</h2>
        <button type="button" className={styles.textLink} onClick={onHide}>Hide</button>
      </div>
      <p className={styles.guideIntro}>
        A share pays out once, when its team&apos;s season ends. The further the team goes, the more it pays: each
        round it reaches adds more points on top.
      </p>

      <div className={styles.guideLegend}>
        {LEVEL_LABELS[league].map((l, i) => (
          <span key={l} className={styles.levelLegendItem}>
            <span className={styles.levelSwatch} style={{ background: LEVEL_COLORS[i] }} />
            {l} +{pts(pay[i])}
          </span>
        ))}
      </div>

      <div className={styles.guideRows}>
        <div className={`${styles.guideRow} ${styles.guideRowHead}`}>
          <span>If the team...</span>
          <span />
          <span className={styles.guideNum}>Pays</span>
          {team && <span className={styles.guideNum}>Chance</span>}
          {validCost !== null && <span className={styles.guideNum}>You make</span>}
        </div>
        {rows.map(({ label, k }) => {
          const total = totals[k];
          const profit = validCost === null ? null : total - validCost;
          return (
            <div key={k} className={styles.guideRow}>
              <span className={styles.guideLabel}>{label}</span>
              <span className={styles.guideTrack} aria-hidden="true">
                {pay.slice(0, k).map((p, i) => (
                  <span key={i} className={styles.guidePart}
                    style={{ width: `${(p / rules.maxValue) * 100}%`, background: LEVEL_COLORS[i] }} />
                ))}
              </span>
              <span className={`${styles.guideNum} ${styles.guideTotal}`}>{pts(total)}</span>
              {team && <span className={styles.guideNum}>{hasChances ? pct(finishChance(k)) : '-'}</span>}
              {profit !== null && (
                <span className={`${styles.guideNum} ${profit > 0 ? styles.pos : profit < 0 ? styles.neg : ''}`}>
                  {profit > 0 ? `+${pts(profit)}` : pts(profit)}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className={styles.guideTry}>
        <label className={styles.field}>
          <span>Try a team</span>
          <select value={teamId ?? ''} onChange={e => pickTeam(e.target.value)}>
            <option value="">Any team</option>
            {open.map(t => (
              <option key={t.id} value={t.id}>
                {t.abbreviation} {t.shortName}{t.expectedValue !== null ? `, EV ${pts(t.expectedValue)}` : ''}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span>Price you pay per share</span>
          <input inputMode="numeric" value={price} placeholder="e.g. 2,000"
            onChange={e => setPrice(e.target.value)} />
        </label>
      </div>

      <p className={styles.guideNote}>
        {team && hasChances
          ? <>Expected value for the {team.shortName}: {pts(team.expectedValue)}, which is these payouts averaged by their chances. </>
          : <>Pick a team to see its chance of each finish. </>}
        {validCost !== null
          ? 'You make the payout minus your price. Selling short works the other way round: you get the price now and pay the payout at the end.'
          : 'Enter a price to see what you would make or lose on one share.'}
        {rules.byeCountsAsWin && ' Teams with a first-round bye get that round’s points without playing.'}
        {' '}<Link href="/teamexchange/rules">Full rules</Link>
      </p>
    </section>
  );
}
