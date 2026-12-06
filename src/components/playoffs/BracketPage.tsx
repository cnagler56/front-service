'use client';

import { useState } from 'react';
import Link from 'next/link';
import { League, playoffsApi, Rules, TeamRow } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import { useLeague } from './LeagueContext';
import { isClosed, LEVEL_COLORS, LEVEL_LABELS, oddsNote, pct, pts, teamStatus } from './format';
import styles from './playoffs.module.css';

/*
 * The playoff bracket, each team shaded by its expected value (EV), and below
 * it where each team's EV comes from, round by round. Uses the same market
 * data as the Market page, so it needs nothing extra from the server.
 */

/** Sequential blue, light to dark: a team's EV. Light steps get dark text, dark steps white. */
const EV_STEPS = ['#cce3fd', '#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac', '#0e3d7e'];
const FIRST_WHITE_TEXT = 4;

type Slot = { team: TeamRow | null; placeholder?: string };
type Game = Slot[];
type Column = { title: string; games: Game[]; note?: string };
type Hover = { team: TeamRow; x: number; y: number } | null;

function chances(t: TeamRow): (number | null)[] {
  return [t.chancePlayoffs, t.chanceWildCard, t.chanceDivisional, t.chanceConference, t.chanceSuperBowl];
}

function payouts(r: Rules): number[] {
  return [r.payoutPlayoffs, r.payoutWildCard, r.payoutDivisional, r.payoutConference, r.payoutSuperBowl];
}

function bySeed(a: TeamRow, b: TeamRow) {
  return (a.seed ?? 99) - (b.seed ?? 99);
}

const slot = (team: TeamRow | null | undefined, placeholder = 'To be decided'): Slot => ({ team: team ?? null, placeholder });

/** The team in a game that won the given round, if it's been played. */
function winner(teams: (TeamRow | undefined)[], won: (t: TeamRow) => boolean): TeamRow | undefined {
  return teams.find(t => t && won(t));
}

/** Pads a list of teams to n slots. */
function fill(teams: TeamRow[], n: number, placeholder?: string): Slot[] {
  return Array.from({ length: n }, (_, i) => slot(teams[i], placeholder));
}

/** The Wild Card games in bracket order, top to bottom: the 1 seed's bye, then 4-5, 3-6, 2-7. */
const NFL_WILD_CARD: [number, number][] = [[4, 5], [3, 6], [2, 7]];

/**
 * Where each Wild Card winner plays in the Divisional round. The NFL reseeds:
 * the 1 seed plays the lowest seed left (the highest seed number), and the
 * other two winners play each other. So the 2 and 3 seeds can never meet the
 * 1 seed before the conference final. A winner goes in the 1 seed's game once
 * it's certain to be the lowest seed left, in the other game once it's certain
 * not to be, and stays undecided while that depends on games not played yet.
 */
function divisionalPlacement(results: (number | null)[]): { vsTop: number | null; other: number[]; pending: number[] } {
  // For each game: the seeds that could still come out of it.
  const possible = NFL_WILD_CARD.map(([a, b], i) => (results[i] !== null ? [results[i] as number] : [a, b]));
  let vsTop: number | null = null;
  const other: number[] = [];
  const pending: number[] = [];
  results.forEach((w, i) => {
    if (w === null) return;
    const rest = possible.filter((_, j) => j !== i);
    if (rest.every(p => Math.max(...p) < w)) vsTop = w;
    else if (rest.some(p => Math.min(...p) > w)) other.push(w);
    else pending.push(w);
  });
  return { vsTop, other: other.sort((a, b) => a - b), pending: pending.sort((a, b) => a - b) };
}

/**
 * One NFL conference: Wild Card (the 1 seed has a bye), Divisional (the 1 seed
 * plays the lowest seed left), Conference final.
 */
function nflSide(teams: TeamRow[]): Column[] {
  const seed = (n: number) => teams.find(t => t.seed === n);
  const wcGames = NFL_WILD_CARD.map(([a, b]) => [seed(a), seed(b)]);
  const results = wcGames.map(g => winner(g, t => t.wonWildCard)?.seed ?? null);
  const top = seed(1);
  const place = divisionalPlacement(results);
  const div: Game[] = [
    [slot(top), slot(place.vsTop === null ? undefined : seed(place.vsTop), 'Lowest seed left')],
    fill(place.other.map(seed).filter((t): t is TeamRow => !!t), 2),
  ];
  const pending = place.pending.map(seed).filter((t): t is TeamRow => !!t);

  const confTeams = teams.filter(t => t.wonDivisional).sort(bySeed);
  return [
    {
      title: 'Wild Card',
      games: [[slot(top, 'Bye')], ...wcGames.map(g => g.map(t => slot(t)))],
    },
    {
      title: 'Divisional',
      games: div,
      note: pending.length > 0
        ? `Also through: ${pending.map(t => t.abbreviation).join(', ')}. Who they play depends on the games left.`
        : undefined,
    },
    { title: 'Conference', games: [fill(confTeams, 2)] },
  ];
}

