'use client';

import { useEffect, useState } from 'react';
import { playoffsApi } from './playoffsApi';
import { usePlayoffsAuth } from './PlayoffsAuthContext';
import styles from './playoffs.module.css';

type Mode = 'signin' | 'signup';

/** Sign-in / create-account form shown to anyone not signed in to the playoffs section. */
export default function PlayoffsAuthCard() {
  const { signIn, signUp } = usePlayoffsAuth();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  /** Set when the game is full and new accounts are closed. */
  const [closed, setClosed] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    playoffsApi.signupStatus()
      .then(s => { if (live) setClosed(s.open ? null : s.message); })
      .catch(() => { /* let the form try; the server still checks */ });
    return () => { live = false; };
  }, []);

  function switchMode(next: Mode) {
    setMode(next);
    setError('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'signin') await signIn(email, password);
      else await signUp({ email, displayName, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  const isSignUp = mode === 'signup';

  return (
    <div className={styles.authWrap}>
      <div className={styles.card}>
        <h1 className={styles.cardTitle}>{isSignUp ? 'Create your player account' : 'Sign in to play'}</h1>
        <p className={styles.muted}>
          This game has its own accounts. Your Just4Ag login does not work here.
        </p>

        <div className={styles.tabs} role="tablist">
          <button
            type="button" role="tab" aria-selected={!isSignUp}
            className={!isSignUp ? styles.tabActive : styles.tab}
            onClick={() => switchMode('signin')}
          >
            Sign in
          </button>
          <button
            type="button" role="tab" aria-selected={isSignUp}
            className={isSignUp ? styles.tabActive : styles.tab}
            onClick={() => switchMode('signup')}
          >
            Create account
          </button>
        </div>

        {isSignUp && closed ? (
          <p className={styles.hintBox}>{closed} If you already have an account, sign in instead.</p>
        ) : (
        <form className={styles.form} onSubmit={handleSubmit}>
          {isSignUp && (
            <label className={styles.field}>
              <span>Display name</span>
              <input
                value={displayName} onChange={e => setDisplayName(e.target.value)}
                required minLength={2} maxLength={40} autoComplete="nickname"
              />
              <small className={styles.hint}>Other players will see this name.</small>
            </label>
          )}
          <label className={styles.field}>
            <span>Email</span>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              required autoComplete="email"
            />
          </label>
          <label className={styles.field}>
            <span>Password</span>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              required minLength={isSignUp ? 8 : undefined}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
            />
            {isSignUp && <small className={styles.hint}>At least 8 characters.</small>}
          </label>

          {error && <p className={styles.error} role="alert">{error}</p>}

          <button className={styles.btnPrimary} type="submit" disabled={busy}>
            {busy ? 'Please wait...' : isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>
        )}
      </div>
    </div>
  );
}
