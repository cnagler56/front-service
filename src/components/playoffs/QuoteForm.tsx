'use client';

import { useState } from 'react';
import { OptionQuote, PlaceResult, playoffsApi, TeamRow } from './playoffsApi';
import { positionLabel, pts } from './format';
import { usePlayoffsAuth } from './PlayoffsAuthContext';
import styles from './playoffs.module.css';

/** Values to load into the form, e.g. after clicking a price on the board. */
export interface QuotePrefill {
  teamId: number;
  bidPrice?: number;
  bidQuantity?: number;
  offerPrice?: number;
  offerQuantity?: number;
}

/** What the form trades: a team's shares or one of its options, with what the form needs to know about it. */
export interface Contract {
  /** "S" for shares, or an option code such as "C4000". */
  code: string;
  /** "Shares", "4000 Call". */
  label: string;
  /** The highest price allowed: the most one unit could ever pay. */
  cap: number;
  /** The least and most one unit can still pay. */
  low: number;
  high: number;
  /** Units held: negative means short. */
  myPosition: number;
  bestBid: number | null;
  bestBidQuantity: number | null;
  bestAsk: number | null;
  bestAskQuantity: number | null;
  fairValue: number | null;
}

export function sharesContract(t: TeamRow, maxValue: number): Contract {
  return {
    code: 'S', label: 'Shares', cap: maxValue, low: t.earned, high: t.maxPossible, myPosition: t.myPosition,
    bestBid: t.bestBid, bestBidQuantity: t.bestBidQuantity, bestAsk: t.bestAsk, bestAskQuantity: t.bestAskQuantity,
    fairValue: t.expectedValue,
  };
}

export function optionContract(q: OptionQuote): Contract {
  return {
    code: q.instrument, label: q.label, cap: q.cap, low: q.low, high: q.high, myPosition: q.myPosition,
    bestBid: q.bestBid, bestBidQuantity: q.bestBidQuantity, bestAsk: q.bestAsk, bestAskQuantity: q.bestAskQuantity,
    fairValue: q.fairValue,
  };
}

interface Props {
  /** Teams the player can quote. With one team and fixedTeam, there's no team picker. */
  teams: TeamRow[];
  fixedTeam?: boolean;
  /** What to trade. Leave out for the chosen team's shares. */
  contract?: Contract;
  maxValue: number;
  available: number;
  prefill?: QuotePrefill | null;
  onPlaced: () => void;
}

/**
 * Post a bid (the price you'd buy at), an offer (the price you'd sell at), or
 * both at once to make a market, each with its own number of shares. Selling
 * more than you hold goes short. Both sides are placed together or not at all.
 */
