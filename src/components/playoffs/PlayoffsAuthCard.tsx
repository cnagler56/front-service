'use client';

import { useEffect, useState } from 'react';
import { playoffsApi } from './playoffsApi';
import { usePlayoffsAuth } from './PlayoffsAuthContext';
import styles from './playoffs.module.css';

type Mode = 'signin' | 'signup' | 'forgot';

/**
 * Sign-in / create-account form. Shown on pages that need an account, and as a
 * popup (with onClose) when a guest tries to do something that needs one,
 * such as posting a bid. reason says why, at the top.
 */
export default function PlayoffsAuthCard({ initialMode = 'signin', reason, onClose }: {
  initialMode?: Mode;
  reason?: string;
  onClose?: () => void;
} = {}) {
  const { signIn, signUp } = usePlayoffsAuth();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  /** Set when the game is full and new accounts are closed. */
  const [closed, setClosed] = useState<string | null>(null);
  /** Set after a reset link is requested. */
  const [sent, setSent] = useState(false);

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
    setSent(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'signin') await signIn(email, password);
      else if (mode === 'forgot') { await playoffsApi.forgotPassword(email); setSent(true); }
      else await signUp({ email, displayName, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  const isSignUp = mode === 'signup';
  const isForgot = mode === 'forgot';

  /** The page version sits in the page; the popup version floats over it with a Close button. */
  const frame = (content: React.ReactNode) => onClose ? (
    <div className={styles.modalBackdrop} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={styles.authModal} role="dialog" aria-modal="true" aria-label="Sign in or create an account">
        <div className={styles.authModalHead}>
          {reason ? <p className={styles.authReason}>{reason}</p> : <span />}
          <button type="button" className={styles.textLink} onClick={onClose}>Close</button>
        </div>
        {content}
      </div>
    </div>
  ) : (
    <div className={styles.authWrap}>
      {reason && <p className={styles.hintBox}>{reason}</p>}
      {content}
    </div>
  );

  if (isForgot) {
    return frame(
        <div className={styles.card}>
          <h1 className={styles.cardTitle}>Reset your password</h1>
          {sent ? (
            <p className={styles.hintBox} role="status">
              If a Team Exchange account uses {email}, we&apos;ve emailed it a link to choose a new password.
              The link works for 60 minutes. Check your spam folder if it doesn&apos;t arrive in a few minutes.
            </p>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit}>
              <p className={styles.muted}>
                Enter the email you use for Team Exchange and we&apos;ll send you a link to choose a new password.
              </p>
              <label className={styles.field}>
                <span>Email</span>
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  required autoComplete="email"
                />
              </label>
              {error && <p className={styles.error} role="alert">{error}</p>}
              <button className={styles.btnPrimary} type="submit" disabled={busy}>
                {busy ? 'Please wait...' : 'Send reset link'}
              </button>
            </form>
          )}
          <div className={styles.authLinks}>
            <button type="button" className={styles.textLink} onClick={() => switchMode('signin')}>
              Back to sign in
            </button>
          </div>
        </div>
    );
  }

  return frame(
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
        {!isSignUp && (
          <div className={styles.authLinks}>
            <button type="button" className={styles.textLink} onClick={() => switchMode('forgot')}>
              Forgot your password?
            </button>
          </div>
        )}
      </div>
  );
}
