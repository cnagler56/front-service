import type { TeamRow } from './playoffsApi';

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
    case 'IN_PLAYOFFS':
      if (t.wonConference) return 'In Super Bowl';
      if (t.wonDivisional) return 'In Conference final';
      if (t.wonWildCard) return 'In Divisional round';
      return 'In Wild Card round';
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

/** Footnote naming where expected values come from, e.g. "DraftKings odds on ESPN, updated Dec 1, 8:12 PM". */
export function oddsNote(source: string | null, updatedAt: string | null): string {
  if (!updatedAt) return 'Betting odds haven’t loaded yet.';
  return `${source || 'Sportsbook'} odds on ESPN, updated ${shortTime(updatedAt)}`;
}

export function isClosed(t: TeamRow): boolean {
  return t.settledValue !== null;
}

export function shortTime(iso: string | null | undefined): string {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}