export default function QuoteForm({ teams, fixedTeam = false, contract, maxValue, available, prefill, onPlaced }: Props) {
  const { player, askToJoin } = usePlayoffsAuth();
  const [teamId, setTeamId] = useState<number | ''>(prefill?.teamId ?? (fixedTeam ? teams[0]?.id ?? '' : ''));
  const [bidPrice, setBidPrice] = useState(prefill?.bidPrice ? String(prefill.bidPrice) : '');
  const [bidQty, setBidQty] = useState(prefill?.bidQuantity ? String(prefill.bidQuantity) : '');
  const [offerPrice, setOfferPrice] = useState(prefill?.offerPrice ? String(prefill.offerPrice) : '');
  const [offerQty, setOfferQty] = useState(prefill?.offerQuantity ? String(prefill.offerQuantity) : '');
  const [busy, setBusy] = useState(false);
  /** Problems with half-filled sides are only pointed out once the player presses Post. */
  const [tried, setTried] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');

  const team = teams.find(t => t.id === teamId);
  const c = contract ?? (team ? sharesContract(team, maxValue) : null);
  const cap = c?.cap ?? maxValue;
  const isShares = !c || c.code === 'S';
  const unit = isShares ? 'share' : 'contract';
  const units = `${unit}s`;
  const bid = side(bidPrice, bidQty, cap);
  const offer = side(offerPrice, offerQty, cap);
  const crossed = bid.ok && offer.ok && bid.price >= offer.price;
  const valid = !!team && (bid.ok || offer.ok) && !bid.partial && !offer.partial && !crossed;
  const entered = bid.ok || offer.ok || bid.partial || offer.partial;
  const label = bid.ok && offer.ok ? 'Post bid and offer' : bid.ok ? 'Post bid' : offer.ok ? 'Post offer' : 'Post';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (!team || !valid) return;
    // Guests can fill in the form to see how it works; posting it needs an account.
    if (!player) {
      askToJoin(`Create a free account to post your ${bid.ok && offer.ok ? 'bid and offer' : bid.ok ? 'bid' : 'offer'}. `
        + `You start with ${pts(available)} points, and no money is involved.`);
      return;
    }
    setTried(false);
    setError('');
    setResult('');
    setBusy(true);
    try {
      const r = await playoffsApi.placeQuote({
        teamId: team.id,
        instrument: c?.code ?? 'S',
        ...(bid.ok ? { bidPrice: bid.price, bidQuantity: bid.qty } : {}),
        ...(offer.ok ? { offerPrice: offer.price, offerQuantity: offer.qty } : {}),
      });
      setResult([describe(r.bid, 'bid', bid.price, unit), describe(r.offer, 'offer', offer.price, unit)].filter(Boolean).join(' '));
      setBidPrice(''); setBidQty(''); setOfferPrice(''); setOfferQty('');
      onPlaced();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That did not go through.');
    } finally {
      setBusy(false);
    }
  }

  const held = Math.max(c?.myPosition ?? 0, 0);
  const shortShares = offer.ok ? Math.max(0, offer.qty - held) : 0;
  const what = team ? (isShares ? `the ${team.shortName}` : `the ${team.shortName} ${c?.label}`) : '';

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Post a bid or offer{!isShares && c ? `: ${c.label}` : ''}</h2>
      <p className={styles.formIntro}>
        Fill in a bid, an offer, or both to make a market. Leave a side blank to skip it.
      </p>
      <form className={styles.form} onSubmit={submit}>
        {!fixedTeam && (
          <label className={styles.field}>
            <span>Team</span>
            <select value={teamId} onChange={e => setTeamId(e.target.value ? Number(e.target.value) : '')}>
              <option value="">Choose a team</option>
              {teams.map(t => (
                <option key={t.id} value={t.id}>{t.conference} {t.abbreviation} {t.shortName}</option>
              ))}
            </select>
          </label>
        )}
        {team && c && (
          <p className={styles.hintTight}>
            {isShares ? team.name : `${team.shortName} ${c.label}`}: best bid {level(c.bestBid, c.bestBidQuantity, unit)}, best offer{' '}
            {level(c.bestAsk, c.bestAskQuantity, unit)}. You hold: {positionLabel(c.myPosition)}.
            {!isShares && c.fairValue !== null && <> Fair value {pts(c.fairValue)}.</>}
          </p>
        )}

        <div className={styles.quoteSides}>
          <fieldset className={styles.quoteSide}>
            <legend>Bid (buy)</legend>
            <div className={styles.formRow2}>
              <label className={styles.field}>
                <span>Price</span>
                <input type="number" inputMode="numeric" min={1} max={cap} step={1}
                  value={bidPrice} onChange={e => setBidPrice(e.target.value)} />
              </label>
              <label className={styles.field}>
                <span>{isShares ? 'Shares' : 'Contracts'}</span>
                <input type="number" inputMode="numeric" min={1} step={1}
                  value={bidQty} onChange={e => setBidQty(e.target.value)} />
              </label>
            </div>
            {bid.ok && team && c && (
              <p className={styles.sideNote}>
                Costs {pts(bid.price * bid.qty)} points if it all trades. Pays back {pts(bid.qty * c.low)} to{' '}
                {pts(bid.qty * c.high)} depending on how far the {team.shortName} go.
              </p>
            )}
          </fieldset>

          <fieldset className={styles.quoteSide}>
            <legend>Offer (sell)</legend>
            <div className={styles.formRow2}>
              <label className={styles.field}>
                <span>Price</span>
                <input type="number" inputMode="numeric" min={1} max={cap} step={1}
                  value={offerPrice} onChange={e => setOfferPrice(e.target.value)} />
              </label>
              <label className={styles.field}>
                <span>{isShares ? 'Shares' : 'Contracts'}</span>
                <input type="number" inputMode="numeric" min={1} step={1}
                  value={offerQty} onChange={e => setOfferQty(e.target.value)} />
              </label>
            </div>
            {offer.ok && team && (
              <p className={styles.sideNote}>
                Brings in {pts(offer.price * offer.qty)} points if it all trades.
                {shortShares > 0
                  ? ` ${pts(shortShares)} of these ${units} would be a short sale: until ${what} pay out, ${pts(shortShares * cap)} points are held back to cover the most they could cost, so your available points drop by ${pts(shortShares * (cap - offer.price))}.`
                  : ` These are ${units} you already hold.`}
              </p>
            )}
          </fieldset>
        </div>

        {tried && !team && <p className={styles.errorInline}>Choose a team.</p>}
        {tried && bid.partial && <p className={styles.errorInline}>Enter a price from 1 to {pts(cap)} and a number of {units} for your bid, or clear it.</p>}
        {tried && offer.partial && <p className={styles.errorInline}>Enter a price from 1 to {pts(cap)} and a number of {units} for your offer, or clear it.</p>}
        {crossed && <p className={styles.errorInline}>Your bid has to be lower than your offer.</p>}
        <p className={styles.hintTight}>
          Available to trade: {pts(available)} points. Prices run from 1 to {pts(cap)}.
        </p>

        {error && <p className={styles.error} role="alert">{error}</p>}
        {result && <p className={styles.success} role="status">{result}</p>}

        <button className={styles.btnPrimary} type="submit" disabled={busy || !entered}>
          {busy ? 'Posting...' : label}
        </button>
      </form>
    </section>
  );
}

