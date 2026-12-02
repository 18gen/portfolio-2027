import { useCallback, useEffect, useRef, useState } from "react";

/** A flag that turns itself off `durationMs` after the last trigger. */
export function useTimedFlag(durationMs: number): [on: boolean, trigger: () => void] {
  const [on, setOn] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const trigger = useCallback(() => {
    window.clearTimeout(timer.current);
    setOn(true);
    timer.current = window.setTimeout(() => setOn(false), durationMs);
  }, [durationMs]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return [on, trigger];
}
