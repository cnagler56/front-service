'use client';

import { useState } from 'react';
import Link from 'next/link';
import { OrderView, playoffsApi } from './playoffsApi';
import { pts, shortTime } from './format';
import styles from './playoffs.module.css';

interface Props {
  orders: OrderView[];
  showTeam?: boolean;
  /** No Cancel buttons, e.g. the commissioner looking at someone else's orders. */
  readOnly?: boolean;
  onChanged: () => void;
}

/** The player's open orders, each with a Cancel button. */
export default function MyOrdersTable({ orders, showTeam = false, readOnly = false, onChanged }: Props) {
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');

  async function cancel(id: number) {
    setError('');
    setBusyId(id);
    try {
      await playoffsApi.cancelOrder(id);
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not cancel that order.');
    } finally {
      setBusyId(null);
    }
  }

  if (orders.length === 0) return <p className={styles.muted}>No open orders.</p>;

  return (
    <>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {showTeam && <th className={styles.left}>Team</th>}
              <th className={styles.left}>Contract</th>
              <th className={styles.left}>Type</th>
              <th>Price</th>
              <th>Left</th>
              <th>Of</th>
              <th>Placed</th>
              {!readOnly && <th />}
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id}>
                {showTeam && (
                  <td className={styles.left}>
                    <Link href={`/teamexchange/team?id=${o.teamId}`} className={styles.teamLink}>{o.teamAbbreviation}</Link>
                  </td>
                )}
                <td className={styles.left}>{o.instrumentLabel}</td>
                <td className={styles.left}>{o.side === 'BUY' ? 'Bid (buy)' : 'Offer (sell)'}</td>
                <td>{pts(o.price)}</td>
                <td>{pts(o.remaining)}</td>
                <td>{pts(o.quantity)}</td>
                <td>{shortTime(o.createdAt)}</td>
                {!readOnly && (
                  <td>
                    <button type="button" className={styles.btnSmall} disabled={busyId === o.id} onClick={() => void cancel(o.id)}>
                      {busyId === o.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
