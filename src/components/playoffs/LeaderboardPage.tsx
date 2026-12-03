'use client';

import { useCallback, useEffect, useState } from 'react';
import { GroupSummary, playoffsApi } from './playoffsApi';
import LeaderTable from './LeaderTable';
import { usePlayoffsData } from './usePlayoffsData';
import GroupPanel from './GroupPanel';
import { GROUPS_CHANGED, InvitesCard } from './GroupInvites';
import styles from './playoffs.module.css';

/**
 * Leaderboards: everyone, or one of your groups (friends ranked among
 * themselves). Switch with the buttons at the top; create or join a group from
 * the "Groups" panel.
 */
export default function LeaderboardPage() {
  /** null until the player picks a board: then the default one shows. */
  const [selected, setSelected] = useState<number | 'all' | null>(null);
  const groupsLoad = useCallback(() => playoffsApi.myGroups(), []);
  const groups = usePlayoffsData<GroupSummary[]>(groupsLoad, 60_000);
  const myGroups = groups.data ?? [];
  const defaultGroup = myGroups.find(g => g.defaultBoard);
  const wanted = selected ?? defaultGroup?.id ?? 'all';
  // If the selected group is gone (left or deleted), fall back to everyone.
  const current = wanted === 'all' ? 'all' : (myGroups.some(g => g.id === wanted) ? wanted : 'all');
  const isDefault = current === 'all' ? !defaultGroup : defaultGroup?.id === current;
  const [defaultErr, setDefaultErr] = useState('');

  const reloadGroups = groups.reload;
  useEffect(() => {
    const on = () => void reloadGroups();
    window.addEventListener(GROUPS_CHANGED, on);
    return () => window.removeEventListener(GROUPS_CHANGED, on);
  }, [reloadGroups]);

  async function makeDefault() {
    setDefaultErr('');
    try {
      await playoffsApi.setDefaultGroup(current === 'all' ? null : current);
      await groups.reload();
    } catch (e) {
      setDefaultErr(e instanceof Error ? e.message : 'Could not save that.');
    }
  }

  const pick = (id: number | 'all') => setSelected(id);
  const changed = (goTo?: number | 'all') => {
    void groups.reload();
    if (goTo !== undefined) setSelected(goTo);
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Leaderboard</h1>

      <div className={styles.groupTabs} role="tablist" aria-label="Which leaderboard">
        <button type="button" role="tab" aria-selected={current === 'all'}
          className={current === 'all' ? styles.groupTabOn : styles.groupTab} onClick={() => pick('all')}>
          Everyone
        </button>
        {myGroups.map(g => (
          <button key={g.id} type="button" role="tab" aria-selected={current === g.id}
            className={current === g.id ? styles.groupTabOn : styles.groupTab} onClick={() => pick(g.id)}>
            {g.name} <span className={styles.groupCount}>{g.memberCount}</span>
          </button>
        ))}
      </div>
      {myGroups.length > 0 && (
        <div className={styles.defaultRow}>
          {isDefault
            ? <span className={styles.hintTight}>This is your default leaderboard. It opens first.</span>
            : <button type="button" className={styles.btnSmall} onClick={() => void makeDefault()}>Make this my default leaderboard</button>}
          {defaultErr && <span className={styles.errorInline}>{defaultErr}</span>}
        </div>
      )}

      <InvitesCard />

      {current === 'all'
        ? <EveryoneBoard />
        : <GroupPanel key={current} groupId={current} onChanged={changed} />}

      <NewGroupCard onDone={id => changed(id)} />
    </div>
  );
}

function EveryoneBoard() {
  const { data, error } = usePlayoffsData(playoffsApi.leaderboard, 30_000);
  if (!data) return error ? <p className={styles.error}>{error}</p> : <p className={styles.muted}>Loading...</p>;
  return (
    <section className={styles.card}>
      <LeaderTable rows={data} />
      <p className={styles.hint}>
        Estimated value counts each position at its last trade price. Final standings use the real payouts once every
        team has finished.
      </p>
    </section>
  );
}

/** Create a group, or join one with a code a friend shared. */
function NewGroupCard({ onDone }: { onDone: (groupId: number) => void }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(action: () => Promise<GroupSummary>, reset: () => void) {
    setBusy(true);
    setError('');
    try {
      const g = await action();
      reset();
      onDone(g.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That didn’t work.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Groups</h2>
      <p className={styles.muted}>
        Make a group to rank just you and your friends. Everyone in a group sees its leaderboard. Groups don&apos;t
        change points or trading.
      </p>
      <div className={styles.twoCol}>
        <form className={styles.form} onSubmit={e => { e.preventDefault(); void run(() => playoffsApi.createGroup(name), () => setName('')); }}>
          <label className={styles.field}>
            <span>Start a group</span>
            <input value={name} onChange={e => setName(e.target.value)} maxLength={40} placeholder="Group name" />
          </label>
          <button type="submit" className={styles.btnPrimary} disabled={busy || !name.trim()}>Create group</button>
        </form>
        <form className={styles.form} onSubmit={e => { e.preventDefault(); void run(() => playoffsApi.joinGroup(code), () => setCode('')); }}>
          <label className={styles.field}>
            <span>Join with a code</span>
            <input value={code} onChange={e => setCode(e.target.value.toUpperCase())} maxLength={8} placeholder="e.g. K7QM2P" />
          </label>
          <button type="submit" className={styles.btnSecondary} disabled={busy || code.trim().length < 4}>Join group</button>
        </form>
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </section>
  );
}
