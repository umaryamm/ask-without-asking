import { useCallback, useEffect, useState } from 'react';
import { ApiError } from './api';

export interface AsyncState<T> {
  data: T | undefined;
  error: ApiError | undefined;
  loading: boolean;
  retry: () => void;
}

interface Settled<T> {
  key: string;
  data?: T;
  error?: ApiError;
}

/**
 * Runs an async loader whenever `deps` change, aborting stale requests, with retry().
 * `loading` is derived (the last settled result belongs to older deps), so the
 * previous data stays on screen while new data loads — no flashing.
 */
export function useAsync<T>(loader: (signal: AbortSignal) => Promise<T>, deps: unknown[]): AsyncState<T> {
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify(deps) + '#' + attempt;
  const [settled, setSettled] = useState<Settled<T>>({ key: '' });

  useEffect(() => {
    const controller = new AbortController();
    loader(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setSettled({ key, data });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        const error = err instanceof ApiError ? err : new ApiError('Something unexpected happened.', 'server');
        setSettled((prev) => ({ key, data: prev.data, error }));
      });
    return () => controller.abort();
    // The loader is re-created every render; `key` captures everything it depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  const loading = settled.key !== key;
  return { data: settled.data, error: loading ? undefined : settled.error, loading, retry };
}
