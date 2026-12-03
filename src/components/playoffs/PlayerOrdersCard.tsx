'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AdminOrder, AdminOrders, playoffsApi } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import { pts, shortTime } from './format';
import styles from './playoffs.module.css';

/**
 * Every player's open orders, grouped by player, for the commissioner. Any of
 * them can be filled by the House at the order's own price, to keep trades
 * happening while there are few players.
 */
export default function PlayerOrdersCard({ onTraded }: { onTraded: () => void }) {
  const { data, error, reload } = usePlayoffsData<AdminOrders>(playoffsApi.playerOrders, 30_000);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [filter, setFilter] = useState('');

  async function fill(o: AdminOrder, quantity: number) {
    setMsg('');
    setErr('');
    try {
      const r = await playoffsApi.houseFill(o.orderId, quantity);
      setMsg(`${r.message} (${o.playerName}'s order.)`);
      void reload();
      onTraded();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'That trade did not go through.');
      void reload();
    }
  }

  const q = filter.trim().toLowerCase();
  const orders = (data?.orders ?? []).filter(o => !q
    || o.playerName.toLowerCase().includes(q) || o.playerEmail.toLowerCase().includes(q)
    || o.teamAbbreviation.toLowerCase().includes(q) || o.teamName.toLowerCase().includes(q));
  const players = new Map<number, AdminOrder[]>();
  for (const o of orders) players.set(o.playerId, [...(players.get(o.playerId) ?? []), o]);

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Player orders</h2>
      <p className={styles.hint}>
        Every open bid and offer from players (not the House), grouped by player. Fill has the House take the other
        side at the order&apos;s own price, for as many as you enter, so the player gets their trade right away. The
        House plays by the same points rules as everyone. Compare each price with fair value to see whether the House
        is getting a good deal or giving one away.
      </p>
      {data && (
        <p className={styles.hintTight}>
          House points: {pts(data.housePoints)}. Free to trade: {pts(data.houseAvailable)}.
          {' '}{data.orders.length} open {data.orders.length === 1 ? 'order' : 'orders'} from players.
        </p>
      )}
      <div className={styles.formRow2}>
        <label className={styles.field}>
          <span>Filter by player or team</span>
          <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Name, email or team" />
        </label>
      </div>
      {msg && <p className={styles.success} role="status">{msg}</p>}
      {(err || error) && <p className={styles.error} role="alert">{err || error}</p>}
      {!data ? <p className={styles.muted}>Loading...</p> : players.size === 0 ? (
        <p className={styles.muted}>{q ? 'No orders match.' : 'No players have open orders right now.'}</p>
      ) : (
        [...players.values()].map(list => (
          <div key={list[0].playerId} className={styles.playerOrders}>
            <h3 className={styles.subTitle}>
              {list[0].playerName} <span className={styles.mutedInline}>{list[0].playerEmail}</span>
              <span className={styles.mutedInline}> {list.length} {list.length === 1 ? 'order' : 'orders'}</span>
            </h3>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.left}>Team</th>
                    <th className={styles.left}>Contract</th>
                    <th className={styles.left}>Order</th>
                    <th>Price</th>
                    <th>Left</th>
                    <th>Fair value</th>
                    <th>For the House</th>
                    <th>Placed</th>
                    <th className={styles.left}>Fill as House</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map(o => <OrderRow key={`${o.orderId}-${o.remaining}`} o={o} onFill={fill} />)}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </section>
  );
}

function OrderRow({ o, onFill }: { o: AdminOrder; onFill: (o: AdminOrder, quantity: number) => Promise<void> }) {
  const [qty, setQty] = useState(String(o.remaining));
  const [busy, setBusy] = useState(false);
  const n = Number(qty);
  const valid = Number.isInteger(n) && n >= 1 && n <= o.remaining;
  // House buys from an offer, sells to a bid. Its edge per unit against fair value:
  const houseBuys = o.side === 'SELL';
  const edge = o.fairValue === null ? null : houseBuys ? o.fairValue - o.price : o.price - o.fairValue;

  async function go() {
    if (!valid) return;
    setBusy(true);
    try { await onFill(o, n); } finally { setBusy(false); }
  }

  return (
    <tr>
      <td className={styles.left}>
        <Link href={`/teamexchange/team?id=${o.teamId}`} className={styles.teamLink}>{o.teamAbbreviation}</Link>
        {o.league === 'CFB' && <span className={styles.leagueTag}>College</span>}
      </td>
      <td className={styles.left}>{o.instrumentLabel}</td>
      <td className={styles.left}>{o.side === 'BUY' ? 'Bid (buy)' : 'Offer (sell)'}</td>
      <td>{pts(o.price)}</td>
      <td>{pts(o.remaining)}</td>
      <td>{pts(o.fairValue)}</td>
      <td className={edge === null ? '' : edge >= 0 ? styles.pos : styles.neg}>
        {edge === null ? '-' : `${edge >= 0 ? 'Gains' : 'Gives up'} ${pts(Math.abs(edge))} each`}
      </td>
      <td>{shortTime(o.createdAt)}</td>
      <td className={styles.left}>
        <div className={styles.fillCell}>
          <input type="number" inputMode="numeric" min={1} max={o.remaining} step={1} value={qty}
            onChange={e => setQty(e.target.value)} aria-label="How many to fill" />
          <button type="button" className={styles.btnSmall} disabled={busy || !valid} onClick={() => void go()}>
            {busy ? 'Filling...' : houseBuys ? 'House buys' : 'House sells'}
          </button>
        </div>
      </td>
    </tr>
  );
}
