import { useEffect, useState } from 'react';
import { useGetHealthQuery } from '../api';

export const SLOW_AFTER_MS = 4_000;
export const GIVE_UP_AFTER_MS = 90_000;
const RETRY_EVERY_MS = 3_000;

export type ServerStatus = 'checking' | 'waking' | 'ready' | 'unavailable';

/**
 * The free server sleeps when idle. While it wakes up, keep retrying and say so.
 * Mount it only once: it owns the retries.
 */
export function useServerStatus() {
  const { data, isError, isFetching, refetch } = useGetHealthQuery();
  const [attempt, setAttempt] = useState(0);
  const [isSlow, setIsSlow] = useState(false);
  const [gaveUp, setGaveUp] = useState(false);
  const isReady = data !== undefined;

  useEffect(() => {
    if (isReady) return;

    const slow = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    const giveUp = setTimeout(() => setGaveUp(true), GIVE_UP_AFTER_MS);

    return () => {
      clearTimeout(slow);
      clearTimeout(giveUp);
    };
  }, [isReady, attempt]);

  useEffect(() => {
    if (isReady || gaveUp || !isError || isFetching) return;

    const timer = setTimeout(() => void refetch(), RETRY_EVERY_MS);
    return () => clearTimeout(timer);
  }, [isReady, gaveUp, isError, isFetching, refetch]);

  function retry() {
    setIsSlow(false);
    setGaveUp(false);
    setAttempt((current) => current + 1);
    void refetch();
  }

  let status: ServerStatus = 'checking';
  if (isReady) status = 'ready';
  else if (gaveUp) status = 'unavailable';
  else if (isSlow) status = 'waking';

  return { status, retry };
}
