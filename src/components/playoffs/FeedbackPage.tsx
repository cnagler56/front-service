'use client';

import { useState } from 'react';
import { playoffsApi } from './playoffsApi';
import styles from './playoffs.module.css';

const MAX = 2000;

/** Send a suggestion to the commissioner. Only the commissioner can read feedback. */
export default function FeedbackPage() {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState('');
  const [error, setError] = useState('');

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSent('');
    try {
      const r = await playoffsApi.sendFeedback(text);
      setSent(r.message);
      setText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Your feedback didn’t send. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Feedback</h1>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Ideas, problems, anything</h2>
        <p className={styles.muted}>
          Tell us what would make the game better, or what isn&apos;t working. Only the commissioner reads these.
        </p>
        <form className={styles.form} onSubmit={send}>
          <label className={styles.field}>
            <span>Your feedback</span>
            <textarea className={styles.textarea} value={text} onChange={e => setText(e.target.value)}
              maxLength={MAX} rows={6} placeholder="What should we add, change or fix?" />
            <small className={styles.hint}>{text.length} / {MAX}</small>
          </label>
          {sent && <p className={styles.success} role="status">{sent}</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}
          <button type="submit" className={styles.btnPrimary} disabled={busy || !text.trim()}>
            {busy ? 'Sending...' : 'Send feedback'}
          </button>
        </form>
      </section>
    </div>
  );
}
