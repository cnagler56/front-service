'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePlayoffsAuth } from './PlayoffsAuthContext';
import { useLeague } from './LeagueContext';
import { LEAGUE_NAMES } from './format';
import type { League } from './playoffsApi';
import styles from './playoffs.module.css';

const NAV = [
  { href: '/playoffs', label: 'Market' },
  { href: '/playoffs/portfolio', label: 'Portfolio' },
  { href: '/playoffs/leaderboard', label: 'Leaderboard' },
  { href: '/playoffs/scores', label: 'Scores' },
  { href: '/playoffs/rules', label: 'Rules' },
];

/** Standalone header for the playoffs section, in place of the Just4Ag header and menu. */
export default function PlayoffsHeader() {
  const { player, signOut } = usePlayoffsAuth();
  const { league, setLeague } = useLeague();
  const path = usePathname();
  const links = player?.admin ? [...NAV, { href: '/playoffs/admin', label: 'Commissioner' }] : NAV;
  // The team page is part of the market.
  const active = (href: string) => href === '/playoffs'
    ? path === '/playoffs' || path.startsWith('/playoffs/team')
    : path.startsWith(href);

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/playoffs" className={styles.brand}>{player ? LEAGUE_NAMES[league] : 'Playoffs'}</Link>
        <div className={styles.headerRight}>
          {player && (
            <>
              <span className={styles.signedInAs}>{player.displayName}</span>
              <button type="button" className={styles.headerBtn} onClick={() => void signOut()}>
                Sign out
              </button>
            </>
          )}
          {/* /home is under a different root layout, so Next does a full page load here. */}
          <Link href="/home" className={styles.headerLink}>Back to Just4Ag</Link>
        </div>
      </div>
      {player && (
        <nav className={styles.nav}>
          <div className={styles.navInner}>
            {links.map(l => (
              <Link key={l.href} href={l.href} className={active(l.href) ? styles.navLinkActive : styles.navLink}>
                {l.label}
              </Link>
            ))}
            {/* One points balance across both; this only switches what's shown. */}
            <div className={styles.leagueSwitch} role="group" aria-label="Which playoffs">
              {(['NFL', 'CFB'] as League[]).map(l => (
                <button key={l} type="button" aria-pressed={league === l}
                  className={league === l ? styles.leagueOn : styles.leagueOff} onClick={() => setLeague(l)}>
                  {l === 'NFL' ? 'NFL' : 'College'}
                </button>
              ))}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
