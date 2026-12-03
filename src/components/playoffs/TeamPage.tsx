'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { playoffsApi, TeamView } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import QuoteForm, { optionContract, QuotePrefill, sharesContract } from './QuoteForm';
import OrderBook from './OrderBook';
import OptionsChain from './OptionsChain';
import MyOrdersTable from './MyOrdersTable';
import { isClosed, LEAGUE_NAMES, LEVEL_LABELS, oddsNote, pct, positionLabel, pts, shortTime, teamStatus } from './format';
import Flash from './Flash';
import styles from './playoffs.module.css';

/** One team: how far it has got, its order book and options, your orders, and recent trades. */
export default function TeamPage() {
  const id = Number(useSearchParams().get('id'));
  /** What the form, book and trades are for: "S" (shares) or an option code such as "C4000". */
  const [inst, setInst] = useState('S');
  const load = useCallback(() => playoffsApi.team(id, inst), [id, inst]);
  const { data, error, reload } = usePlayoffsData<TeamView>(load, 10_000);
  const [prefill, setPrefill] = useState<(QuotePrefill & { n: number }) | null>(null);
  const firstLoad = useRef(true);

  // Switching contracts loads that contract's book straight away.
  useEffect(() => {
    if (firstLoad.current) { firstLoad.current = false; return; }
    void reload();
  }, [inst, reload]);

  function pick(instrument: string, side: 'BUY' | 'SELL', price: number, qty: number) {
    setInst(instrument);
    setPrefill(p => ({
      teamId: id,
      ...(side === 'BUY' ? { bidPrice: price, bidQuantity: qty } : { offerPrice: price, offerQuantity: qty }),
      n: (p?.n ?? 0) + 1,
    }));
  }

  if (!id) return <p className={styles.error}>No team picked. <Link href="/teamexchange">Back to the market</Link></p>;
  if (!data) return error ? <p className={styles.error}>{error}</p> : <p className={styles.muted}>Loading...</p>;

  const { team, rules, account } = data;
  const closed = isClosed(team);
  const quote = inst === 'S' ? null
    : data.options.flatMap(r => [r.call, r.put]).find(q => q.instrument === inst) ?? null;
  const contract = quote ? optionContract(quote) : sharesContract(team, rules.maxValue);
  /** The book and trades on screen are for the contract picked (a reload may still be on its way). */
  const bookReady = data.instrument === contract.code;

  return (
    <div className={styles.page}>
      <p className={styles.breadcrumb}><Link href="/teamexchange">Market</Link> / {LEAGUE_NAMES[team.league]} / {team.abbreviation}</p>
      {error && <p className={styles.error}>{error}</p>}

      <section className={styles.card}>
        <div className={styles.pageHead}>
          <h1 className={styles.pageTitle}>{team.name}</h1>
          <span className={styles.badge}>{team.conference}{team.seed ? ` seed ${team.seed}` : ''}</span>
          <span className={styles.badge}>{team.record}</span>
        </div>
        <p className={styles.teamStatusLine}>{teamStatus(team)}</p>
        <Progress team={team} rules={rules} />
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Earned per share</span>
            <span className={styles.statValue}>{pts(team.earned)}</span>
          </div>
          <div className={`${styles.stat} ${styles.statEv}`}>
            <span className={styles.statLabel}>Expected value</span>
            <span className={styles.statValue}>{pts(team.expectedValue)}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Most it can pay</span>
            <span className={styles.statValue}>{pts(team.maxPossible)}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Last trade</span>
            <span className={styles.statValue}><Flash value={team.lastPrice}>{pts(team.lastPrice)}</Flash></span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Your shares</span>
            <span className={styles.statValue}>{positionLabel(team.myPosition)}</span>
          </div>
        </div>
        {!closed && (
          <p className={styles.hint}>
            Expected value: each level&apos;s points times the chance shown, added up. {oddsNote(data.odds.source, data.odds.updatedAt)}.{' '}
            <Link href="/teamexchange/rules#expected-value">How it&apos;s worked out</Link>
          </p>
        )}
      </section>

      {closed ? (
        <p className={styles.hintBox}>
          Trading in the {team.shortName} has ended. Every share paid {pts(team.settledValue)} points: owners were
          paid and short sellers paid that amount per share. Options paid what that value made them worth.
        </p>
      ) : (
        <>
          <div className={styles.contractPicker}>
            <label className={styles.field}>
              <span>Trade</span>
              <select value={inst} onChange={e => { setInst(e.target.value); setPrefill(null); }}>
                <option value="S">Shares</option>
                {data.options.map(r => (
                  <optgroup key={r.strike} label={`Strike ${pts(r.strike)}`}>
                    <option value={r.call.instrument}>{r.call.label}</option>
                    <option value={r.put.instrument}>{r.put.label}</option>
                  </optgroup>
                ))}
              </select>
            </label>
            {quote && (
              <p className={styles.hintTight}>
                {quote.type === 'CALL'
                  ? <>The {quote.label} pays whatever a share pays above {pts(quote.strike)}, so {pts(quote.low)} to {pts(quote.high)} per contract from here.</>
                  : <>The {quote.label} pays whatever a share pays below {pts(quote.strike)}, so {pts(quote.low)} to {pts(quote.high)} per contract from here.</>}
                {quote.fairValue !== null && <> Fair value by our model: {pts(quote.fairValue)}.</>}
                {' '}<button type="button" className={styles.btnSmall} onClick={() => { setInst('S'); setPrefill(null); }}>Back to shares</button>
              </p>
            )}
          </div>
          <div className={styles.twoCol}>
            <QuoteForm
              key={`${inst}-${prefill?.n ?? 0}`}
              teams={[team]}
              fixedTeam
              contract={contract}
              maxValue={rules.maxValue}
              available={account.available}
              prefill={prefill}
              onPlaced={() => void reload()}
            />
            {/* Clicking an offer loads it as your bid (buy from them); clicking a bid loads it as your offer. */}
            {bookReady ? (
              <OrderBook label={quote ? quote.label : undefined} bids={data.bids} asks={data.asks}
                onPick={(side, price, qty) => pick(contract.code, side, price, qty)} />
            ) : (
              <section className={styles.card}><p className={styles.muted}>Loading the order book...</p></section>
            )}
          </div>

          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Options</h2>
            <p className={styles.hint}>
              A call pays what a share pays above its strike; a put pays what a share pays below it. Both pay out when
              the {team.shortName} do. Click a price to load it into the form, or pick any contract above.{' '}
              <Link href="/teamexchange/rules#options">How options work</Link>
            </p>
            <OptionsChain rows={data.options} selected={inst} onPick={pick} />
          </section>
        </>
      )}

      {!closed && (
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Your open orders</h2>
          <MyOrdersTable orders={data.myOrders} onChanged={() => void reload()} />
        </section>
      )}

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Recent trades{bookReady && quote ? `: ${quote.label}` : ''}</h2>
        {!bookReady ? <p className={styles.muted}>Loading...</p> : data.recentTrades.length === 0 ? <p className={styles.muted}>No trades yet.</p> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Price</th><th>{quote ? 'Contracts' : 'Shares'}</th><th>Time</th></tr></thead>
              <tbody>
                {data.recentTrades.map((t, i) => (
                  <tr key={i}><td>{pts(t.price)}</td><td>{pts(t.quantity)}</td><td>{shortTime(t.time)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

/** The five levels a team can earn, marked as reached or not, with the model's chance of each. */
function Progress({ team, rules }: { team: TeamView['team']; rules: TeamView['rules'] }) {
  const steps = [
    { label: LEVEL_LABELS[team.league][0], done: team.madePlayoffs, pts: rules.payoutPlayoffs, chance: team.chancePlayoffs },
    { label: LEVEL_LABELS[team.league][1], done: team.wonWildCard, pts: rules.payoutWildCard, chance: team.chanceWildCard },
    { label: LEVEL_LABELS[team.league][2], done: team.wonDivisional, pts: rules.payoutDivisional, chance: team.chanceDivisional },
    { label: LEVEL_LABELS[team.league][3], done: team.wonConference, pts: rules.payoutConference, chance: team.chanceConference },
    { label: LEVEL_LABELS[team.league][4], done: team.wonSuperBowl, pts: rules.payoutSuperBowl, chance: team.chanceSuperBowl },
  ];
  const closed = isClosed(team);
  return (
    <ol className={styles.progress}>
      {steps.map(s => (
        <li key={s.label} className={s.done ? styles.stepDone : styles.step}>
          <span>{s.label}</span>
          <span className={styles.stepPts}>{s.done ? `+${pts(s.pts)} earned` : `${pts(s.pts)} points`}</span>
          {!s.done && !closed && s.chance !== null && (
            <span className={styles.stepPts}>Chance {pct(s.chance)}</span>
          )}
        </li>
      ))}
    </ol>
  );
}
