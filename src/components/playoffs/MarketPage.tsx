'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Account, playoffsApi, TeamRow } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import QuoteForm, { QuotePrefill } from './QuoteForm';
import TakePopup, { TakeTarget } from './TakePopup';
import { useLeague } from './LeagueContext';
import { isClosed, LEAGUE_NAMES, oddsNote, pts } from './format';
import Flash from './Flash';
import PayoutGuide from './PayoutGuide';
import styles from './playoffs.module.css';

type Load = Omit<QuotePrefill, 'teamId'>;
type Pick = (team: TeamRow, load?: Load) => void;
type Take = (target: TakeTarget) => void;

/**
 * The market board: AFC and NFC side by side, each team's expected value and
 * best bid and offer from all players (with the shares at each price). Clicking
 * someone else's price opens a popup to take it right there; clicking a price
 * that includes your own order loads it into the quote form below, and clicking
 * an empty side picks the team. Clicking a team opens its full order book.
 */
/** Remembers that the player closed the "options are here" notice. */
const OPTIONS_NOTE_KEY = 'teamexchange-options-note-seen';
/** Remembers that the player hid the "How a share pays" panel. */
const GUIDE_HIDDEN_KEY = 'teamexchange-payout-guide-hidden';

export default function MarketPage() {
  const { data, error, reload } = usePlayoffsData(playoffsApi.market, 15_000);
  const [prefill, setPrefill] = useState<(QuotePrefill & { n: number }) | null>(null);
  const [take, setTake] = useState<TakeTarget | null>(null);
  // The options notice stays until the player closes it; only shown once the market has loaded, so no hydration mismatch.
  const [showOptionsNote, setShowOptionsNote] = useState(() => {
    try { return typeof window === 'undefined' || window.localStorage.getItem(OPTIONS_NOTE_KEY) !== '1'; } catch { return true; }
  });
  function hideOptionsNote() {
    setShowOptionsNote(false);
    try { window.localStorage.setItem(OPTIONS_NOTE_KEY, '1'); } catch { /* not remembered, that's fine */ }
  }
  const [showGuide, setShowGuide] = useState(() => {
    try { return typeof window === 'undefined' || window.localStorage.getItem(GUIDE_HIDDEN_KEY) !== '1'; } catch { return true; }
  });
  function toggleGuide(show: boolean) {
    setShowGuide(show);
    try {
      if (show) window.localStorage.removeItem(GUIDE_HIDDEN_KEY);
      else window.localStorage.setItem(GUIDE_HIDDEN_KEY, '1');
    } catch { /* not remembered, that's fine */ }
  }
  const formRef = useRef<HTMLDivElement>(null);
  const { league } = useLeague();

  if (!data) {
    return error
      ? <p className={styles.error}>{error}</p>
      : <p className={styles.muted}>Loading the market. The first visit loads all 32 teams...</p>;
  }

  // The switch in the header picks which playoffs to show; points are shared across both.
  const teams = data.teams.filter(t => t.league === league);
  const open = teams.filter(t => !isClosed(t));
  const boards = league === 'NFL'
    ? ['AFC', 'NFC'].map(c => ({ name: c, teams: teams.filter(t => t.conference === c) }))
    : [{ name: LEAGUE_NAMES.CFB, teams: [...teams].sort((a, b) => (a.seed ?? 99) - (b.seed ?? 99)) }];
  const trading = data.rules.tradingOpen;
  const pick: Pick | undefined = trading ? (team, load) => {
    setPrefill(p => ({ teamId: team.id, ...load, n: (p?.n ?? 0) + 1 }));
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } : undefined;
  const onTake: Take | undefined = trading ? setTake : undefined;

  return (
    <div className={styles.page}>
      <div className={styles.marketHead}>
        <h1 className={styles.pageTitle}>{league === 'NFL' ? 'NFL Market' : 'College Market'}</h1>
        {!trading && <span className={styles.badgeWarn}>Trading is closed</span>}
        <AccountStrip account={data.account} />
      </div>
      {error && <p className={styles.error}>{error}</p>}
      {showOptionsNote && open.length > 0 && (
        <div className={styles.noticeBox}>
          <p>
            <strong>New: options.</strong> Every team now has calls and puts at strikes from 1,000 to 9,000. A call pays
            what a share pays above its strike; a put pays what a share pays below it. To trade them, click a team&apos;s
            abbreviation below (like BUF) to open its page, then pick a contract in the Trade menu above the form, or click a price in the
            Options table further down.{' '}
            <Link href="/teamexchange/rules#options">How options work</Link>
          </p>
          <button type="button" className={styles.btnSmall} onClick={hideOptionsNote}>Got it</button>
        </div>
      )}
      {teams.length === 0 && (league === 'NFL'
        ? <p className={styles.muted}>No teams yet. {data.rules.lastSyncMessage}</p>
        : <p className={styles.hintBox}>
            The College Football Playoff field isn&apos;t set yet. The 12 teams are announced on Selection Sunday;
            they&apos;ll appear here with their seeds soon after the bracket is published (the commissioner can also add
            them by hand). Your points work in both markets.
          </p>)}

      {teams.length > 0 && (
        <div className={showGuide ? styles.marketLayout : undefined}>
          <div className={league === 'NFL' ? styles.boardGrid : styles.boardSingle}>
            {boards.map(b => (
              <ConferenceBoard key={b.name} name={b.name} teams={b.teams} onPick={pick} onTake={onTake} />
            ))}
          </div>
          {showGuide && (
            <PayoutGuide rules={data.rules} teams={teams} league={league} onHide={() => toggleGuide(false)} />
          )}
        </div>
      )}

      <p className={styles.hintTight}>
        Bid and offer are the best prices from all players, with the shares at that price (x). Click one to trade
        against it right away, or click a dash to quote that team. Click a team&apos;s abbreviation for its order book and
        its options. EV is a share&apos;s expected value.{' '}
        {oddsNote(data.odds.source, data.odds.updatedAt)}.{' '}
        <Link href="/teamexchange/rules#expected-value">How it&apos;s worked out</Link>
        {!showGuide && teams.length > 0 && (
          <>{' '}<button type="button" className={styles.textLink} onClick={() => toggleGuide(true)}>Show how a share pays</button></>
        )}
      </p>

      {take && (
        <TakePopup
          key={`${take.team.id}-${take.side}-${take.price}`}
          target={take}
          maxValue={data.rules.maxValue}
          available={data.account.available}
          onClose={() => setTake(null)}
          onDone={() => void reload()}
        />
      )}

      <div ref={formRef} className={styles.scrollTarget}>
        {trading && open.length > 0 && (
          <QuoteForm
            key={prefill?.n ?? 0}
            teams={open}
            maxValue={data.rules.maxValue}
            available={data.account.available}
            prefill={prefill}
            onPlaced={() => void reload()}
          />
        )}
      </div>
    </div>
  );
}

