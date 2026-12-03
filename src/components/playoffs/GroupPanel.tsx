'use client';

import Link from 'next/link';
import { useCallback, useState } from 'react';
import { GroupDetail, PlayerResult, playoffsApi } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import LeaderTable from './LeaderTable';
import styles from './playoffs.module.css';

interface Props {
  groupId: number;
  /** Tell the page the group list changed; optionally switch to another board. */
  onChanged: (goTo?: number | 'all') => void;
}

/**
 * One group: its leaderboard, its code to share, and its members. The owner can
 * invite players by name (they join once they accept), remove them, or delete the group; anyone else can leave.
 */
export default function GroupPanel({ groupId, onChanged }: Props) {
  const load = useCallback(() => playoffsApi.group(groupId), [groupId]);
  const { data, error, reload } = usePlayoffsData<GroupDetail>(load, 30_000);
  const [actionError, setActionError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!data) return error ? <p className={styles.error}>{error}</p> : <p className={styles.muted}>Loading...</p>;
  const { group, members, invited, leaderboard } = data;
  const me = members.find(m => m.you);

  async function act(fn: () => Promise<unknown>, after?: () => void) {
    setActionError('');
    try {
      await fn();
      after?.();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'That didn’t work.');
    }
  }

  return (
    <>
      <section className={styles.card}>
        <div className={styles.pageHead}>
          <h2 className={styles.cardTitle}>{group.name}</h2>
          <span className={styles.badge}>Code {group.joinCode}</span>
        </div>
        <p className={styles.hint}>
          Run by {group.owner ? 'you' : group.ownerName}. Share the code {group.joinCode} and friends can join from this
          page.
        </p>
        <LeaderTable rows={leaderboard} />
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Players in {group.name} ({members.length})</h2>
        <ul className={styles.memberList}>
          {members.map(m => (
            <li key={m.playerId}>
              <span>{m.displayName}{m.owner ? ' (owner)' : ''}{m.you ? ' (you)' : ''}</span>
              {!m.you && (
                <Link href={`/teamexchange/direct?to=${m.playerId}`} className={styles.teamLink}>Send bid or offer</Link>
              )}
              {group.owner && !m.you && (
                <button type="button" className={styles.btnSmall}
                  onClick={() => void act(() => playoffsApi.removeFromGroup(groupId, m.playerId), () => { void reload(); onChanged(); })}>
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>

        {invited.length > 0 && (
          <>
            <h3 className={styles.subTitle}>Invited, waiting for an answer ({invited.length})</h3>
            <ul className={styles.memberList}>
              {invited.map(p => (
                <li key={p.playerId}>
                  <span>{p.displayName}</span>
                  {group.owner && (
                    <button type="button" className={styles.btnSmall}
                      onClick={() => void act(() => playoffsApi.cancelInvite(groupId, p.playerId), () => void reload())}>
                      Cancel invitation
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}

        {group.owner && <AddPlayer groupId={groupId} memberIds={[...members, ...invited].map(m => m.playerId)} onAdded={() => { void reload(); onChanged(); }} />}

        {actionError && <p className={styles.error}>{actionError}</p>}

        <div className={styles.modalButtons}>
          {!group.owner && me && (
            <button type="button" className={styles.btnSecondary}
              onClick={() => void act(() => playoffsApi.removeFromGroup(groupId, me.playerId), () => onChanged('all'))}>
              Leave group
            </button>
          )}
          {group.owner && !confirmDelete && (
            <button type="button" className={styles.btnSmall} onClick={() => setConfirmDelete(true)}>Delete group</button>
          )}
          {group.owner && confirmDelete && (
            <div className={styles.confirmRow}>
              <span>Delete {group.name} for everyone in it? Points and trades aren&apos;t affected.</span>
              <button type="button" className={styles.btnDanger}
                onClick={() => void act(() => playoffsApi.deleteGroup(groupId), () => onChanged('all'))}>
                Delete it
              </button>
              <button type="button" className={styles.btnSmall} onClick={() => setConfirmDelete(false)}>Keep it</button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

/** Owner only: search players by display name and add them. */
function AddPlayer({ groupId, memberIds, onAdded }: { groupId: number; memberIds: number[]; onAdded: () => void }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<PlayerResult[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      setResults(await playoffsApi.searchPlayers(q));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setBusy(false);
    }
  }

  async function add(p: PlayerResult) {
    setError('');
    setSent('');
    try {
      await playoffsApi.addToGroup(groupId, p.playerId);
      setSent(`Invitation sent to ${p.displayName}. They join once they accept.`);
      setResults(r => r?.filter(x => x.playerId !== p.playerId) ?? null);
      onAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add that player.');
    }
  }

  const found = results?.filter(r => !memberIds.includes(r.playerId)) ?? null;

  return (
    <div className={styles.addPlayer}>
      <form className={styles.searchRow} onSubmit={search}>
        <label className={styles.field}>
          <span>Invite a player</span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by display name" />
        </label>
        <button type="submit" className={styles.btnSecondary} disabled={busy || q.trim().length < 2}>Search</button>
      </form>
      {found && (found.length === 0
        ? <p className={styles.hintTight}>No players found who aren&apos;t already in or invited to the group.</p>
        : (
          <ul className={styles.memberList}>
            {found.map(p => (
              <li key={p.playerId}>
                <span>{p.displayName}</span>
                <button type="button" className={styles.btnSmall} onClick={() => void add(p)}>Invite</button>
              </li>
            ))}
          </ul>
        ))}
      {sent && <p className={styles.success} role="status">{sent}</p>}
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
