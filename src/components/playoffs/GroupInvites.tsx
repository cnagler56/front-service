'use client';

import { useCallback, useEffect, useState } from 'react';
import { GroupInvite, playoffsApi } from './playoffsApi';
import styles from './playoffs.module.css';

/** Fired after joining a group or changing the default leaderboard, so open pages reload their groups. */
export const GROUPS_CHANGED = 'teamexchange-groups-changed';
/** Invitations put off with "Decide later" this visit (sessionStorage): the popup skips them until the next visit. */
const LATER_KEY = 'teamexchange-invites-later';

function laterIds(): number[] {
  try {
    return (window.sessionStorage.getItem(LATER_KEY) ?? '').split(',').filter(Boolean).map(Number);
  } catch {
    return [];
  }
}

function addLater(id: number) {
  try {
    window.sessionStorage.setItem(LATER_KEY, [...laterIds(), id].join(','));
  } catch { /* storage blocked: it just shows again */ }
}

function changed() {
  window.dispatchEvent(new Event(GROUPS_CHANGED));
}

/** The player's open invitations, reloaded whenever groups change. */
function useInvites() {
  const [invites, setInvites] = useState<GroupInvite[] | null>(null);
  const reload = useCallback(() => {
    playoffsApi.groupInvites().then(setInvites).catch(() => setInvites([]));
  }, []);
  useEffect(() => {
    let live = true;
    playoffsApi.groupInvites().then(r => { if (live) setInvites(r); }).catch(() => { if (live) setInvites([]); });
    const on = () => reload();
    window.addEventListener(GROUPS_CHANGED, on);
    return () => { live = false; window.removeEventListener(GROUPS_CHANGED, on); };
  }, [reload]);
  return { invites, reload };
}

/**
 * Join or decline one invitation. After joining, offers to make the group the
 * player's default leaderboard. onFinished runs once there's nothing left to ask.
 */
function InviteActions({ invite, onFinished, onLater }: {
  invite: GroupInvite;
  onFinished: () => void;
  onLater?: () => void;
}) {
  const [stage, setStage] = useState<'ask' | 'joined'>('ask');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function run(fn: () => Promise<void>) {
    setBusy(true); setErr('');
    try {
      await fn();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'That didn’t work.');
    } finally {
      setBusy(false);
    }
  }

  if (stage === 'joined') {
    return (
      <>
        <p className={styles.success} role="status">You&apos;re in {invite.groupName}.</p>
        <p className={styles.hintTight}>
          Make {invite.groupName} your default leaderboard? It&apos;s the one that opens first on the Leaderboard page.
        </p>
        <div className={styles.modalButtons}>
          <button type="button" className={styles.btnPrimary} disabled={busy}
            onClick={() => void run(async () => {
              await playoffsApi.setDefaultGroup(invite.groupId);
              changed();
              onFinished();
            })}>
            Yes, make it my default
          </button>
          <button type="button" className={styles.btnSmall} disabled={busy} onClick={onFinished}>No, keep my current one</button>
        </div>
        {err && <p className={styles.error} role="alert">{err}</p>}
      </>
    );
  }

  return (
    <>
      <div className={styles.modalButtons}>
        <button type="button" className={styles.btnPrimary} disabled={busy}
          onClick={() => void run(async () => {
            await playoffsApi.acceptInvite(invite.id);
            setStage('joined');
          })}>
          Join {invite.groupName}
        </button>
        <button type="button" className={styles.btnSmall} disabled={busy}
          onClick={() => void run(async () => {
            await playoffsApi.declineInvite(invite.id);
            onFinished();
          })}>
          Decline
        </button>
        {onLater && <button type="button" className={styles.btnSmall} disabled={busy} onClick={onLater}>Decide later</button>}
      </div>
      {err && <p className={styles.error} role="alert">{err}</p>}
    </>
  );
}

function describe(i: GroupInvite) {
  return `${i.invitedByName} invited you to join ${i.groupName} (${i.memberCount} ${i.memberCount === 1 ? 'player' : 'players'}).`;
}

/**
 * Pops up on any Team Exchange page when the player has invitations they
 * haven't answered, one at a time. "Decide later" hides one until the next visit.
 */
export function InvitePopup() {
  const { invites } = useInvites();
  const [skipped, setSkipped] = useState<number[]>(() => (typeof window === 'undefined' ? [] : laterIds()));
  const [done, setDone] = useState<number[]>([]);
  const current = invites?.find(i => !skipped.includes(i.id) && !done.includes(i.id));
  if (!current) return null;

  const finish = () => { setDone(d => [...d, current.id]); changed(); };
  const later = () => { addLater(current.id); setSkipped(s => [...s, current.id]); };

  return (
    <div className={styles.modalBackdrop}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="invite-title">
        <h2 id="invite-title" className={styles.cardTitle}>Group invitation</h2>
        <p className={styles.hintTight}>{describe(current)}</p>
        <p className={styles.hintTight}>
          Members see the group&apos;s own leaderboard and can send each other direct bids and offers.
        </p>
        <InviteActions key={current.id} invite={current} onFinished={finish} onLater={later} />
      </div>
    </div>
  );
}

/** Open invitations on the Leaderboard page, including any put off with "Decide later". */
export function InvitesCard() {
  const { invites, reload } = useInvites();
  const [done, setDone] = useState<number[]>([]);
  const list = invites?.filter(i => !done.includes(i.id)) ?? [];
  if (list.length === 0) return null;
  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Invitations</h2>
      <ul className={styles.noteList}>
        {list.map(i => (
          <li key={i.id} className={`${styles.noteItem} ${styles.noteNew}`}>
            <p className={styles.noteBody}>{describe(i)}</p>
            <InviteActions invite={i} onFinished={() => { setDone(d => [...d, i.id]); changed(); reload(); }} />
          </li>
        ))}
      </ul>
    </section>
  );
}
