'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePlayoffsAuth } from './PlayoffsAuthContext';
import { useLeague } from './LeagueContext';
import { useUnreadCount } from './useUnreadCount';
import type { League } from './playoffsApi';
import styles from './playoffs.module.css';

const NAV = [
  { href: '/teamexchange', label: 'Market' },
  { href: '/teamexchange/bracket', label: 'Bracket' },
  { href: '/teamexchange/portfolio', label: 'Portfolio' },
  { href: '/teamexchange/leaderboard', label: 'Leaderboard' },
  { href: '/teamexchange/direct', label: 'Direct Offers' },
  { href: '/teamexchange/scores', label: 'Scores' },
  { href: '/teamexchange/notifications', label: 'My Notifications' },
  { href: '/teamexchange/rules', label: 'Rules' },
  { href: '/teamexchange/feedback', label: 'Feedback' },
];

/** Standalone header for the playoffs section, in place of the Just4Ag header and menu. */
export default function PlayoffsHeader() {
  const { player, signOut, askToJoin, loading } = usePlayoffsAuth();
  const { league, setLeague } = useLeague();
  const path = usePathname();
  const unread = useUnreadCount(!!player);
  const links = player?.admin ? [...NAV, { href: '/teamexchange/admin', label: 'Commissioner' }] : NAV;
  // The team page is part of the market.
  const active = (href: string) => href === '/teamexchange'
    ? path === '/teamexchange' || path.startsWith('/teamexchange/team')
    : path.startsWith(href);

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/teamexchange" className={styles.brand}>Team Exchange</Link>
        <div className={styles.headerRight}>
          {player && (
            <>
              <span className={styles.signedInAs}>{player.displayName}</span>
              <button type="button" className={styles.headerBtn} onClick={() => void signOut()}>
                Sign out
              </button>
            </>
          )}
          {!player && !loading && (
            <>
              <button type="button" className={styles.headerBtn} onClick={() => askToJoin(undefined, 'signin')}>
                Sign in
              </button>
              <button type="button" className={styles.headerBtnStrong} onClick={() => askToJoin()}>
                Create account
              </button>
            </>
          )}
          {!loading && (
            /* One points balance across both; this only switches what's shown. */
            <div className={styles.leagueSwitch} role="group" aria-label="Which playoffs">
              {(['NFL', 'CFB'] as League[]).map(l => (
                <button key={l} type="button" aria-pressed={league === l}
                  className={league === l ? styles.leagueOn : styles.leagueOff} onClick={() => setLeague(l)}>
                  {l === 'NFL' ? 'NFL' : 'College'}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {!loading && (
        <nav className={styles.nav}>
          <div className={styles.navInner}>
            {links.map(l => (
              <Link key={l.href} href={l.href} className={active(l.href) ? styles.navLinkActive : styles.navLink}>
                {l.label}
                {l.href === '/teamexchange/notifications' && unread > 0 && (
                  <span className={styles.navCount} aria-label={`${unread} unread`}>{unread > 99 ? '99+' : unread}</span>
                )}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
