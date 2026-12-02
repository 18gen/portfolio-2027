import { useCallback, useEffect, useRef, useState, type Dispatch, type RefObject } from "react";

import { useLatest } from "@/hooks/use-latest";

import { TIMING } from "../constants";
import { DEMO } from "../model/content";
import type { BioAction } from "../model/reducer";
import type { BioState } from "../model/types";

const SEEN_KEY = "interactive-bio:demo-seen";

interface HintDemoOptions {
  rootRef: RefObject<HTMLElement | null>;
  state: BioState;
  dispatch: Dispatch<BioAction>;
  onFresh: () => void;
  onDone: () => void;
}

export interface Hint {
  index: number;
  arrow: boolean;
}

interface Run {
  cancelled: boolean;
  snapshot: BioState;
}

function hasSeenDemo(): boolean {
  try {
    return window.localStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return false;
  }
}

function markDemoSeen() {
  try {
    window.localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Storage blocked: the demo just plays once per page load.
  }
}

function wait(ms: number, run: Run): Promise<boolean> {
  return new Promise((resolve) => window.setTimeout(() => resolve(!run.cancelled), ms));
}

function tween(from: number, to: number, ms: number, run: Run, apply: (value: number) => void): Promise<boolean> {
  return new Promise((resolve) => {
    const start = performance.now();
    const frame = (now: number) => {
      if (run.cancelled) return resolve(false);
      const p = Math.min(1, (now - start) / ms);
      const eased = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      apply(from + (to - from) * eased);
      if (p < 1) requestAnimationFrame(frame);
      else resolve(true);
    };
    requestAnimationFrame(frame);
  });
}

/**
 * Once per visitor, if the text is still untouched: weight DEMO.word up, step back into the
 * next sentence, write it again with the new weight, then restore. `stop()` ends it for good.
 */
export function useHintDemo(options: HintDemoOptions) {
  const latest = useLatest(options);
  const [hint, setHint] = useState<Hint | null>(null);
  const run = useRef<Run | null>(null);
  const touched = useRef(false);

  const stop = useCallback(() => {
    touched.current = true;
    const current = run.current;
    if (!current) return;
    current.cancelled = true;
    run.current = null;
    latest.current.dispatch({ type: "restore", state: current.snapshot });
    setHint(null);
  }, [latest]);

  useEffect(() => {
    const root = latest.current.rootRef.current;
    if (!root || hasSeenDemo() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dispatch = (action: BioAction) => latest.current.dispatch(action);

    const walkTo = async (length: number, stepMs: number, current: Run) => {
      for (;;) {
        const { words, atEnd } = latest.current.state;
        if (words.length === length || (length > words.length && atEnd)) return true;
        dispatch({ type: "setLength", length: words.length + Math.sign(length - words.length) });
        if (!(await wait(stepMs, current))) return false;
      }
    };

    const play = async () => {
      const snapshot = latest.current.state;
      const index = snapshot.words.findIndex((word, i) => i < snapshot.seedCount && word.text === DEMO.word);
      const rewindTo = snapshot.words.findIndex((word, i) => i >= snapshot.seedCount && word.text === DEMO.rewindAfter) + 1;
      if (index < 0 || rewindTo <= 0) return;

      const current: Run = { cancelled: false, snapshot };
      run.current = current;
      const setWeight = (weight: number) => dispatch({ type: "setWeight", index, weight });
      const length = snapshot.words.length;

      setHint({ index, arrow: true });
      if (!(await tween(0.5, DEMO.weight, 900, current, setWeight))) return;
      if (!(await wait(450, current))) return;
      setHint({ index, arrow: false });
      latest.current.onFresh();
      if (!(await wait(1100, current))) return;
      if (!(await walkTo(rewindTo, 60, current))) return;
      if (!(await wait(450, current))) return;
      if (!(await walkTo(length + 10, 75, current))) return;
      if (!(await wait(2600, current))) return;
      if (!(await tween(DEMO.weight, 0.5, 500, current, setWeight))) return;
      if (!(await walkTo(rewindTo, 30, current))) return;
      if (!(await walkTo(length, 40, current))) return;

      run.current = null;
      dispatch({ type: "restore", state: snapshot });
      setHint(null);
      latest.current.onDone();
    };

    let timer = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        timer = window.setTimeout(() => {
          if (touched.current) return;
          markDemoSeen();
          void play();
        }, TIMING.demoDelayMs);
      },
      { threshold: 0.5 },
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      if (run.current) run.current.cancelled = true;
    };
  }, [latest]);

  return { hint, stop };
}
