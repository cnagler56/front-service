'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { NotificationList, NotificationPrefs, NotificationPrefsUpdate, playoffsApi } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import { NOTIFICATIONS_CHANGED } from './useUnreadCount';
import { pts, shortTime } from './format';
import styles from './playoffs.module.css';

type PrefKey = 'trade' | 'payout' | 'result' | 'price' | 'direct' | 'group';

const EVENTS: { key: PrefKey; label: string; detail: string; soon?: boolean }[] = [
  { key: 'trade', label: 'My orders trade', detail: 'One of your bids or offers is filled, all or part of it.' },
  { key: 'payout', label: 'My teams pay out', detail: 'A team you hold shares or options in pays out, with what you got.' },
  { key: 'result', label: 'Game results', detail: 'A team you hold wins a playoff game or is knocked out.' },
  { key: 'price', label: 'Price moves on my teams', detail: 'The last trade in a team you hold moves by the amount below or more.' },
  { key: 'direct', label: 'Direct bids and offers', detail: 'Someone in one of your groups sends you a bid or offer, or answers one you sent.' },
  { key: 'group', label: 'Group invitations', detail: 'A group owner invites you to their group, or someone accepts your invitation.' },
];

/** The player's notifications, what they want to be told about, and push alerts on this device. */
export default function NotificationsPage() {
  const { data, error, reload } = usePlayoffsData<NotificationList>(playoffsApi.notifications, 30_000);
  const marked = useRef(false);

  // Opening the page counts as reading what's there. Items stay marked New until the next visit.
  useEffect(() => {
    if (!data || marked.current || data.unread === 0) return;
    marked.current = true;
    void playoffsApi.readAllNotifications()
      .then(() => window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED)))
      .catch(() => { marked.current = false; });
  }, [data]);

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>My Notifications</h1>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Latest</h2>
        {error && <p className={styles.error}>{error}</p>}
        {!data ? <p className={styles.muted}>Loading...</p> : data.items.length === 0 ? (
          <p className={styles.muted}>Nothing yet. You&apos;ll see your trades, payouts and the rest here, as you choose below.</p>
        ) : (
          <ul className={styles.noteList}>
            {data.items.map(n => (
              <li key={n.id} className={n.read ? styles.noteItem : `${styles.noteItem} ${styles.noteNew}`}>
                <div className={styles.noteHead}>
                  {!n.read && <span className={styles.noteTag}>New</span>}
                  <strong>{n.title}</strong>
                  <span className={styles.noteTime}>{shortTime(n.time)}</span>
                </div>
                <p className={styles.noteBody}>{n.body}</p>
                {n.link && <Link href={n.link} className={styles.teamLink}>Open</Link>}
              </li>
            ))}
          </ul>
        )}
        {data && data.items.length > 0 && (
          <button type="button" className={styles.btnSmall} onClick={() => void reload()}>Refresh</button>
        )}
      </section>

      <PrefsCard />
      <DeviceCard />
    </div>
  );
}

function PrefsCard() {
  const { data, error } = usePlayoffsData<NotificationPrefs>(playoffsApi.notificationPrefs, 0);
  const [prefs, setPrefs] = useState<NotificationPrefs | null>(null);
  const [move, setMove] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const shown = prefs ?? data;

  async function save(u: NotificationPrefsUpdate) {
    setMsg('');
    setErr('');
    if (shown) setPrefs({ ...shown, ...u });
    try {
      setPrefs(await playoffsApi.saveNotificationPrefs(u));
      setMsg('Saved.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not save that.');
      setPrefs(null);
    }
  }

  function saveMove(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(move);
    if (!Number.isInteger(n) || n < 1) { setErr('Enter a whole number of points, 1 or more.'); return; }
    void save({ priceMove: n });
    setMove('');
  }

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>What to tell me about</h2>
      <p className={styles.hint}>
        In my list puts it on this page and in the count next to My Notifications. Push alert pops up on your phone or
        computer, even when Team Exchange is closed, on each device where you turn push alerts on below.
      </p>
      {(error || err) && <p className={styles.error}>{err || error}</p>}
      {!shown ? <p className={styles.muted}>Loading...</p> : (
        <ul className={styles.prefList}>
          {EVENTS.map(e => (
            <li key={e.key} className={styles.prefRow}>
              <div className={styles.prefText}>
                <strong>{e.label}</strong>{e.soon && <span className={styles.mutedInline}>coming soon</span>}
                <div className={styles.hintTight}>{e.detail}</div>
                {e.key === 'price' && (
                  <form className={styles.inlineForm} onSubmit={saveMove}>
                    <span className={styles.hintTight}>Alert when it moves {pts(shown.priceMove)} points or more. Change to</span>
                    <input type="number" inputMode="numeric" min={1} step={1} value={move}
                      onChange={ev => setMove(ev.target.value)} aria-label="Points a price has to move" />
                    <button type="submit" className={styles.btnSmall} disabled={!move}>Set</button>
                  </form>
                )}
              </div>
              <div className={styles.prefChecks}>
                <label>
                  <input type="checkbox" checked={shown[`${e.key}App`]}
                    onChange={ev => void save({ [`${e.key}App`]: ev.target.checked })} />
                  In my list
                </label>
                <label>
                  <input type="checkbox" checked={shown[`${e.key}Push`]}
                    onChange={ev => void save({ [`${e.key}Push`]: ev.target.checked })} />
                  Push alert
                </label>
              </div>
            </li>
          ))}
        </ul>
      )}
      {msg && <p className={styles.success} role="status">{msg}</p>}
    </section>
  );
}

