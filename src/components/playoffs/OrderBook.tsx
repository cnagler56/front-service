import type { BookLevel, Side } from './playoffsApi';
import { pts } from './format';
import Flash from './Flash';
import styles from './playoffs.module.css';

interface Props {
  /** What the book is for, e.g. "4000 Call". Leave out for shares. */
  label?: string;
  bids: BookLevel[];
  asks: BookLevel[];
  /** Clicking a price fills the form to trade against it: the side to take, the price, and the shares there. */
  onPick?: (side: Side, price: number, quantity: number) => void;
}

/** Open bids and offers, added up by price, best first. */
export default function OrderBook({ label, bids, asks, onPick }: Props) {
  const unitTitle = label ? 'Contracts' : 'Shares';
  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Order book{label ? `: ${label}` : ''}</h2>
      <p className={styles.hint}>Click a price to load it, with its shares, into the form to trade against it.</p>
      <div className={styles.bookGrid}>
        <BookSide title="Bids (buyers)" unitTitle={unitTitle} levels={bids} empty="No bids yet."
          onPick={onPick ? (price, qty) => onPick('SELL', price, qty) : undefined} />
        <BookSide title="Offers (sellers)" unitTitle={unitTitle} levels={asks} empty="No offers yet."
          onPick={onPick ? (price, qty) => onPick('BUY', price, qty) : undefined} />
      </div>
    </section>
  );
}

function BookSide({ title, unitTitle, levels, empty, onPick }: {
  title: string;
  unitTitle: string;
  levels: BookLevel[];
  empty: string;
  onPick?: (price: number, quantity: number) => void;
}) {
  return (
    <div>
      <h3 className={styles.subTitle}>{title}</h3>
      {levels.length === 0 ? <p className={styles.muted}>{empty}</p> : (
        <table className={styles.table}>
          <thead>
            <tr><th>Price</th><th>{unitTitle}</th><th>Orders</th></tr>
          </thead>
          <tbody>
            {levels.map(l => (
              <tr key={l.price}>
                <td>
                  {onPick
                    ? <button type="button" className={styles.priceBtn} onClick={() => onPick(l.price, l.quantity)}>{pts(l.price)}</button>
                    : pts(l.price)}
                </td>
                <td><Flash value={l.quantity}>{pts(l.quantity)}</Flash></td>
                <td>{l.orders}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
