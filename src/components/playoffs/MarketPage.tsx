'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { playoffsApi, TeamRow } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import AccountSummary from './AccountSummary';
import QuoteForm, { QuotePrefill } from './QuoteForm';
import { isClosed, oddsNote, positionLabel, pts, teamStatus } from './format';
import styles from './playoffs.module.css';

type Load = Omit<QuotePrefill, 'teamId'>;
type Pick = (team: TeamRow, load?: Load) => void;

/**
 * The market board: every team's best bid and best offer from all players, with
 * how many shares are at each, plus a form to post a bid, an offer, or both.
 * Clicking a price loads it into the form to trade against it.
 */
export default function MarketPage() {
  const { data, error, reload } = usePlayoffsData(playoffsApi.market, 15_000);
  const [prefill, setPrefill] = useState<(QuotePrefill & { n: number }) | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  if (!data) {
    return error
      ? <p className={styles.error}>{error}</p>
      : <p className={styles.muted}>Loading the market. The first visit loads all 32 teams from ESPN...</p>;
  }

  const open = data.teams.filter(t => !isClosed(t));
  const conferences = ['AFC', 'NFC'].map(c => ({ name: c, teams: data.teams.filter(t => t.conference === c) }));

  const pick: Pick = (team, load) => {
    setPrefill(p => ({ teamId: team.id, ...load, n: (p?.n ?? 0) + 1 }));
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHead}>
        <h1 className={styles.pageTitle}>Market</h1>
        {!data.rules.tradingOpen && <span className={styles.badgeWarn}>Trading is closed</span>}
      </div>
      {error && <p className={styles.error}>{error}</p>}
      <AccountSummary account={data.account} />

      <div ref={formRef} className={styles.scrollTarget}>
        {data.rules.tradingOpen && open.length > 0 ? (
          <QuoteForm
            key={prefill?.n ?? 0}
            teams={open}
            maxValue={data.rules.maxValue}
            available={data.account.available}
            prefill={prefill}
            onPlaced={() => void reload()}
          />
        ) : (
          <p className={styles.hintBox}>Trading is closed right now.</p>
        )}
      </div>

      <p className={styles.muted}>
        Best bid and offer from all players, with how many shares are at that price. A share pays what its team earns:
        {' '}{pts(data.rules.maxValue)} for a champion, 0 for a team that misses the playoffs. Click a bid or offer to
        load it into the form above, or a team for its full order book.
      </p>
      <p className={styles.hintTight}>
        Expected value is what a share is worth on average if the betting odds are right: each level&apos;s points times
        the team&apos;s chance of reaching it. {oddsNote(data.odds.source, data.odds.updatedAt)}.{' '}
        <Link href="/playoffs/rules#expected-value">How it&apos;s worked out</Link>
      </p>

      {data.teams.length === 0 && (
        <p className={styles.muted}>No teams yet. {data.rules.lastSyncMessage}</p>
      )}

      {conferences.map(conf => conf.teams.length > 0 && (
        <section key={conf.name} className={styles.card}>
          <h2 className={styles.cardTitle}>{conf.name}</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.left}>Team</th>
                  <th>Seed</th>
                  <th>Record</th>
                  <th className={styles.left}>Status</th>
                  <th>Earned</th>
                  <th className={styles.evCol}>Expected value</th>
                  <th className={styles.bidCol}>Bid shares</th>
                  <th className={styles.bidCol}>Bid</th>
                  <th className={styles.offerCol}>Offer</th>
                  <th className={styles.offerCol}>Offer shares</th>
                  <th>Last</th>
                  <th>You</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {conf.teams.map(t => <BoardRow key={t.id} team={t} onPick={data.rules.tradingOpen ? pick : undefined} />)}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}

function BoardRow({ team: t, onPick }: { team: TeamRow; onPick?: Pick }) {
  const closed = isClosed(t);

  // Clicking the best offer loads it as your bid (to buy those shares), and the
  // best bid as your offer (to sell into it), with the shares at that price.
  const priceCell = (price: number | null, load: Load, which: string) => {
    if (closed || price === null) return '-';
    if (!onPick) return pts(price);
    return (
      <button type="button" className={styles.boardBtn} onClick={() => onPick(t, load)}
        aria-label={`Trade against the ${t.shortName} ${which} at ${price}`}>
        {pts(price)}
      </button>
    );
  };

  return (
    <tr className={closed ? styles.rowClosed : undefined}>
      <td className={styles.left}>
        <Link href={`/playoffs/team?id=${t.id}`} className={styles.teamLink}>
          <span className={styles.abbr}>{t.abbreviation}</span> {t.shortName}
        </Link>
      </td>
      <td>{t.seed ?? '-'}</td>
      <td>{t.record}</td>
      <td className={styles.left}>{teamStatus(t)}</td>
      <td>{pts(t.earned)}</td>
      <td className={styles.evCol}>{pts(t.expectedValue)}</td>
      <td className={styles.bidCol}>{closed || t.bestBid === null ? '-' : pts(t.bestBidQuantity)}</td>
      <td className={styles.bidCol}>
        {priceCell(t.bestBid, { offerPrice: t.bestBid ?? undefined, offerQuantity: t.bestBidQuantity ?? undefined }, 'bid')}
      </td>
      <td className={styles.offerCol}>
        {priceCell(t.bestAsk, { bidPrice: t.bestAsk ?? undefined, bidQuantity: t.bestAskQuantity ?? undefined }, 'offer')}
      </td>
      <td className={styles.offerCol}>{closed || t.bestAsk === null ? '-' : pts(t.bestAskQuantity)}</td>
      <td>{pts(t.lastPrice)}</td>
      <td className={t.myPosition < 0 ? styles.neg : t.myPosition > 0 ? styles.pos : undefined}>
        {t.myPosition === 0 ? '-' : positionLabel(t.myPosition)}
      </td>
      <td>
        {!closed && onPick && (
          <button type="button" className={styles.btnSmall} onClick={() => onPick(t)}
            aria-label={`Post a bid or offer for the ${t.shortName}`}>
            Quote
          </button>
        )}
      </td>
    </tr>
  );
}