type DeviceState = 'checking' | 'unsupported' | 'needsHomeScreen' | 'blocked' | 'off' | 'on';

function urlBase64ToBytes(s: string): Uint8Array<ArrayBuffer> {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function currentSubscription(): Promise<PushSubscription | null> {
  const reg = await navigator.serviceWorker.getRegistration('/');
  return reg ? reg.pushManager.getSubscription() : null;
}

function DeviceCard() {
  const [state, setState] = useState<DeviceState>('checking');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    let live = true;
    const done = (s: DeviceState) => { if (live) setState(s); };
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    const standalone = window.matchMedia('(display-mode: standalone)').matches;
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      Promise.resolve().then(() => done(ios && !standalone ? 'needsHomeScreen' : 'unsupported'));
    } else if (Notification.permission === 'denied') {
      Promise.resolve().then(() => done('blocked'));
    } else {
      currentSubscription().then(sub => done(sub ? 'on' : 'off')).catch(() => done('off'));
    }
    return () => { live = false; };
  }, []);

  async function turnOn() {
    setBusy(true); setErr(''); setMsg('');
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setState(permission === 'denied' ? 'blocked' : 'off');
        setErr('Push alerts need your permission. Allow notifications for this site and try again.');
        return;
      }
      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      const { publicKey } = await playoffsApi.pushKey();
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToBytes(publicKey) });
      await playoffsApi.pushSubscribe(sub.toJSON());
      setState('on');
      setMsg('Push alerts are on for this device. Send a test to check.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not turn on push alerts.');
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    setBusy(true); setErr(''); setMsg('');
    try {
      const sub = await currentSubscription();
      if (sub) {
        await playoffsApi.pushUnsubscribe(sub.endpoint);
        await sub.unsubscribe();
      }
      setState('off');
      setMsg('Push alerts are off for this device.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not turn off push alerts.');
    } finally {
      setBusy(false);
    }
  }

  async function test() {
    setBusy(true); setErr(''); setMsg('');
    try {
      const r = await playoffsApi.pushTest();
      setMsg(r.sent > 0
        ? `Test sent to ${r.sent} ${r.sent === 1 ? 'device' : 'devices'}. It should pop up in a few seconds.`
        : 'No device took the test. Try turning push alerts off and on again.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not send a test.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Push alerts on this device</h2>
      {state === 'checking' && <p className={styles.muted}>Checking...</p>}
      {state === 'needsHomeScreen' && (
        <p className={styles.hintBox}>
          On iPhone and iPad, push alerts only work from the Home Screen app. In Safari, tap Share, then Add to Home
          Screen. Open Team Exchange from the new icon, come back to My Notifications, and turn push alerts on there.
        </p>
      )}
      {state === 'unsupported' && <p className={styles.muted}>This browser can&apos;t show push alerts. Your list above still works.</p>}
      {state === 'blocked' && (
        <p className={styles.hintBox}>
          Notifications are blocked for this site. Allow them in your browser&apos;s site settings, then reload this page.
        </p>
      )}
      {(state === 'off' || state === 'on') && (
        <>
          <p className={styles.hintTight}>
            {state === 'on' ? 'Push alerts are on for this device.' : 'Push alerts are off for this device.'} Turn them on
            separately on each phone or computer you use.
          </p>
          <div className={styles.buttonRow}>
            {state === 'off'
              ? <button type="button" className={styles.btnPrimary} disabled={busy} onClick={() => void turnOn()}>Turn on push alerts</button>
              : <>
                  <button type="button" className={styles.btnPrimary} disabled={busy} onClick={() => void test()}>Send a test alert</button>
                  <button type="button" className={styles.btnSmall} disabled={busy} onClick={() => void turnOff()}>Turn off on this device</button>
                </>}
          </div>
        </>
      )}
      {msg && <p className={styles.success} role="status">{msg}</p>}
      {err && <p className={styles.error} role="alert">{err}</p>}
    </section>
  );
}