/**
 * One half of the 12-team College Football Playoff. Seeds 1 to 4 have byes and
 * meet the First Round winners in fixed Quarterfinals; there's no reseeding.
 */
function cfbSide(teams: TeamRow[], half: 'left' | 'right'): Column[] {
  const seed = (n: number) => teams.find(t => t.seed === n);
  // Each quarterfinal: [bye seed, first-round pair].
  const plan: [number, [number, number]][] = half === 'left'
    ? [[1, [8, 9]], [4, [5, 12]]]
    : [[2, [7, 10]], [3, [6, 11]]];
  const firstRound = plan.map(([, [a, b]]) => [seed(a), seed(b)]);
  const quarters = plan.map(([bye], i) => {
    const w = winner(firstRound[i], t => t.wonWildCard);
    return [slot(seed(bye)), slot(w, `Winner ${plan[i][1][0]} / ${plan[i][1][1]}`)];
  });
  const halfSeeds = new Set(plan.flatMap(([bye, [a, b]]) => [bye, a, b]));
  const semi = teams.filter(t => t.seed !== null && halfSeeds.has(t.seed) && t.wonDivisional).sort(bySeed);
  return [
    { title: 'First Round', games: firstRound.map(g => g.map(t => slot(t))) },
    { title: 'Quarterfinal', games: quarters },
    { title: 'Semifinal', games: [fill(semi, 2)] },
  ];
}

export default function BracketPage() {
  const { data, error } = usePlayoffsData(playoffsApi.market, 30_000);
  const { league } = useLeague();
  const [hover, setHover] = useState<Hover>(null);

  if (!data) {
    return error ? <p className={styles.error}>{error}</p> : <p className={styles.muted}>Loading the bracket...</p>;
  }

  const teams = data.teams.filter(t => t.league === league);
  const rules = data.rules;
  const maxEv = Math.max(1, ...teams.map(t => t.expectedValue ?? 0));

  if (teams.length === 0) {
    return (
      <div className={styles.page}>
        <h1 className={styles.pageTitle}>{league === 'NFL' ? 'NFL Bracket' : 'College Bracket'}</h1>
        <p className={styles.hintBox}>
          {league === 'NFL'
            ? 'No teams yet.'
            : 'The College Football Playoff field isn’t set yet. The bracket appears here once the 12 teams are announced.'}
        </p>
      </div>
    );
  }

  let left: Column[], right: Column[], finalTitle: string, sides: [string, string];
  if (league === 'NFL') {
    const afc = teams.filter(t => t.conference === 'AFC');
    const nfc = teams.filter(t => t.conference === 'NFC');
    left = nflSide(afc);
    right = nflSide(nfc);
    finalTitle = 'Super Bowl winner';
    sides = ['AFC', 'NFC'];
  } else {
    left = cfbSide(teams, 'left');
    right = cfbSide(teams, 'right');
    finalTitle = 'National champion';
    sides = ['', ''];
  }
  const champion = teams.find(t => t.wonSuperBowl);
  const inBracket = new Set(
    [...left, ...right].flatMap(c => c.games.flat()).map(s => s.team?.id).filter((id): id is number => id !== undefined),
  );
  const outside = teams.filter(t => !inBracket.has(t.id)).sort((a, b) => (b.expectedValue ?? 0) - (a.expectedValue ?? 0));

  const tile = (s: Slot, key: string) => (
    <TeamTile key={key} slot={s} maxEv={maxEv} onHover={setHover} />
  );

  return (
    <div className={styles.page}>
      <div className={styles.marketHead}>
        <h1 className={styles.pageTitle}>{league === 'NFL' ? 'NFL Bracket' : 'College Bracket'}</h1>
        {!rules.fieldSet && league === 'NFL' && <span className={styles.badgeWarn}>If the season ended today</span>}
      </div>
      <p className={styles.hintTight}>
        Each team is shaded by its expected value: what one share is worth on average, going by our model. Darker
        teams are worth more. Point at a team for its chance of reaching each round, or click it to trade.
      </p>

      {teams.some(t => t.expectedValue !== null)
        ? <EvLegend maxEv={maxEv} />
        : <p className={styles.hintBox}>Expected values haven&apos;t been worked out for these teams yet, so they&apos;re shown in gray.</p>}

      <section className={styles.bracketCard} aria-label="Playoff bracket">
        <div className={styles.bracket}>
          {left.map((c, i) => (
            <BracketColumn key={`l${i}`} column={c} side={sides[0]} render={tile} />
          ))}
          <div className={styles.bracketFinal}>
            <h3 className={styles.bracketColTitle}>{finalTitle}</h3>
            {/* Just the winner: the two teams in the final are the conference (or semifinal) winners beside it. */}
            <div className={styles.bracketGame}>
              {tile(slot(champion), 'champion')}
            </div>
          </div>
          {[...right].reverse().map((c, i) => (
            <BracketColumn key={`r${i}`} column={c} side={sides[1]} render={tile} />
          ))}
        </div>
      </section>

      {outside.length > 0 && (
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>{rules.fieldSet ? 'Not in the playoffs' : 'Outside the field right now'}</h2>
          <div className={styles.outsideGrid}>
            {outside.map(t => tile(slot(t), `o${t.id}`))}
          </div>
        </section>
      )}

      <ValueBreakdown teams={teams} league={league} rules={rules} onHover={setHover} />

      <p className={styles.hintTight}>
        {oddsNote(data.odds.source, data.odds.updatedAt)}.{' '}
        <Link href="/teamexchange/rules#expected-value">How expected value is worked out</Link>
      </p>

      {hover && <TeamTooltip hover={hover} league={league} rules={rules} />}
    </div>
  );
}

