'use client';

import { useCallback } from 'react';
import { GameView, League, playoffsApi, TeamScore } from './playoffsApi';
import { useLeague } from './LeagueContext';
import { usePlayoffsData } from './usePlayoffsData';
import styles from './playoffs.module.css';

/** This week's games for the league picked in the header. Final scores only; there are no live in-game scores. */
export default function ScoresPage() {
  const { league } = useLeague();
  // Remount on a league switch so the new league loads right away.
  return <LeagueScores key={league} league={league} />;
}

function LeagueScores({ league }: { league: League }) {
  const load = useCallback(() => playoffsApi.scores(league), [league]);
  const { data, error } = usePlayoffsData(load, 30_000);

  if (!data) return error ? <p className={styles.error}>{error}</p> : <p className={styles.muted}>Loading scores...</p>;

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Scores: {data.label}</h1>
      {error && <p className={styles.error}>{error}</p>}
      {data.games.length === 0 && <p className={styles.muted}>No games this week.</p>}
      <div className={styles.scoreGrid}>
        {data.games.map(g => <GameCard key={g.id} game={g} />)}
      </div>
      <p className={styles.hint}>Final scores appear shortly after each game ends. NFL data from nflverse, college data from CollegeFootballData.com.</p>
    </div>
  );
}

function GameCard({ game }: { game: GameView }) {
  const when = game.state === 'pre'
    ? new Date(game.date).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : game.detail;
  return (
    <div className={`${styles.scoreCard} ${game.state === 'in' ? styles.scoreLive : ''}`}>
      <ScoreLine t={game.away} showScore={game.state !== 'pre'} />
      <ScoreLine t={game.home} showScore={game.state !== 'pre'} />
      <div className={styles.scoreStatus}>{game.state === 'in' ? `Live: ${when}` : when}</div>
    </div>
  );
}

function ScoreLine({ t, showScore }: { t: TeamScore; showScore: boolean }) {
  return (
    <div className={`${styles.scoreLine} ${t.winner ? styles.scoreWinner : ''}`}>
      <span><span className={styles.abbr}>{t.abbreviation}</span> {t.name}</span>
      <span>{showScore ? t.score : ''}</span>
    </div>
  );
}
