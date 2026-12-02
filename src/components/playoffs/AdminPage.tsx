'use client';

import { useState } from 'react';
import { AdminView, playoffsApi, ResultsUpdate, Rules, TeamRow } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import { usePlayer } from './PlayoffsAuthContext';
import { pts, shortTime, teamStatus } from './format';
import styles from './playoffs.module.css';

/** Commissioner tools: game settings, ESPN sync, the playoff field, and manual results. */
export default function AdminPage() {
  const player = usePlayer();
  const { data, error, reload } = usePlayoffsData<AdminView>(playoffsApi.admin, 0);

  if (!player.admin) return <p className={styles.error}>This page is for the commissioner only.</p>;
  if (!data) return error ? <p className={styles.error}>{error}</p> : <p className={styles.muted}>Loading...</p>;

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Commissioner</h1>
      {error && <p className={styles.error}>{error}</p>}
      <SyncCard rules={data.rules} onDone={() => void reload()} />
      <SettingsCard key={JSON.stringify(data.rules)} rules={data.rules} onSaved={() => void reload()} />
      <FieldCard rules={data.rules} teams={data.teams} onDone={() => void reload()} />
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Team results</h2>
        <p className={styles.hint}>
          The ESPN sync sets these automatically. Change them only if ESPN gets something wrong. When a team is
          knocked out or wins the Super Bowl it pays out right away, and that can&apos;t be undone.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.left}>Team</th>
                <th className={styles.left}>Status</th>
                <th>Playoffs</th>
                <th>Wild Card</th>
                <th>Divisional</th>
                <th>Conference</th>
                <th>Super Bowl</th>
                <th>Knocked out</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.teams.map(t => (
                <ResultRow key={`${t.id}-${t.status}-${t.earned}`} team={t} onSaved={() => void reload()} />
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function SyncCard({ rules, onDone }: { rules: Rules; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function sync() {
    setBusy(true);
    setMsg('');
    setErr('');
    try {
      setMsg((await playoffsApi.sync()).message);
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Sync failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>ESPN sync</h2>
      <p className={styles.muted}>
        Teams, records, seeds and playoff results update from ESPN whenever someone opens the game and the data is
        over 10 minutes old.
      </p>
      <p className={styles.hint}>Last sync: {shortTime(rules.lastSyncAt)}. {rules.lastSyncMessage}</p>
      {msg && <p className={styles.success}>{msg}</p>}
      {err && <p className={styles.error}>{err}</p>}
      <button type="button" className={styles.btnPrimary} disabled={busy} onClick={() => void sync()}>
        {busy ? 'Syncing...' : 'Sync with ESPN now'}
      </button>
    </section>
  );
}

function SettingsCard({ rules, onSaved }: { rules: Rules; onSaved: () => void }) {
  const [form, setForm] = useState({
    startingPoints: String(rules.startingPoints),
    payoutPlayoffs: String(rules.payoutPlayoffs),
    payoutWildCard: String(rules.payoutWildCard),
    payoutDivisional: String(rules.payoutDivisional),
    payoutConference: String(rules.payoutConference),
    payoutSuperBowl: String(rules.payoutSuperBowl),
    season: String(rules.season),
    byeCountsAsWin: rules.byeCountsAsWin,
    tradingOpen: rules.tradingOpen,
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const num = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));
  const total = ['payoutPlayoffs', 'payoutWildCard', 'payoutDivisional', 'payoutConference', 'payoutSuperBowl']
    .reduce((n, k) => n + (Number(form[k as keyof typeof form]) || 0), 0);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    setErr('');
    try {
      await playoffsApi.updateSettings({
        startingPoints: Number(form.startingPoints),
        payoutPlayoffs: Number(form.payoutPlayoffs),
        payoutWildCard: Number(form.payoutWildCard),
        payoutDivisional: Number(form.payoutDivisional),
        payoutConference: Number(form.payoutConference),
        payoutSuperBowl: Number(form.payoutSuperBowl),
        season: Number(form.season),
        byeCountsAsWin: form.byeCountsAsWin,
        tradingOpen: form.tradingOpen,
      });
      setMsg('Settings saved.');
      onSaved();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Could not save settings.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Game settings</h2>
      <form className={styles.form} onSubmit={save}>
        <label className={styles.checkRow}>
          <input type="checkbox" checked={form.tradingOpen}
            onChange={e => setForm(f => ({ ...f, tradingOpen: e.target.checked }))} />
          <span>Trading open</span>
        </label>
        <div className={styles.formGrid}>
          <label className={styles.field}><span>Make playoffs</span>
            <input type="number" min={0} value={form.payoutPlayoffs} onChange={num('payoutPlayoffs')} /></label>
          <label className={styles.field}><span>Win Wild Card</span>
            <input type="number" min={0} value={form.payoutWildCard} onChange={num('payoutWildCard')} /></label>
          <label className={styles.field}><span>Win Divisional</span>
            <input type="number" min={0} value={form.payoutDivisional} onChange={num('payoutDivisional')} /></label>
          <label className={styles.field}><span>Win Conference</span>
            <input type="number" min={0} value={form.payoutConference} onChange={num('payoutConference')} /></label>
          <label className={styles.field}><span>Win Super Bowl</span>
            <input type="number" min={0} value={form.payoutSuperBowl} onChange={num('payoutSuperBowl')} /></label>
          <label className={styles.field}><span>Champion total</span>
            <input value={pts(total)} readOnly tabIndex={-1} /></label>
          <label className={styles.field}><span>Starting points</span>
            <input type="number" min={1} value={form.startingPoints} onChange={num('startingPoints')} /></label>
          <label className={styles.field}><span>Season</span>
            <input type="number" min={2000} max={2100} value={form.season} onChange={num('season')} /></label>
        </div>
        <label className={styles.checkRow}>
          <input type="checkbox" checked={form.byeCountsAsWin}
            onChange={e => setForm(f => ({ ...f, byeCountsAsWin: e.target.checked }))} />
          <span>A top seed&apos;s bye counts as winning the Wild Card round</span>
        </label>
        <p className={styles.hint}>
          Change payouts before trading gets going: prices players have already traded at assume the current numbers.
          Starting points only apply to players who haven&apos;t traded yet.
        </p>
        {msg && <p className={styles.success}>{msg}</p>}
        {err && <p className={styles.error}>{err}</p>}
        <button className={styles.btnPrimary} type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save settings'}</button>
      </form>
    </section>
  );
}

function FieldCard({ rules, teams, onDone }: { rules: Rules; teams: TeamRow[]; onDone: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const inCount = teams.filter(t => t.madePlayoffs).length;

  async function setField() {
    setBusy(true);
    setErr('');
    try {
      await playoffsApi.updateSettings({ fieldSet: true });
      setConfirming(false);
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not set the playoff field.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Playoff field</h2>
      {rules.fieldSet ? (
        <p className={styles.muted}>The 14-team playoff field is set. Teams that missed have paid out 0.</p>
      ) : (
        <>
          <p className={styles.muted}>
            Not set yet. The ESPN sync sets it automatically once all six Wild Card games are scheduled. Teams marked as
            making the playoffs: {inCount} of 14.
          </p>
          {err && <p className={styles.error}>{err}</p>}
          {!confirming ? (
            <button type="button" className={styles.btnSecondary} onClick={() => setConfirming(true)}>Set the field by hand</button>
          ) : (
            <div className={styles.confirmRow}>
              <span>This pays every team not marked as making the playoffs 0 and closes its market. It can&apos;t be undone.</span>
              <button type="button" className={styles.btnDanger} disabled={busy} onClick={() => void setField()}>
                {busy ? 'Setting...' : 'Set field now'}
              </button>
              <button type="button" className={styles.btnSmall} onClick={() => setConfirming(false)}>Keep it open</button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function ResultRow({ team, onSaved }: { team: TeamRow; onSaved: () => void }) {
  const [r, setR] = useState<ResultsUpdate>({
    madePlayoffs: team.madePlayoffs,
    wonWildCard: team.wonWildCard,
    wonDivisional: team.wonDivisional,
    wonConference: team.wonConference,
    wonSuperBowl: team.wonSuperBowl,
    eliminated: team.status === 'ELIMINATED',
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const closed = team.settledValue !== null;
  const dirty = r.madePlayoffs !== team.madePlayoffs
    || r.wonWildCard !== team.wonWildCard
    || r.wonDivisional !== team.wonDivisional
    || r.wonConference !== team.wonConference
    || r.wonSuperBowl !== team.wonSuperBowl
    || r.eliminated !== (team.status === 'ELIMINATED');

  async function save() {
    setBusy(true);
    setErr('');
    try {
      await playoffsApi.setResults(team.id, r);
      onSaved();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  }

  const box = (k: keyof ResultsUpdate) => (
    <td>
      <input type="checkbox" aria-label={`${team.abbreviation} ${k}`} checked={r[k]} disabled={closed}
        onChange={e => setR(prev => ({ ...prev, [k]: e.target.checked }))} />
    </td>
  );

  return (
    <tr className={closed ? styles.rowClosed : undefined}>
      <td className={styles.left}><span className={styles.abbr}>{team.abbreviation}</span> {team.shortName}</td>
      <td className={styles.left}>{teamStatus(team)}{err && <div className={styles.errorInline}>{err}</div>}</td>
      {box('madePlayoffs')}
      {box('wonWildCard')}
      {box('wonDivisional')}
      {box('wonConference')}
      {box('wonSuperBowl')}
      {box('eliminated')}
      <td>
        {!closed && (
          <button type="button" className={styles.btnSmall} disabled={!dirty || busy} onClick={() => void save()}>
            {busy ? 'Saving...' : 'Save'}
          </button>
        )}
      </td>
    </tr>
  );
}
