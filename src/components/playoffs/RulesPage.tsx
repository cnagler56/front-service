'use client';

import { playoffsApi } from './playoffsApi';
import { usePlayoffsData } from './usePlayoffsData';
import { pts } from './format';
import styles from './playoffs.module.css';

/** How the game works, with the current payout numbers. */
export default function RulesPage() {
  const { data: r, error } = usePlayoffsData(playoffsApi.rules, 0);

  if (!r) return error ? <p className={styles.error}>{error}</p> : <p className={styles.muted}>Loading...</p>;

  const levels = [
    ['Make the playoffs', 'Make the playoff', r.payoutPlayoffs],
    ['Win the Wild Card round', 'Win the First Round (or a bye)', r.payoutWildCard],
    ['Win the Divisional round', 'Win the Quarterfinal', r.payoutDivisional],
    ['Win the Conference championship', 'Win the Semifinal', r.payoutConference],
    ['Win the Super Bowl', 'Win the National Championship', r.payoutSuperBowl],
  ] as const;

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>How it works</h1>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>What a share pays</h2>
        <p className={styles.muted}>
          There are two markets, the NFL playoffs and the College Football Playoff, and one points balance for both:
          use the NFL / College switch at the top to move between them. A share pays the points its team earns in the
          {' '}{r.season} playoffs. Points add up as the team advances, so a champion&apos;s share pays {pts(r.maxValue)}
          {' '}in either.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.left}>NFL</th>
                <th className={styles.left}>College</th>
                <th>Points per share</th>
                <th>Running total</th>
              </tr>
            </thead>
            <tbody>
              {levels.map(([nfl, cfb, p], i) => (
                <tr key={nfl}>
                  <td className={styles.left}>{nfl}</td>
                  <td className={styles.left}>{cfb}</td>
                  <td>{pts(p)}</td>
                  <td>{pts(levels.slice(0, i + 1).reduce((n, [, , v]) => n + v, 0))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.hint}>
          {r.byeCountsAsWin
            ? 'Byes count as wins: the top NFL seed in each conference gets the Wild Card points, and the top 4 CFP seeds get the First Round points.'
            : 'Byes do not earn the first-round points in either league.'}
          {' '}All 32 NFL teams trade, and those that miss the playoffs pay 0. The 12 CFP teams join their market once
          the field is announced.
        </p>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Trading</h2>
        <ul className={styles.list}>
          <li>Everyone starts with {pts(r.startingPoints)} points.</li>
          <li>A <strong>bid</strong> is the price you&apos;ll pay to buy shares. An <strong>offer</strong> is the price you&apos;ll sell at. Each has its own number of shares.</li>
          <li>You can post a bid and an offer together to make a market in a team. Your bid has to be lower than your offer.</li>
          <li>The market board shows every team&apos;s best bid and best offer from all players, and how many shares are at that price.</li>
          <li>When a bid and an offer meet, they trade at the price of the order that was there first. Earlier orders at the same price go first.</li>
          <li>Anything that doesn&apos;t trade right away waits in the book until it trades or you cancel it.</li>
          <li>You can sell shares you don&apos;t own. That&apos;s a <strong>short sale</strong>: you get the price now and pay what the team earns at the end. You profit if the team earns less than you sold for.</li>
          <li>Trading stays open during games.</li>
        </ul>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Points held back</h2>
        <p className={styles.muted}>Nobody can end up owing points, so some of your balance is held while you have risk:</p>
        <ul className={styles.list}>
          <li>Each open bid holds its full cost until it trades or you cancel it.</li>
          <li>Each share you&apos;re short holds {pts(r.maxValue)} points, the most it could cost you. Offers that would go short hold the difference between that and their price.</li>
          <li>Offers on shares you already own hold nothing.</li>
          <li>Options work the same way, using the most one contract could pay: {pts(r.maxValue)} minus the strike for a call, and the strike for a put. Holding shares doesn&apos;t cover a call you sell.</li>
        </ul>
      </section>

      <section className={styles.card} id="options">
        <h2 className={styles.cardTitle}>Options</h2>
        <p className={styles.muted}>
          Every team also has calls and puts, at strikes from 1,000 to 9,000 in steps of 1,000. They trade on the team&apos;s
          page, each in its own order book, and pay out when the team&apos;s shares do.
        </p>
        <p className={styles.muted}>
          To trade one: on the Market, click a team&apos;s abbreviation (like BUF) to open its page. Pick the contract you want in the Trade
          menu above the bid and offer form (it starts on Shares), or scroll down to the Options table and click a bid or
          offer price to load it into the form. Then post your bid or offer as you would for shares. Your option orders
          and holdings show on that page and on your Portfolio.
        </p>
        <ul className={styles.list}>
          <li>A call pays whatever a share pays above its strike. If a share pays 10,000, the 6,000 call pays 4,000; if a share pays 5,000, it pays nothing.</li>
          <li>A put pays whatever a share pays below its strike. If a share pays 2,000, the 5,000 put pays 3,000; if a share pays 5,000 or more, it pays nothing.</li>
          <li>So a call can pay at most {pts(r.maxValue)} minus its strike, and a put at most its strike. Prices run from 1 up to that amount.</li>
          <li>Buying a call is a bet the team goes far; buying a put is a bet it doesn&apos;t. Selling either takes the other side, and holds points back like a short sale.</li>
          <li>The fair value shown for each option is what it pays on average by our model: the payout at each place the team could finish, times the chance of finishing there, added up.</li>
        </ul>
      </section>

      <section className={styles.card} id="direct">
        <h2 className={styles.cardTitle}>Direct bids and offers</h2>
        <p className={styles.muted}>
          You can send a bid or offer straight to another player, as long as you&apos;re both in at least one group
          together. Use the Direct Offers page, or Send bid or offer next to a player in a group on the Leaderboard page.
        </p>
        <ul className={styles.list}>
          <li>Only the player you send it to can take it, and they take all of it at your price. They can also decline it or send a counter.</li>
          <li>It stays open for the time you choose (1 hour to 3 days), until they answer, or until you cancel it.</li>
          <li>Your points are held for it the same way as an open order. They&apos;re freed when it&apos;s declined, cancelled or expires.</li>
          <li>It never goes in the order book, and the trade doesn&apos;t change the last price on the market board.</li>
          <li>If the team pays out while it&apos;s still open, it closes without trading.</li>
        </ul>
      </section>

      <section className={styles.card} id="expected-value">
        <h2 className={styles.cardTitle}>Expected value</h2>
        <p className={styles.muted}>
          The market shows an expected value for each team: what a share is worth on average if our model is right.
          It&apos;s each level&apos;s points times the team&apos;s chance of reaching that level, added up. It&apos;s a guide,
          not a price: buying below it or selling above it is a bet that you know better than the model.
        </p>
        <ul className={styles.list}>
          <li>Every team has a power rating, built from this season&apos;s game results. Beating a strong team or winning big moves a rating up more than an expected or narrow win. Home teams get an edge of about 2.5 points, except at neutral sites.</li>
          <li>Ratings start each season from last season&apos;s, pulled part of the way back to average, since rosters change.</li>
          <li>The rest of the season is then played out 10,000 times (20,000 for college) using those ratings, with a little randomness added since ratings are only estimates. NFL runs play the remaining regular-season games, seed each conference (4 division winners, then 3 wild cards), and play the bracket. College runs play the 12-team bracket.</li>
          <li>A team&apos;s chance at each level is how often it got there across all those runs.</li>
          <li>Games already played keep their real result, levels a team has reached count as certain, and a team that&apos;s out is worth exactly what it paid.</li>
          <li>Game results refresh every 30 minutes while people are playing.</li>
        </ul>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Payouts</h2>
        <p className={styles.muted}>
          A team pays out as soon as its final value is known: when it&apos;s knocked out, when it wins the Super Bowl,
          or (for the 18 teams that miss) when the playoff field is set. Owners get the points per share, short sellers
          pay them, open orders in that team are cancelled, and its market closes. NFL results come from nflverse and college results from CollegeFootballData.com.
        </p>
      </section>
    </div>
  );
}
