'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { DirectOffer, DirectView, playoffsApi, Side } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import { pts, shortTime } from './format';
import styles from './playoffs.module.css';

type Kind = 'S' | 'C' | 'P';

/** "3 KC shares", "1 KC 4000 Call". */
function what(qty: number, abbr: string, instrument: string, label: string): string {
  if (instrument === 'S') return `${pts(qty)} ${abbr} ${qty === 1 ? 'share' : 'shares'}`;
  return `${pts(qty)} ${abbr} ${label}${qty === 1 ? '' : 's'}`;
}

function cap(instrument: string, max: number): number {
  if (instrument === 'S') return max;
  const k = Number(instrument.slice(1));
  return instrument[0] === 'C' ? max - k : k;
}

interface Draft {
  to: string;
  team: string;
  kind: Kind;
  strike: string;
  side: Side;
  price: string;
  qty: string;
  hours: string;
  note: string;
}

/**
 * Direct bids and offers: send one to a player in one of your groups, answer
 * the ones sent to you, and see what happened to the rest.
 */
export default function DirectPage() {
  const params = useSearchParams();
  const { data, error, reload } = usePlayoffsData<DirectView>(playoffsApi.direct, 30_000);
  const [draft, setDraft] = useState<Draft>(() => ({
    to: params.get('to') ?? '', team: params.get('team') ?? '', kind: 'S', strike: '', side: 'BUY',
    price: '', qty: '1', hours: '24', note: '',
  }));
  const formRef = useRef<HTMLElement>(null);
  /** What happened to the last offer you answered (it leaves the list, so its own message would vanish). */
  const [answered, setAnswered] = useState('');

  function counter(o: DirectOffer) {
    const kind = o.instrument[0] as Kind;
    setDraft(d => ({
      ...d, to: String(o.otherId), team: String(o.teamId), kind, strike: kind === 'S' ? '' : o.instrument.slice(1),
      side: o.youBuy ? 'BUY' : 'SELL', price: '', qty: String(o.quantity), note: '',
    }));
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Direct Offers</h1>
      <p className={styles.formIntro}>
        Send a bid or offer straight to someone in one of your groups. Only they can take it, all at once, at your
        price, until it expires. Your points are held for it like an open order until it trades, expires, or you
        cancel it. Direct trades don&apos;t change the last price on the market board.
      </p>
      {error && <p className={styles.error}>{error}</p>}
      {!data ? <p className={styles.muted}>Loading...</p> : (
        <>
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Waiting for you ({data.incoming.length})</h2>
            {answered && <p className={styles.success} role="status">{answered}</p>}
            {data.incoming.length === 0
              ? <p className={styles.muted}>Nothing waiting. When someone sends you a bid or offer, it shows up here.</p>
              : <ul className={styles.noteList}>
                  {data.incoming.map(o => <Incoming key={o.id} o={o} onDone={reload} onAnswered={setAnswered} onCounter={() => counter(o)} />)}
                </ul>}
          </section>

          <section className={styles.card} ref={formRef}>
            <h2 className={styles.cardTitle}>Send a bid or offer</h2>
            <SendForm view={data} draft={draft} setDraft={setDraft} onSent={reload} />
          </section>

          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Sent by you ({data.sent.length})</h2>
            {data.sent.length === 0
              ? <p className={styles.muted}>Nothing waiting on anyone.</p>
              : <ul className={styles.noteList}>
                  {data.sent.map(o => <Sent key={o.id} o={o} onDone={reload} />)}
                </ul>}
          </section>

          {data.history.length > 0 && (
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Recent</h2>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr><th>When</th><th>With</th><th>You</th><th>Contract</th><th>Price</th><th>Result</th></tr>
                  </thead>
                  <tbody>
                    {data.history.map(o => (
                      <tr key={o.id}>
                        <td>{shortTime(o.respondedAt ?? o.expiresAt)}</td>
                        <td>{o.otherName}</td>
                        <td>{o.youBuy ? 'Buy' : 'Sell'} {pts(o.quantity)}</td>
                        <td><Link href={`/teamexchange/team?id=${o.teamId}`} className={styles.teamLink}>{o.abbreviation}</Link> {o.instrument === 'S' ? 'Shares' : o.instrumentLabel}</td>
                        <td>{pts(o.price)}</td>
                        <td>{result(o)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function result(o: DirectOffer): string {
  switch (o.status) {
    case 'ACCEPTED': return 'Traded';
    case 'DECLINED': return o.sent ? 'They declined' : 'You declined';
    case 'CANCELLED': return o.sent ? 'You cancelled' : 'They cancelled';
    case 'CLOSED': return 'Team paid out';
    case 'EXPIRED': return 'Expired';
    default: return 'Open';
  }
}

function useAction(onDone: () => unknown) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  async function run(fn: () => Promise<unknown>, success?: (r: unknown) => string): Promise<boolean> {
    setBusy(true); setErr(''); setMsg('');
    try {
      const r = await fn();
      if (success) setMsg(success(r));
      await onDone();
      return true;
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'That didn\'t work.');
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { busy, err, msg, run };
}

function Detail({ o }: { o: DirectOffer }) {
  return (
    <>
      <p className={styles.noteBody}>
        Total {pts(o.price * o.quantity)} points.
        {o.fairValue !== null && <> Our fair value is {pts(o.fairValue)} each.</>} Expires {shortTime(o.expiresAt)}.
      </p>
      {o.note && <p className={styles.noteBody}>Note: {o.note}</p>}
    </>
  );
}

function Incoming({ o, onDone, onAnswered, onCounter }: {
  o: DirectOffer;
  onDone: () => unknown;
  onAnswered: (message: string) => void;
  onCounter: () => void;
}) {
  const { busy, err, run } = useAction(onDone);
  const [confirm, setConfirm] = useState(false);
  const thing = what(o.quantity, o.abbreviation, o.instrument, o.instrumentLabel);
  return (
    <li className={`${styles.noteItem} ${styles.noteNew}`}>
      <div className={styles.noteHead}>
        <strong>{o.youBuy ? `${o.otherName} wants to sell you ${thing} at ${pts(o.price)}` : `${o.otherName} wants to buy ${thing} from you at ${pts(o.price)}`}</strong>
      </div>
      <Detail o={o} />
      {confirm ? (
        <div className={styles.confirmRow}>
          <span>{o.youBuy ? 'Buy' : 'Sell'} {thing} for {pts(o.price * o.quantity)} points?</span>
          <button type="button" className={styles.btnPrimary} disabled={busy}
            onClick={() => void run(async () => onAnswered((await playoffsApi.directAccept(o.id)).message))}>
            Yes, {o.youBuy ? 'buy' : 'sell'}
          </button>
          <button type="button" className={styles.btnSmall} disabled={busy} onClick={() => setConfirm(false)}>No</button>
        </div>
      ) : (
        <div className={styles.buttonRow}>
          <button type="button" className={styles.btnPrimary} disabled={busy} onClick={() => setConfirm(true)}>Accept</button>
          <button type="button" className={styles.btnSmall} disabled={busy}
            onClick={() => void run(async () => {
              await playoffsApi.directDecline(o.id);
              onAnswered(`Declined. ${o.otherName} has been told.`);
            })}>Decline</button>
          <button type="button" className={styles.btnSmall} disabled={busy} onClick={onCounter}>Counter</button>
        </div>
      )}
      {err && <p className={styles.error} role="alert">{err}</p>}
    </li>
  );
}

function Sent({ o, onDone }: { o: DirectOffer; onDone: () => unknown }) {
  const { busy, err, run } = useAction(onDone);
  const thing = what(o.quantity, o.abbreviation, o.instrument, o.instrumentLabel);
  return (
    <li className={styles.noteItem}>
      <div className={styles.noteHead}>
        <strong>{o.youBuy ? `Bid to ${o.otherName}: buy ${thing} at ${pts(o.price)}` : `Offer to ${o.otherName}: sell ${thing} at ${pts(o.price)}`}</strong>
      </div>
      <Detail o={o} />
      <div className={styles.buttonRow}>
        <button type="button" className={styles.btnSmall} disabled={busy}
          onClick={() => void run(() => playoffsApi.directCancel(o.id))}>Cancel</button>
      </div>
      {err && <p className={styles.error} role="alert">{err}</p>}
    </li>
  );
}

function SendForm({ view, draft, setDraft, onSent }: {
  view: DirectView;
  draft: Draft;
  setDraft: React.Dispatch<React.SetStateAction<Draft>>;
  onSent: () => unknown;
}) {
  const { busy, err, msg, run } = useAction(onSent);
  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setDraft(d => ({ ...d, [k]: e.target.value }));

  if (view.people.length === 0) {
    return (
      <p className={styles.muted}>
        You can send to players who share a group with you. <Link href="/teamexchange/leaderboard" className={styles.teamLink}>Create or join a group</Link> on
        the Leaderboard page first.
      </p>
    );
  }
  if (!view.tradingOpen) return <p className={styles.muted}>Trading is closed right now.</p>;

  const instrument = draft.kind === 'S' ? 'S' : draft.strike ? `${draft.kind}${draft.strike}` : '';
  const person = view.people.find(p => String(p.playerId) === draft.to);
  const team = view.teams.find(t => String(t.teamId) === draft.team);
  const price = Number(draft.price);
  const qty = Number(draft.qty);
  const max = instrument ? cap(instrument, view.maxValue) : 0;
  const ready = !!person && !!team && !!instrument && Number.isInteger(price) && price >= 1 && price <= max
    && Number.isInteger(qty) && qty >= 1;
  const label = draft.kind === 'S' ? '' : `${draft.strike} ${draft.kind === 'C' ? 'Call' : 'Put'}`;
  const thing = team && instrument ? what(qty || 0, team.abbreviation, instrument, label) : '';

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready || !person || !team) return;
    void run(() => playoffsApi.directSend({
      toPlayerId: person.playerId, teamId: team.teamId, instrument, side: draft.side, price, quantity: qty,
      hours: Number(draft.hours), note: draft.note.trim() || undefined,
    }), () => `Sent to ${person.displayName}.`).then(ok => { if (ok) setDraft(d => ({ ...d, price: '', note: '' })); });
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.formGrid}>
        <label className={styles.field}>
          To
          <select value={draft.to} onChange={set('to')}>
            <option value="">Choose a player</option>
            {view.people.map(p => <option key={p.playerId} value={p.playerId}>{p.displayName} ({p.groups})</option>)}
          </select>
        </label>
        <label className={styles.field}>
          I want to
          <select value={draft.side} onChange={set('side')}>
            <option value="BUY">Buy from them (bid)</option>
            <option value="SELL">Sell to them (offer)</option>
          </select>
        </label>
        <label className={styles.field}>
          Team
          <select value={draft.team} onChange={set('team')}>
            <option value="">Choose a team</option>
            {view.teams.map(t => <option key={t.teamId} value={t.teamId}>{t.abbreviation} {t.displayName}{t.league === 'CFB' ? ' (college)' : ''}</option>)}
          </select>
        </label>
        <label className={styles.field}>
          Contract
          <select value={draft.kind} onChange={set('kind')}>
            <option value="S">Shares</option>
            <option value="C">Call option</option>
            <option value="P">Put option</option>
          </select>
        </label>
        {draft.kind !== 'S' && (
          <label className={styles.field}>
            Strike
            <select value={draft.strike} onChange={set('strike')}>
              <option value="">Choose a strike</option>
              {view.strikes.map(k => <option key={k} value={k}>{pts(k)}</option>)}
            </select>
          </label>
        )}
        <label className={styles.field}>
          Price each
          <input type="number" inputMode="numeric" min={1} max={max || undefined} step={1} value={draft.price} onChange={set('price')} />
        </label>
        <label className={styles.field}>
          How many
          <input type="number" inputMode="numeric" min={1} step={1} value={draft.qty} onChange={set('qty')} />
        </label>
        <label className={styles.field}>
          Open for
          <select value={draft.hours} onChange={set('hours')}>
            {view.expiryHours.map(h => <option key={h} value={h}>{h === 1 ? '1 hour' : h < 24 ? `${h} hours` : h === 24 ? '1 day' : `${h / 24} days`}</option>)}
          </select>
        </label>
      </div>
      <label className={styles.field}>
        Note (optional)
        <input type="text" maxLength={140} value={draft.note} onChange={set('note')} placeholder="Up to 140 characters" />
      </label>
      {instrument && max > 0 && <p className={styles.hintTight}>Price can be 1 to {pts(max)}.</p>}
      {ready && person && (
        <p className={styles.hintBox}>
          You {draft.side === 'BUY' ? 'offer to buy' : 'offer to sell'} {thing} {draft.side === 'BUY' ? 'from' : 'to'} {person.displayName} at {pts(price)} each,
          {' '}{pts(price * qty)} points in all. Only {person.displayName} can take it.
        </p>
      )}
      <div className={styles.buttonRow}>
        <button type="submit" className={styles.btnPrimary} disabled={!ready || busy}>Send</button>
      </div>
      {msg && <p className={styles.success} role="status">{msg}</p>}
      {err && <p className={styles.error} role="alert">{err}</p>}
    </form>
  );
}