/** Points at a glance, on one line. */
function AccountStrip({ account }: { account: Account }) {
  return (
    <dl className={styles.accountStrip}>
      <div><dt>Available</dt><dd>{pts(account.available)}</dd></div>
      <div><dt>Balance</dt><dd>{pts(account.points)}</dd></div>
      <div><dt>Held</dt><dd>{pts(account.reservedForShorts + account.heldForOrders)}</dd></div>
      <div><dt>Est. value</dt><dd>{pts(account.estimatedValue)}</dd></div>
    </dl>
  );
}

function ConferenceBoard({ name, teams, onPick, onTake }: { name: string; teams: TeamRow[]; onPick?: Pick; onTake?: Take }) {
  return (
    <section className={styles.boardCard}>
      <h2 className={styles.boardTitle}>{name}</h2>
      <div className={styles.tableWrap}>
        <table className={`${styles.table} ${styles.board}`}>
          <thead>
            <tr>
              <th>Seed</th>
              <th className={styles.left}>Team</th>
              <th>Rec</th>
              <th className={styles.evCol}>EV</th>
              <th className={styles.bidCol}>Bid</th>
              <th className={styles.offerCol}>Offer</th>
              <th>Last</th>
              <th>You</th>
            </tr>
          </thead>
          <tbody>
            {teams.map(t => <BoardRow key={t.id} team={t} onPick={onPick} onTake={onTake} />)}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function BoardRow({ team: t, onPick, onTake }: { team: TeamRow; onPick?: Pick; onTake?: Take }) {
  const closed = isClosed(t);

  // Someone else's price opens the take popup (buy from an offer, sell into a bid).
  // A price that includes your own order loads the quote form instead, since
  // trading against it would hit your own order. An empty side just picks the team.
  const side = (price: number | null, qty: number | null, mine: number, take: TakeTarget['side'], load: Load, which: string) => {
    if (price === null) {
      return onPick
        ? <button type="button" className={styles.boardDash} onClick={() => onPick(t)} aria-label={`Quote the ${t.shortName}`}>-</button>
        : '-';
    }
    const label = <>{pts(price)}<span className={styles.qty}> x{pts(qty)}</span></>;
    if (!onPick) return label;
    const theirs = mine === 0 && onTake && qty;
    return (
      <button type="button" className={mine > 0 ? `${styles.boardBtn} ${styles.boardMine}` : styles.boardBtn}
        onClick={() => theirs ? onTake({ team: t, side: take, price, max: qty }) : onPick(t, load)}
        title={mine > 0 ? `Includes your ${which} for ${mine}` : undefined}
        aria-label={`Trade against the ${t.shortName} ${which}: ${qty} at ${price}`}>{label}</button>
    );
  };

  return (
    <tr className={closed ? styles.rowClosed : undefined}>
      <td>{t.seed ?? '-'}</td>
      <td className={styles.left}>
        <Link href={`/teamexchange/team?id=${t.id}`} className={styles.teamLink} title={t.name}>{t.abbreviation}</Link>
        {t.madePlayoffs && !closed && <span className={styles.tagIn}>In</span>}
      </td>
      <td>{t.record}</td>
      <td className={styles.evCol}>{pts(t.expectedValue)}</td>
      {closed ? (
        <td colSpan={2} className={styles.paidCell}>
          {t.wonSuperBowl ? 'Champion' : t.madePlayoffs ? 'Out' : 'Missed'}, paid {pts(t.settledValue)}
        </td>
      ) : (
        <>
          <td className={styles.bidCol}>
            <Flash value={t.bestBid} size={t.bestBidQuantity}>
              {side(t.bestBid, t.bestBidQuantity, t.myBestBidQuantity, 'SELL', { offerPrice: t.bestBid ?? undefined, offerQuantity: t.bestBidQuantity ?? undefined }, 'bid')}
            </Flash>
          </td>
          <td className={styles.offerCol}>
            <Flash value={t.bestAsk} size={t.bestAskQuantity}>
              {side(t.bestAsk, t.bestAskQuantity, t.myBestAskQuantity, 'BUY', { bidPrice: t.bestAsk ?? undefined, bidQuantity: t.bestAskQuantity ?? undefined }, 'offer')}
            </Flash>
          </td>
        </>
      )}
      <td><Flash value={t.lastPrice}>{pts(t.lastPrice)}</Flash></td>
      <td className={t.myPosition < 0 ? styles.neg : t.myPosition > 0 ? styles.pos : undefined}>
        {t.myPosition === 0 ? '-' : t.myPosition > 0 ? `+${pts(t.myPosition)}` : pts(t.myPosition)}
      </td>
    </tr>
  );
}
