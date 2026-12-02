'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Load data from the playoffs API and refresh it on an interval while the tab
 * is visible, so prices and scores stay current without a page reload.
 * Returns the latest data, the latest error, and a reload function to call
 * after the player changes something (e.g. places an order).
 */
export function usePlayoffsData<T>(load: () => Promise<T>, refreshMs = 15_000) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });

  const reload = useCallback(async () => {
    try {
      setData(await loadRef.current());
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong loading this page.');
    }
  }, []);

  useEffect(() => {
    void reload();
    if (!refreshMs) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void reload();
    }, refreshMs);
    return () => window.clearInterval(id);
  }, [reload, refreshMs]);

  return { data, error, reload };
}