function BracketColumn({ column, side, render }: {
  column: Column;
  side: string;
  render: (s: Slot, key: string) => React.ReactNode;
}) {
  return (
    <div className={styles.bracketCol}>
      <h3 className={styles.bracketColTitle}>{side ? `${side} ${column.title}` : column.title}</h3>
      <div className={styles.bracketGames}>
        {column.games.map((g, i) => (
          <div key={i} className={styles.bracketGame}>
            {g.map((s, j) => render(s, `${i}-${j}`))}
          </div>
        ))}
      </div>
      {column.note && <p className={styles.bracketNote}>{column.note}</p>}
    </div>
  );
}

function evStep(ev: number | null, maxEv: number): number | null {
  if (ev === null) return null;
  return Math.min(EV_STEPS.length - 1, Math.floor((ev / maxEv) * EV_STEPS.length));
}

function TeamTile({ slot: s, maxEv, onHover }: { slot: Slot; maxEv: number; onHover: (h: Hover) => void }) {
  const t = s.team;
  if (!t) return <div className={styles.tileEmpty}>{s.placeholder}</div>;
  const step = evStep(t.expectedValue, maxEv);
  const out = t.status === 'ELIMINATED' || t.status === 'MISSED_PLAYOFFS';
  const style = step === null
    ? undefined
    : { background: EV_STEPS[step], color: step >= FIRST_WHITE_TEXT ? '#ffffff' : 'var(--pf-text)' };
  const show = (e: React.MouseEvent | React.FocusEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    onHover({ team: t, x: r.left + r.width / 2, y: r.bottom });
  };
  return (
    <Link
      href={`/teamexchange/team?id=${t.id}`}
      className={`${styles.tile} ${out ? styles.tileOut : ''} ${t.wonSuperBowl ? styles.tileChampion : ''}`}
      style={style}
      onMouseEnter={show}
      onFocus={show}
      onMouseLeave={() => onHover(null)}
      onBlur={() => onHover(null)}
      aria-label={`${t.name}, seed ${t.seed ?? 'none'}, expected value ${pts(t.expectedValue)}`}
    >
      <span className={styles.tileSeed}>{t.seed ?? ''}</span>
      <span className={styles.tileName}>{t.abbreviation}</span>
      <span className={styles.tileEv}>{out ? (t.status === 'MISSED_PLAYOFFS' ? 'Missed' : 'Out') : pts(t.expectedValue)}</span>
    </Link>
  );
}

