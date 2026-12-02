'use client';

import { useEffect, useState } from 'react';
import styles from './playoffs.module.css';

/**
 * "Install Gridiron Exchange" banner for the /playoffs pages. Phones don't offer
 * to install on their own: Chrome on Android fires `beforeinstallprompt` and then
 * waits for the site to show its own button, and iPhone Safari never offers at
 * all, so iPhones get the manual "Share, then Add to Home Screen" steps instead,
 * and Safari on a Mac gets "File, then Add to Dock".
 * Hidden once installed (running full-screen) or after "Not now".
 *
 * Separate from the Just4Ag banner (src/components/pwa/InstallPrompt), which only
 * appears on the farm pages and installs the Just4Ag app.
 */
interface BeforeInstallPromptEvent extends Event {
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  prompt: () => Promise<void>;
}

const DISMISS_KEY = 'gx-install-dismissed';

export default function InstallBanner() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [hint, setHint] = useState<'ios' | 'mac' | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches
      || (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) return;
    try {
      if (window.localStorage.getItem(DISMISS_KEY) === '1') return;
    } catch { /* storage blocked: just keep offering */ }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    const onInstalled = () => {
      setVisible(false);
      setDeferred(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    const ua = window.navigator.userAgent;
    const isIOS = /iphone|ipad|ipod/i.test(ua)
      || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1); // iPads report as Macs
    const isSafari = /safari/i.test(ua) && !/chrome|crios|chromium|fxios|firefox|edgios|edg\//i.test(ua);
    const which = isSafari ? (isIOS ? 'ios' : /macintosh/i.test(ua) ? 'mac' : null) : null;
    // Showing the manual steps is a response to the browser, not a render-time
    // decision, so defer it a tick rather than setting state during the effect.
    const t = which ? window.setTimeout(() => { setHint(which); setVisible(true); }, 0) : undefined;

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
      if (t) window.clearTimeout(t);
    };
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    try { window.localStorage.setItem(DISMISS_KEY, '1'); } catch { /* not remembered, that's fine */ }
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === 'accepted') setVisible(false);
    setDeferred(null);
  };

  return (
    <div className={styles.installBanner} role="dialog" aria-label="Install Gridiron Exchange">
      {/* The app's own icon, so players know what they're adding. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/playoffs-192.png" alt="" width={40} height={40} className={styles.installIcon} />
      <div className={styles.installText}>
        <strong>Install Gridiron Exchange</strong>
        <span>
          {hint === 'ios'
            ? 'In Safari, tap Share, then Add to Home Screen.'
            : hint === 'mac'
              ? 'In Safari’s menu bar, choose File, then Add to Dock.'
              : 'Add it to your home screen. It opens straight into the game.'}
        </span>
      </div>
      {!hint && (
        <button type="button" className={styles.installBtn} onClick={() => void install()}>Install</button>
      )}
      <button type="button" className={styles.installLater} onClick={dismiss}>Not now</button>
    </div>
  );
}
