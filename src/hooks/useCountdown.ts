import { useEffect, useState } from 'react';

/** Formats the verify-screen resend timer as `m:ss`. */
export function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

/**
 * Counts down once per second. `token` restarts the clock (the Resend action).
 */
export function useCountdown(start: number, token: number): number {
  const [left, setLeft] = useState(start);

  useEffect(() => {
    setLeft(start);
    const id = window.setInterval(() => {
      setLeft((current) => (current <= 1 ? 0 : current - 1));
    }, 1000);
    return () => {
      window.clearInterval(id);
    };
  }, [start, token]);

  return left;
}
