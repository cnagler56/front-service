'use client';

import { useState } from 'react';
import { AdminView, FbsTeam, FeedbackItem, HouseView, playoffsApi, ResultsUpdate, Rules, TeamRow } from './playoffsApi';
import { useLeague } from './LeagueContext';
import { usePlayoffsData } from './usePlayoffsData';
import { usePlayer } from './PlayoffsAuthContext';
import PlayerOrdersCard from './PlayerOrdersCard';
import { LEAGUE_NAMES, LEVEL_LABELS, pts, shortTime, teamStatus } from './format';
import styles from './playoffs.module.css';

/** Commissioner tools: player orders, game settings, the data sync, the playoff field, and manual results. */
export default function AdminPage() {
  const player = usePlayer();
  const { league } = useLeague();
  const { data, error, reload } = usePlayoffsData<AdminView>(playoffsApi.admin, 0);

  if (!player.admin) return <p className={styles.error}>This page is for the commissioner only.</p>;
  if (!data) return error ? <p className={styles.error}>{error}</p> : <p className={styles.muted}>Loading...</p>;

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Commissioner</h1>
      {error && <p className={styles.error}>{error}</p>}
      <PlayerOrdersCard onTraded={() => void reload()} />
      <FeedbackInbox />
      <SyncCard rules={data.rules} onDone={() => void reload()} />
      <SettingsCard key={JSON.stringify(data.rules)} rules={data.rules} onSaved={() => void reload()} />
      <PlayersCard key={JSON.stringify(data.players)} players={data.players} onDone={() => void reload()} />
      <HouseCard key={JSON.stringify(data.house)} house={data.house} onDone={() => void reload()} />
      {league === 'NFL'
        ? <FieldCard rules={data.rules} teams={data.teams.filter(t => t.league === 'NFL')} onDone={() => void reload()} />
        : <CfbFieldCard teams={data.teams.filter(t => t.league === 'CFB')} onDone={() => void reload()} />}
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>{LEAGUE_NAMES[league]} results</h2>
        <p className={styles.hint}>
          The sync sets these automatically. Change them only if the data gets something wrong. When a team is
          knocked out or wins it all it pays out right away, and that can&apos;t be undone. Use the NFL / College
          switch at the top to manage the other league.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.left}>Team</th>
                <th className={styles.left}>Status</th>
                {LEVEL_LABELS[league].map(l => <th key={l}>{l.replace(/^(Make|Win) /, '')}</th>)}
                <th>Knocked out</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.teams.filter(t => t.league === league).map(t => (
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
      <h2 className={styles.cardTitle}>Data sync</h2>
      <p className={styles.muted}>
        Teams, records, seeds and playoff results update whenever someone opens the game and the data is over 10
        minutes old. NFL data comes from nflverse and is updated shortly after games end; college data comes from
        CollegeFootballData.com and is checked about once an hour.
      </p>
      <p className={styles.hint}>Last sync: {shortTime(rules.lastSyncAt)}. {rules.lastSyncMessage}</p>
      {msg && <p className={styles.success}>{msg}</p>}
      {err && <p className={styles.error}>{err}</p>}
      <button type="button" className={styles.btnPrimary} disabled={busy} onClick={() => void sync()}>
        {busy ? 'Syncing...' : 'Sync now'}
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
            Not set yet. The sync sets it automatically once all six Wild Card games are scheduled. Teams marked as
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

/** College Football Playoff field: the 12 teams and their seeds, with tools to add or remove teams by hand. */
function CfbFieldCard({ teams, onDone }: { teams: TeamRow[]; onDone: () => void }) {
  const [fbs, setFbs] = useState<FbsTeam[] | null>(null);
  const [espnId, setEspnId] = useState('');
  const [seed, setSeed] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const used = new Set(teams.map(t => t.seed));
  const freeSeeds = Array.from({ length: 12 }, (_, i) => i + 1).filter(n => !used.has(n));
  const sorted = [...teams].sort((a, b) => (a.seed ?? 99) - (b.seed ?? 99));

  async function loadFbs() {
    setErr('');
    try { setFbs(await playoffsApi.fbsTeams()); } catch (e) { setErr(e instanceof Error ? e.message : 'Could not load teams.'); }
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await playoffsApi.addCfbTeam(Number(espnId), Number(seed));
      setEspnId('');
      setSeed('');
      onDone();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Could not add the team.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    setErr('');
    try { await playoffsApi.removeCfbTeam(id); onDone(); } catch (e) { setErr(e instanceof Error ? e.message : 'Could not remove the team.'); }
  }

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>College Football Playoff field ({teams.length} of 12)</h2>
      <p className={styles.muted}>
        The sync adds all 12 teams with their seeds once the bracket is published. You can also add teams by hand, for example right after Selection Sunday. Seeds 1 to 4
        get a first-round bye.
      </p>
      {sorted.length > 0 && (
        <ul className={styles.list}>
          {sorted.map(t => (
            <li key={t.id}>
              Seed {t.seed ?? '-'}: {t.name}{' '}
              {t.settledValue === null && (
                <button type="button" className={styles.btnSmall} onClick={() => void remove(t.id)}>Remove</button>
              )}
            </li>
          ))}
        </ul>
      )}
      {err && <p className={styles.error}>{err}</p>}
      {teams.length < 12 && (fbs === null ? (
        <button type="button" className={styles.btnSecondary} onClick={() => void loadFbs()}>Add a team by hand</button>
      ) : (
        <form className={styles.form} onSubmit={add}>
          <div className={styles.formRow2}>
            <label className={styles.field}>
              <span>Team</span>
              <select value={espnId} onChange={e => setEspnId(e.target.value)} required>
                <option value="">Choose a team</option>
                {fbs.map(t => <option key={t.espnId} value={t.espnId}>{t.displayName}</option>)}
              </select>
            </label>
            <label className={styles.field}>
              <span>Seed</span>
              <select value={seed} onChange={e => setSeed(e.target.value)} required>
                <option value="">Seed</option>
                {freeSeeds.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          </div>
          <button type="submit" className={styles.btnPrimary} disabled={busy || !espnId || !seed}>
            {busy ? 'Adding...' : 'Add to the field'}
          </button>
        </form>
      ))}
    </section>
  );
}

/** How many players there are, and the limit that closes sign-up (keeps hosting costs predictable). */
function PlayersCard({ players, onDone }: { players: AdminView['players']; onDone: () => void }) {
  const [max, setMax] = useState(String(players.maxPlayers));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const full = players.count >= players.maxPlayers;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(''); setErr('');
    try {
      await playoffsApi.updateSettings({ maxPlayers: Number(max) });
      setMsg('Player limit saved.');
      onDone();
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'That didn’t work.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Players</h2>
      <p className={styles.muted}>
        Sign-up closes once there are this many players, so a rush of new people can&apos;t run up the hosting bill.
        Existing players aren&apos;t affected, and you can always sign up yourself. Raise it whenever you&apos;re
        comfortable with the cost.
      </p>
      <div className={styles.stats}>
        <div className={styles.stat}><span className={styles.statLabel}>Players</span><span className={styles.statValue}>{pts(players.count)}</span></div>
        <div className={styles.stat}><span className={styles.statLabel}>Limit</span><span className={styles.statValue}>{pts(players.maxPlayers)}</span></div>
        <div className={styles.stat}><span className={styles.statLabel}>Sign-up</span><span className={styles.statValue}>{full ? 'Closed (full)' : 'Open'}</span></div>
      </div>
      <form className={styles.form} onSubmit={save}>
        <div className={styles.formGrid}>
          <label className={styles.field}><span>Maximum players</span>
            <input type="number" min={1} value={max} onChange={e => setMax(e.target.value)} /></label>
        </div>
        {msg && <p className={styles.success}>{msg}</p>}
        {err && <p className={styles.error}>{err}</p>}
        <div className={styles.modalButtons}>
          <button className={styles.btnPrimary} type="submit" disabled={busy || !max || Number(max) < 1}>Save player limit</button>
        </div>
      </form>
    </section>
  );
}

/**
 * The House: an automatic market maker that keeps a bid and an offer around each
 * team's expected value, so players always have someone to trade with.
 */
function HouseCard({ house, onDone }: { house: HouseView; onDone: () => void }) {
  const [form, setForm] = useState({
    enabled: house.enabled,
    spread: String(house.spreadPercent),
    min: String(house.minShares),
    max: String(house.maxShares),
    limit: String(house.maxPosition),
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const num = (k: 'spread' | 'min' | 'max' | 'limit') => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  async function run(fn: () => Promise<unknown>, done: string) {
    setBusy(true);
    setMsg('');
    setErr('');
    try {
      await fn();
      setMsg(done);
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'That didn\u2019t work.');
    } finally {
      setBusy(false);
    }
  }

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    void run(() => playoffsApi.updateSettings({
      houseEnabled: form.enabled,
      houseSpreadPercent: Number(form.spread),
      houseMinShares: Number(form.min),
      houseMaxShares: Number(form.max),
      houseMaxPosition: Number(form.limit),
    }), 'House settings saved and quotes updated.');
  };

  const profit = house.points === null || house.estimatedValue === null ? null : house.estimatedValue - house.bankroll;

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>The House (automatic market maker)</h2>
      <p className={styles.muted}>
        The House keeps a bid below and an offer above each team&apos;s expected value, each for a random number of
        shares, so players always have someone to trade with. It leans its prices against what it already holds and
        stops adding to a team at the position limit. Players don&apos;t see who they trade with, and the House never
        appears on leaderboards or in player search. It updates when people use the game, at most every 30 seconds.
      </p>
      <div className={styles.stats}>
        <div className={styles.stat}><span className={styles.statLabel}>Open quotes</span><span className={styles.statValue}>{house.openQuotes}</span></div>
        <div className={styles.stat}><span className={styles.statLabel}>Teams held</span><span className={styles.statValue}>{house.teamsHeld}</span></div>
        <div className={styles.stat}><span className={styles.statLabel}>Points</span><span className={styles.statValue}>{pts(house.points)}</span></div>
        <div className={styles.stat}><span className={styles.statLabel}>Up or down</span><span className={styles.statValue}>{profit === null ? '-' : (profit > 0 ? '+' : '') + pts(profit)}</span></div>
      </div>
      <form className={styles.form} onSubmit={save}>
        <label className={styles.checkRow}>
          <input type="checkbox" checked={form.enabled} onChange={e => setForm(f => ({ ...f, enabled: e.target.checked }))} />
          <span>House is trading</span>
        </label>
        <div className={styles.formGrid}>
          <label className={styles.field}><span>Spread (%)</span>
            <input type="number" min={1} value={form.spread} onChange={num('spread')} /></label>
          <label className={styles.field}><span>Smallest quote (shares)</span>
            <input type="number" min={1} value={form.min} onChange={num('min')} /></label>
          <label className={styles.field}><span>Largest quote (shares)</span>
            <input type="number" min={1} value={form.max} onChange={num('max')} /></label>
          <label className={styles.field}><span>Most shares held per team</span>
            <input type="number" min={1} value={form.limit} onChange={num('limit')} /></label>
        </div>
        <p className={styles.hint}>
          Spread is the full gap around expected value: 8% means a bid 4% under and an offer 4% over. A wider spread
          protects the House; a tighter one makes trading cheaper for players. The House started with
          {' '}{pts(house.bankroll)} points.
        </p>
        {msg && <p className={styles.success}>{msg}</p>}
        {err && <p className={styles.error}>{err}</p>}
        <div className={styles.modalButtons}>
          <button className={styles.btnPrimary} type="submit" disabled={busy}>Save House settings</button>
          <button type="button" className={styles.btnSecondary} disabled={busy}
            onClick={() => void run(() => playoffsApi.refreshHouse(), 'House quotes updated.')}>
            Update quotes now
          </button>
        </div>
      </form>
    </section>
  );
}

/** Players' feedback, newest first. Only commissioners see this. */
function FeedbackInbox() {
  const { data, error, reload } = usePlayoffsData<FeedbackItem[]>(playoffsApi.feedbackInbox, 60_000);
  const [showHandled, setShowHandled] = useState(false);
  const [actionError, setActionError] = useState('');

  if (!data) return error ? <p className={styles.error}>{error}</p> : null;
  const open = data.filter(f => !f.handled);
  const shown = showHandled ? data : open;

  async function act(fn: () => Promise<unknown>) {
    setActionError('');
    try {
      await fn();
      void reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'That didn’t work.');
    }
  }

  return (
    <section className={styles.card}>
      <div className={styles.pageHead}>
        <h2 className={styles.cardTitle}>Feedback inbox</h2>
        <span className={open.length > 0 ? styles.badgeWarn : styles.badge}>{open.length} new</span>
      </div>
      <label className={styles.checkRow}>
        <input type="checkbox" checked={showHandled} onChange={e => setShowHandled(e.target.checked)} />
        <span>Show handled ({data.length - open.length})</span>
      </label>
      {actionError && <p className={styles.error}>{actionError}</p>}
      {shown.length === 0 ? <p className={styles.muted}>{data.length === 0 ? 'No feedback yet.' : 'Nothing new.'}</p> : (
        <ul className={styles.feedbackList}>
          {shown.map(f => (
            <li key={f.id} className={f.handled ? styles.feedbackHandled : undefined}>
              <div className={styles.feedbackMeta}>
                <strong>{f.playerName}</strong>
                <span>{f.playerEmail}</span>
                <span>{shortTime(f.sentAt)}</span>
              </div>
              <p className={styles.feedbackText}>{f.message}</p>
              <div className={styles.modalButtons}>
                <button type="button" className={styles.btnSmall}
                  onClick={() => void act(() => playoffsApi.setFeedbackHandled(f.id, !f.handled))}>
                  {f.handled ? 'Mark as new' : 'Mark handled'}
                </button>
                <button type="button" className={styles.btnSmall}
                  onClick={() => void act(() => playoffsApi.deleteFeedback(f.id))}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
