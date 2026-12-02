import type { Account } from './playoffsApi';
import { pts } from './format';
import styles from './playoffs.module.css';

/** The player's points at a glance: what they can trade with and what they're worth. */
export default function AccountSummary({ account }: { account: Account }) {
  const held = account.reservedForShorts + account.heldForOrders;
  return (
    <div className={styles.stats}>
      <div className={styles.stat}>
        <span className={styles.statLabel}>Available to trade</span>
        <span className={styles.statValue}>{pts(account.available)}</span>
      </div>
      <div className={styles.stat}>
        <span className={styles.statLabel}>Points balance</span>
        <span className={styles.statValue}>{pts(account.points)}</span>
      </div>
      <div className={styles.stat}>
        <span className={styles.statLabel}>Held for shorts and orders</span>
        <span className={styles.statValue}>{pts(held)}</span>
      </div>
      <div className={styles.stat}>
        <span className={styles.statLabel}>Estimated value</span>
        <span className={styles.statValue}>{pts(account.estimatedValue)}</span>
      </div>
    </div>
  );
}
