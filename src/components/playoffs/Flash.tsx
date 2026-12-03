'use client';

import { ReactNode, useState } from 'react';
import styles from './playoffs.module.css';

type Dir = 'up' | 'down' | 'change';

interface Props {
  /** The price to watch. A rise flashes green, a fall red. */
  value: number | null | undefined;
  /** Something else to watch, such as the size at that price: a change flashes neutral. */
  size?: number | null;
  children: ReactNode;
}

/**
 * Shows its children and flashes them briefly when the value changes, like a
 * trading screen: green when it goes up, red when it goes down, yellow when a
 * quote appears, disappears or only its size changes. Nothing flashes on the
 * first load.
 */
export default function Flash({ value, size, children }: Props) {
  const v = value ?? null;
  const s = size ?? null;
  const [prev, setPrev] = useState({ v, s, dir: null as Dir | null, n: 0 });

  // Adjusting state while rendering (React's pattern for reacting to a changed prop).
  if (prev.v !== v || prev.s !== s) {
    const dir: Dir = prev.v !== null && v !== null && prev.v !== v ? (v > prev.v ? 'up' : 'down') : 'change';
    setPrev({ v, s, dir, n: prev.n + 1 });
  }

  const cls = prev.dir === 'up' ? styles.flashUp : prev.dir === 'down' ? styles.flashDown
    : prev.dir === 'change' ? styles.flashChange : undefined;
  // A new key restarts the animation on every change.
  return <span key={prev.n} className={cls ? `${styles.flash} ${cls}` : styles.flash}>{children}</span>;
}
