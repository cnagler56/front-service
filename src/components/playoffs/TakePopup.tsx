'use client';

import { useEffect, useRef, useState } from 'react';
import { playoffsApi, Side, TeamRow } from './playoffsApi';
import { pts } from './format';
import { usePlayoffsAuth } from './PlayoffsAuthContext';
import styles from './playoffs.module.css';

export interface TakeTarget {
  team: TeamRow;
  /** BUY takes an offer; SELL hits a bid. */
  side: Side;
  price: number;
  /** Shares available at that price. */
  max: number;
}

interface Props {
  target: TakeTarget;
  maxValue: number;
  available: number;
  onClose: () => void;
  onDone: () => void;
}

/**
 * Popup for taking another player's bid or offer straight off the board: pick
 * how many shares (up to what's there) and execute. Whatever can't fill at that
 * price (e.g. someone got there first) is cancelled, never left in the book.
 */
export default function TakePopup({ target, maxValue, available, onClose, onDone }: Props) {
  const { player, askToJoin } = usePlayoffsAuth();
  const { team, side, price, max } = target;
  const [qty, setQty] = useState(String(max));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.select();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const n = Number(qty);
  const valid = Number.isInteger(n) && n >= 1 && n <= max;
  const buying = side === 'BUY';
  const held = Math.max(team.myPosition, 0);
  const shortShares = buying ? 0 : Math.max(0, n - held);

  async function execute(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    if (!player) {
      askToJoin(`Create a free account to ${side === 'BUY' ? 'buy' : 'sell'} shares. `
        + `You start with ${pts(available)} points, and no money is involved.`);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const r = await playoffsApi.takeNow(team.id, side, price, n);
      const done = r.fills.reduce((sum, f) => sum + f.quantity, 0);
      if (done === 0) {
        setError('Nothing traded: that price is gone. The board will refresh.');
        onDone();
        return;
      }
      setResult(`${buying ? 'Bought' : 'Sold'} ${pts(done)} ${team.abbreviation} at ${pts(price)}`
        + (done < n ? `. Only ${pts(done)} of ${pts(n)} were still there; the rest was cancelled.` : '.'));
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The trade did not go through.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="take-title"
        onClick={e => e.stopPropagation()}>
        <h2 id="take-title" className={styles.cardTitle}>
          {buying ? 'Buy' : 'Sell'} {team.name}
        </h2>
        <p className={styles.hintTight}>
          {buying ? 'Taking the offer' : 'Hitting the bid'} at {pts(price)}: {pts(max)} {max === 1 ? 'share' : 'shares'} there.
          {team.expectedValue !== null && <> Expected value {pts(team.expectedValue)}.</>}
        </p>

        {result ? (
          <>
            <p className={styles.success} role="status">{result}</p>
            <button type="button" className={styles.btnPrimary} onClick={onClose}>Done</button>
          </>
        ) : (
          <form className={styles.form} onSubmit={execute}>
            <label className={styles.field}>
              <span>Shares (up to {pts(max)})</span>
              <input ref={inputRef} type="number" inputMode="numeric" min={1} max={max} step={1}
                value={qty} onChange={e => setQty(e.target.value)} />
            </label>
            {valid && (
              <p className={styles.sideNote}>
                {buying
                  ? <>Costs {pts(n * price)} points. Available to trade: {pts(available)}.</>
                  : <>Brings in {pts(n * price)} points.
                    {shortShares > 0 && <> {pts(shortShares)} would be a short sale, which drops your available points by {pts(shortShares * (maxValue - price))}.</>}
                  </>}
              </p>
            )}
            {!valid && qty !== '' && <p className={styles.errorInline}>Enter 1 to {pts(max)} shares.</p>}
            {error && <p className={styles.error} role="alert">{error}</p>}
            <div className={styles.modalButtons}>
              <button type="submit" className={styles.btnPrimary} disabled={busy || !valid}>
                {busy ? 'Executing...' : `${buying ? 'Buy' : 'Sell'} ${valid ? pts(n) : ''} at ${pts(price)}`}
              </button>
              <button type="button" className={styles.btnSmall} onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
