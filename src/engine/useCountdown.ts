import { useEffect, useRef, useState, useCallback } from 'react';

export function useCountdown(initialSeconds: number, onExpire?: () => void) {
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const expiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  const isAtZero = timeLeft <= 0;

  useEffect(() => {
    if (!isRunning) return;
    if (isAtZero) {
      setIsRunning(false);
      if (!expiredRef.current) {
        expiredRef.current = true;
        onExpireRef.current?.();
      }
      return;
    }

    const id = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, isAtZero]);

  const start = useCallback(() => {
    expiredRef.current = false;
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(
    (nextSeconds = initialSeconds) => {
      expiredRef.current = false;
      setIsRunning(false);
      setTotalSeconds(nextSeconds);
      setTimeLeft(nextSeconds);
    },
    [initialSeconds]
  );

  const progressPct = totalSeconds > 0 ? Math.round((timeLeft / totalSeconds) * 100) : 0;

  return { timeLeft, isRunning, progressPct, start, pause, reset };
}
