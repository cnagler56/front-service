'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { playoffsApi } from './playoffsApi';
import styles from './playoffs.module.css';

/**
 * Where the "Reset your Team Exchange password" email links to. Open to
 * signed-out visitors. Changing the password signs the player out everywhere,
 * so it ends with a full page load back to the sign-in card.
 */
export default function ResetPasswordPage() {
  const token = useSearchParams().get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('The two passwords don’t match.');
      return;
    }
    setBusy(true);
    try {
      await playoffsApi.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.authWrap}>
      <div className={styles.card}>
        <h1 className={styles.cardTitle}>Choose a new password</h1>
        {done ? (
          <>
            <p className={styles.success} role="status">
              Your password is changed. You&apos;ve been signed out everywhere, so sign in again with the new one.
            </p>
            {/* A full page load, so the app forgets any old sign-in. */}
            <div className={styles.authLinks}><a className={styles.btnPrimary} href="/teamexchange">Sign in</a></div>
          </>
        ) : !token ? (
          <>
            <p className={styles.hintBox}>
              This link is missing its reset code. Open the link from your email again, or ask for a new one from
              the sign-in page.
            </p>
            <div className={styles.authLinks}><a className={styles.btnPrimary} href="/teamexchange">Go to sign in</a></div>
          </>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>
            <label className={styles.field}>
              <span>New password</span>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                required minLength={8} autoComplete="new-password"
              />
              <small className={styles.hint}>At least 8 characters.</small>
            </label>
            <label className={styles.field}>
              <span>New password again</span>
              <input
                type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
                required minLength={8} autoComplete="new-password"
              />
            </label>
            {error && <p className={styles.error} role="alert">{error}</p>}
            <button className={styles.btnPrimary} type="submit" disabled={busy}>
              {busy ? 'Please wait...' : 'Change password'}
            </button>
            {error && (
              <a className={styles.textLink} href="/teamexchange">Ask for a new link from the sign-in page</a>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
