'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePlayoffsAuth } from './PlayoffsAuthContext';
import { useLeague } from './LeagueContext';
import type { League } from './playoffsApi';
import styles from './playoffs.module.css';

const NAV = [
  { href: '/gridironexchange', label: 'Market' },
  { href: '/gridironexchange/portfolio', label: 'Portfolio' },
  { href: '/gridironexchange/leaderboard', label: 'Leaderboard' },
  { href: '/gridironexchange/scores', label: 'Scores' },
  { href: '/gridironexchange/rules', label: 'Rules' },
  { href: '/gridironexchange/feedback', label: 'Feedback' },
];

/** Standalone header for the playoffs section, in place of the Just4Ag header and menu. */
export default function PlayoffsHeader() {
  const { player, signOut } = usePlayoffsAuth();
  const { league, setLeague } = useLeague();
  const path = usePathname();
  const links = player?.admin ? [...NAV, { href: '/gridironexchange/admin', label: 'Commissioner' }] : NAV;
  // The team page is part of the market.
  const active = (href: string) => href === '/gridironexchange'
    ? path === '/gridironexchange' || path.startsWith('/gridironexchange/team')
    : path.startsWith(href);

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/gridironexchange" className={styles.brand}>Gridiron Exchange</Link>
        <div className={styles.headerRight}>
          {player && (
            <>
              <span className={styles.signedInAs}>{player.displayName}</span>
              <button type="button" className={styles.headerBtn} onClick={() => void signOut()}>
                Sign out
              </button>
              {/* One points balance across both; this only switches what's shown. */}
              <div className={styles.leagueSwitch} role="group" aria-label="Which playoffs">
                {(['NFL', 'CFB'] as League[]).map(l => (
                  <button key={l} type="button" aria-pressed={league === l}
                    className={league === l ? styles.leagueOn : styles.leagueOff} onClick={() => setLeague(l)}>
                    {l === 'NFL' ? 'NFL' : 'College'}
                  </button>
                ))}
              </div>
            </>
          )}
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
          </div>
        </nav>
      )}
    </header>
  );
}