function EvLegend({ maxEv }: { maxEv: number }) {
  const per = maxEv / EV_STEPS.length;
  return (
    <div className={styles.evLegend} aria-label="Color key for expected value">
      <span className={styles.evLegendLabel}>Expected value of one share</span>
      <div className={styles.evLegendSteps}>
        {EV_STEPS.map((c, i) => (
          <div key={c} className={styles.evLegendStep}>
            <span className={styles.evLegendSwatch} style={{ background: c }} />
            <span className={styles.evLegendText}>
              {i === EV_STEPS.length - 1 ? `${pts(Math.round(per * i))}+` : `${pts(Math.round(per * i))}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Each team's EV split into what each level adds: the level's points times the chance of reaching it. */
function ValueBreakdown({ teams, league, rules, onHover }: {
  teams: TeamRow[];
  league: League;
  rules: Rules;
  onHover: (h: Hover) => void;
}) {
  const pay = payouts(rules);
  const labels = LEVEL_LABELS[league];
  const groups = league === 'NFL'
    ? ['AFC', 'NFC'].map(c => ({ name: c, teams: teams.filter(t => t.conference === c) }))
    : [{ name: '', teams }];

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Where each team&apos;s value comes from</h2>
      <p className={styles.hintTight}>
        A share&apos;s expected value is the points for each level times the chance of reaching it, added up. Each bar
        shows those pieces; a full-width bar would be {pts(rules.maxValue)}, a champion&apos;s total.
      </p>
      <div className={styles.levelLegend}>
        {labels.map((l, i) => (
          <span key={l} className={styles.levelLegendItem}>
            <span className={styles.levelSwatch} style={{ background: LEVEL_COLORS[i] }} />
            {l} ({pts(pay[i])})
          </span>
        ))}
      </div>
      <div className={league === 'NFL' ? styles.boardGrid : undefined}>
        {groups.map(g => (
          <div key={g.name || 'all'} className={styles.breakdownGroup}>
            {g.name && <h3 className={styles.boardTitle}>{g.name}</h3>}
            {[...g.teams]
              .sort((a, b) => (b.expectedValue ?? 0) - (a.expectedValue ?? 0))
              .map(t => {
                const c = chances(t);
                const parts = isClosed(t) || c.some(x => x === null)
                  ? null
                  : c.map((p, i) => (p ?? 0) * pay[i]);
                const show = (e: React.MouseEvent | React.FocusEvent) => {
                  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  onHover({ team: t, x: r.left + Math.min(r.width / 2, 220), y: r.bottom });
                };
                return (
                  <Link
                    key={t.id}
                    href={`/teamexchange/team?id=${t.id}`}
                    className={styles.breakdownRow}
                    onMouseEnter={show}
                    onFocus={show}
                    onMouseLeave={() => onHover(null)}
                    onBlur={() => onHover(null)}
                  >
                    <span className={styles.breakdownName}>
                      <span className={styles.tileSeed}>{t.seed ?? ''}</span> {t.abbreviation}
                    </span>
                    <span className={styles.breakdownTrack}>
                      {parts
                        // Pieces under a quarter of a percent of the bar are too thin to see and just add slivers.
                        ? parts.map((v, i) => v / rules.maxValue >= 0.0025 && (
                            <span
                              key={i}
                              className={styles.breakdownPart}
                              style={{ width: `${(v / rules.maxValue) * 100}%`, background: LEVEL_COLORS[i] }}
                            />
                          ))
                        : <span className={styles.breakdownNote}>{teamStatus(t)}</span>}
                    </span>
                    <span className={styles.breakdownEv}>{pts(t.expectedValue)}</span>
                  </Link>
                );
              })}
          </div>
        ))}
      </div>
    </section>
  );
}

function TeamTooltip({ hover, league, rules }: { hover: NonNullable<Hover>; league: League; rules: Rules }) {
  const t = hover.team;
  const c = chances(t);
  const pay = payouts(rules);
  const labels = LEVEL_LABELS[league];
  // Keep it on screen: flip above the tile near the bottom, clamp at the sides.
  const width = 260;
  const left = Math.max(8, Math.min(hover.x - width / 2, (typeof window === 'undefined' ? 1200 : window.innerWidth) - width - 8));
  const nearBottom = typeof window !== 'undefined' && hover.y > window.innerHeight - 260;
  const style: React.CSSProperties = nearBottom
    ? { left, bottom: window.innerHeight - hover.y + 48, width }
    : { left, top: hover.y + 6, width };
  return (
    <div className={styles.tooltip} style={style} role="tooltip">
      <p className={styles.tooltipTitle}>{t.name}</p>
      <p className={styles.tooltipSub}>
        {t.seed ? `Seed ${t.seed}, ` : ''}{t.record} &middot; {teamStatus(t)}
      </p>
      {!isClosed(t) && (
        <table className={styles.tooltipTable}>
          <thead>
            <tr><th className={styles.left}>Level</th><th>Chance</th><th>Adds</th></tr>
          </thead>
          <tbody>
            {labels.map((l, i) => (
              <tr key={l}>
                <td className={styles.left}>{l}</td>
                <td>{pct(c[i])}</td>
                <td>{c[i] === null ? '-' : pts(Math.round((c[i] ?? 0) * pay[i]))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className={styles.tooltipEv}>
        Expected value {pts(t.expectedValue)}
        {!isClosed(t) && <> &middot; Bid {pts(t.bestBid)} &middot; Offer {pts(t.bestAsk)}</>}
      </p>
    </div>
  );
}
