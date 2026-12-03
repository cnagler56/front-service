import type { OptionQuote, OptionRow, Side } from './playoffsApi';
import { pts } from './format';
import Flash from './Flash';
import styles from './playoffs.module.css';

interface Props {
  rows: OptionRow[];
  /** The contract being traded on this page, highlighted in the chain. */
  selected: string;
  /** Clicking a price: the contract, what you'd do (BUY takes an offer, SELL hits a bid), the price and the contracts there. */
  onPick: (instrument: string, side: Side, price: number, quantity: number) => void;
}

/**
 * A team's calls and puts, one row per strike: best bid, best offer, last
 * trade, our fair value and what you hold.
 */
export default function OptionsChain({ rows, selected, onPick }: Props) {
  if (rows.length === 0) return <p className={styles.muted}>No options on this team.</p>;
  return (
    <div className={styles.tableWrap}>
      <table className={`${styles.table} ${styles.chain}`}>
        <thead>
          <tr>
            <th colSpan={5} className={styles.chainHead}>Calls</th>
            <th className={styles.chainStrike}>Strike</th>
            <th colSpan={5} className={styles.chainHead}>Puts</th>
          </tr>
          <tr>
            <th>Bid</th><th>Offer</th><th>Last</th><th>Fair</th><th>Held</th>
            <th className={styles.chainStrike} />
            <th>Bid</th><th>Offer</th><th>Last</th><th>Fair</th><th>Held</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.strike}>
              <Cells q={r.call} selected={selected === r.call.instrument} onPick={onPick} />
              <td className={styles.chainStrike}>{pts(r.strike)}</td>
              <Cells q={r.put} selected={selected === r.put.instrument} onPick={onPick} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Cells({ q, selected, onPick }: { q: OptionQuote; selected: boolean; onPick: Props['onPick'] }) {
  const cls = selected ? styles.chainSel : undefined;
  return (
    <>
      <td className={cls}>
        <Flash value={q.bestBid} size={q.bestBidQuantity}>
          {q.bestBid === null ? '-' : (
            <button type="button" className={styles.priceBtn} title={`Sell the ${q.label} to this bid`}
              onClick={() => onPick(q.instrument, 'SELL', q.bestBid!, q.bestBidQuantity ?? 1)}>{pts(q.bestBid)}</button>
          )}
        </Flash>
      </td>
      <td className={cls}>
        <Flash value={q.bestAsk} size={q.bestAskQuantity}>
          {q.bestAsk === null ? '-' : (
            <button type="button" className={styles.priceBtn} title={`Buy the ${q.label} from this offer`}
              onClick={() => onPick(q.instrument, 'BUY', q.bestAsk!, q.bestAskQuantity ?? 1)}>{pts(q.bestAsk)}</button>
          )}
        </Flash>
      </td>
      <td className={cls}><Flash value={q.lastPrice}>{pts(q.lastPrice)}</Flash></td>
      <td className={cls}>{pts(q.fairValue)}</td>
      <td className={`${cls ?? ''} ${q.myPosition < 0 ? styles.neg : q.myPosition > 0 ? styles.pos : ''}`}>
        {q.myPosition === 0 ? '' : q.myPosition > 0 ? pts(q.myPosition) : `-${pts(-q.myPosition)}`}
      </td>
    </>
  );
}