/** "2,600 for 3 shares", or "none". */
function level(price: number | null, qty: number | null, unit: string): string {
  if (price === null) return 'none';
  return `${pts(price)} for ${pts(qty ?? 0)} ${qty === 1 ? unit : `${unit}s`}`;
}

/** Parse one side of the form. ok: complete and valid. partial: something entered but not usable. */
function side(price: string, qty: string, maxValue: number) {
  const p = Number(price);
  const q = Number(qty);
  const anything = price.trim() !== '' || qty.trim() !== '';
  const ok = Number.isInteger(p) && Number.isInteger(q) && p >= 1 && p <= maxValue && q >= 1;
  return { ok, partial: anything && !ok, price: p, qty: q };
}

/** e.g. "Bought 4 at 3,000. Your bid for the other 6 shares at 3,100 is in the book." */
function describe(r: PlaceResult | null, which: 'bid' | 'offer', price: number, unit: string): string {
  if (!r) return '';
  const traded = r.fills.reduce((n, f) => n + f.quantity, 0);
  const parts: string[] = [];
  if (traded > 0) {
    const prices = [...new Set(r.fills.map(f => f.price))].map(pts).join(', ');
    parts.push(`${which === 'bid' ? 'Bought' : 'Sold'} ${pts(traded)} at ${prices}.`);
  }
  if (r.remaining > 0) {
    const shares = `${pts(r.remaining)} ${r.remaining === 1 ? unit : `${unit}s`}`;
    parts.push(`Your ${which} for ${traded > 0 ? `the other ${shares}` : shares} at ${pts(price)} is in the book.`);
  }
  return parts.join(' ');
}
