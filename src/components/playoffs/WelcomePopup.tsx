'use client';

import { useState } from 'react';
import Link from 'next/link';
import { playoffsApi } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import { usePlayoffsAuth } from './PlayoffsAuthContext';
import { pts } from './format';
import styles from './playoffs.module.css';

/**
 * "How it works", shown once to each player the first time they sign in.
 * Closing it (any way) records that on the server, so it never shows again
 * on any device. The Rules page has the full version.
 */
export default function WelcomePopup() {
  const { dismissWelcome, player } = usePlayoffsAuth();
  const { data: r } = usePlayoffsData(playoffsApi.rules, 0);
  const [page, setPage] = useState(0);

  const start = r ? pts(r.startingPoints) : 'a set number of';
  const max = r ? pts(r.maxValue) : 'the most';
  const first = r ? pts(r.payoutPlayoffs) : 'some';

  const pages = [
    {
      title: 'Welcome to Team Exchange',
      body: (
        <>
          <p className={styles.hintTight}>
            Team Exchange is a trading game for the NFL playoffs and the College Football Playoff. You buy and sell
            shares in teams with the other players, using points, not money.
          </p>
          <p className={styles.hintTight}>
            Everyone starts with {start} points. The leaderboard ranks players by what their points and shares are
            worth, so the goal is to finish with the most.
          </p>
          <p className={styles.hintTight}>
            Use the NFL / College switch at the top to move between the two markets. One points balance covers both.
          </p>
        </>
      ),
    },
    {
      title: 'What a share pays',
      body: (
        <ul className={styles.list}>
          <li>A share pays points as its team goes further: {first} for making the playoffs, more for each round it wins, and {max} in all for the champion.</li>
          <li>A team that misses the playoffs pays 0.</li>
          <li>Each team pays out as soon as its result is known: when it&apos;s knocked out, or when it wins it all.</li>
          <li>The market shows an expected value for every team: what a share is worth on average by our model. Buying below it or selling above it is a bet you know better.</li>
        </ul>
      ),
    },
    {
      title: 'Buying and selling',
      body: (
        <ul className={styles.list}>
          <li>A <strong>bid</strong> is the price you&apos;ll pay for a share. An <strong>offer</strong> is the price you&apos;ll sell at.</li>
          <li>When a bid and an offer meet, they trade. Anything that doesn&apos;t trade right away waits until it does or you cancel it.</li>
          <li>Click a team on the Market to see its order book and trade it.</li>
          <li>You can sell shares you don&apos;t own. That&apos;s a short sale: you get the price now and pay what the team earns at the end.</li>
          <li>Some of your points are held back while you have open bids or short shares, so nobody can end up owing points.</li>
        </ul>
      ),
    },
    {
      title: 'Playing with friends',
      body: (
        <ul className={styles.list}>
          <li>On the Leaderboard page you can make a group, invite friends or share its code, and see a leaderboard for just your group.</li>
          <li>Players in a group together can send each other direct bids and offers from the Direct Offers page.</li>
          <li>My Notifications tells you when your orders trade and your teams pay out. You can also turn on phone alerts there.</li>
          <li>The Rules page has everything, including options on each team.</li>
        </ul>
      ),
    },
  ];

  const last = page === pages.length - 1;
  const p = pages[page];

  return (
    <div className={styles.modalBackdrop}>
      <div className={`${styles.modal} ${styles.welcomeModal}`} role="dialog" aria-modal="true" aria-labelledby="welcome-title">
        <p className={styles.welcomeStep}>{page + 1} of {pages.length}</p>
        <h2 id="welcome-title" className={styles.cardTitle}>{p.title}</h2>
        {p.body}
        <div className={`${styles.modalButtons} ${styles.welcomeButtons}`}>
          {last ? (
            <Link href="/teamexchange/rules" className={styles.btnSmall} onClick={dismissWelcome}>Read the full rules</Link>
          ) : (
            <button type="button" className={styles.btnSmall} onClick={dismissWelcome}>Skip</button>
          )}
          <div className={styles.modalButtons}>
            {page > 0 && <button type="button" className={styles.btnSmall} onClick={() => setPage(page - 1)}>Back</button>}
            {last ? (
              <button type="button" className={styles.btnPrimary} onClick={dismissWelcome}>{player ? 'Start trading' : 'Look around'}</button>
            ) : (
              <button type="button" className={styles.btnPrimary} onClick={() => setPage(page + 1)}>Next</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
