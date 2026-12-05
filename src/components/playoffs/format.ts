import type { League, TeamRow } from './playoffsApi';

/** What each payout level is called in each league. Index 0 = make the playoffs, 4 = win it all. */
export const LEVEL_LABELS: Record<League, string[]> = {
  NFL: ['Make playoffs', 'Win Wild Card', 'Win Divisional', 'Win Conference', 'Win Super Bowl'],
  CFB: ['Make playoff', 'Win First Round', 'Win Quarterfinal', 'Win Semifinal', 'Win Championship'],
};

/**
 * One color per payout level (make the playoffs ... win it all): an ordinal
 * orange ramp, light to dark, checked for even steps and contrast. Used
 * wherever a share's value is split up by level.
 */
export const LEVEL_COLORS = ['#f5a06a', '#ee7c3c', '#d8601b', '#b04a10', '#83360a'];

/** The rounds a team plays in, in order (it's in round i after reaching level i). */
const ROUNDS: Record<League, string[]> = {
  NFL: ['Wild Card round', 'Divisional round', 'Conference final', 'Super Bowl'],
  CFB: ['First Round', 'Quarterfinal', 'Semifinal', 'Championship'],
};

export const LEAGUE_NAMES: Record<League, string> = {
  NFL: 'NFL Playoffs',
  CFB: 'College Football Playoff',
};

/** 12345 -> "12,345". */
export function pts(n: number | null | undefined): string {
  if (n === null || n === undefined) return '-';
  return n.toLocaleString('en-US');
}

/** Like pts, but always shows the sign: "+400", "-1,200", "0". */
export function signedPts(n: number): string {
  if (n > 0) return `+${pts(n)}`;
  return pts(n);
}

/** A position as words: "Long 20", "Short 5", "None". */
export function positionLabel(q: number): string {
  if (q > 0) return `Long ${pts(q)}`;
  if (q < 0) return `Short ${pts(-q)}`;
  return 'None';
}

/** How far a team has got, in plain words. */
export function teamStatus(t: TeamRow): string {
  switch (t.status) {
    case 'CHAMPION':
      return `Champion, paid ${pts(t.settledValue)}`;
    case 'MISSED_PLAYOFFS':
      return 'Missed playoffs, paid 0';
    case 'ELIMINATED':
      return `Out, paid ${pts(t.settledValue ?? t.earned)}`;
    case 'IN_PLAYOFFS': {
      const rounds = ROUNDS[t.league] ?? ROUNDS.NFL;
      if (t.wonConference) return `In ${rounds[3]}`;
      if (t.wonDivisional) return `In ${rounds[2]}`;
      if (t.wonWildCard) return `In ${rounds[1]}`;
      return `In ${rounds[0]}`;
    }
    default:
      return 'Regular season';
  }
}

/** 0.375 -> "37.5%", 0.999 -> "99.9%", null -> "-". Tiny non-zero chances show as "<0.1%". */
export function pct(p: number | null | undefined): string {
  if (p === null || p === undefined) return '-';
  if (p > 0 && p < 0.001) return '<0.1%';
  return `${(p * 100).toFixed(1)}%`;
}

/** Footnote naming where expected values come from, e.g. "Our power ratings, updated Dec 1, 8:12 PM". */
export function oddsNote(source: string | null, updatedAt: string | null): string {
  if (!updatedAt) return 'Expected values haven’t loaded yet';
  return `${source || 'Our power ratings'}, updated ${shortTime(updatedAt)}`;
}

export function isClosed(t: TeamRow): boolean {
  return t.settledValue !== null;
}

export function shortTime(iso: string | null | undefined): string {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}
