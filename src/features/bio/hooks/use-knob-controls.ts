import { useEffect, useRef, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";

import { useLatest } from "@/hooks/use-latest";

import { GESTURE } from "../constants";
import { openDial } from "../dial";
import { lockCursor } from "../dom";
import type { Point } from "../geometry";
import type { BioSession } from "../session";

interface Gesture {
  pointerId: number;
  target: HTMLElement;
  start: Point;
  last: Point;
  /** ⊕'s centre when it was pressed, in client coordinates. */
  center: Point;
  since: number;
  /** Nothing yet; dragging ⊕; or held long enough to open the dial. */
  mode: "drag" | "dial" | null;
  frame: number;
}

const KEY_STEP: Record<string, 1 | -1> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
const LARGE_STEP = 5;

/**
 * ⊕: drag to write or rewind, hold for the tendency dial, double-click to drop every pick (or pick a
 * few at random); arrow keys step one word at a time.
 */
export function useKnobControls(session: BioSession) {
  const gesture = useRef<Gesture | null>(null);
  const lastTapAt = useRef(0);

  const end = (current: Gesture) => {
    gesture.current = null;
    cancelAnimationFrame(current.frame);
    if (current.target.hasPointerCapture(current.pointerId)) current.target.releasePointerCapture(current.pointerId);
    lockCursor(null);
    if (current.mode === "dial") return session.closeDial();
    if (!current.mode) {
      // Two quick taps on ⊕, with no drag and no hold, make a double-click.
      const now = performance.now();
      if (now - lastTapAt.current < GESTURE.doubleTapMs) {
        lastTapAt.current = 0;
        session.holdKnob(0);
        return session.toggleAllPicks();
      }
      lastTapAt.current = now;
    }
    session.dropKnob();
  };

  const finish = (event: PointerEvent<HTMLElement>) => {
    const current = gesture.current;
    if (current && current.pointerId === event.pointerId) end(current);
  };

  // Leaving the window mid-gesture ends it; no pointerup would arrive.
  const latestEnd = useLatest(end);
  useEffect(() => {
    const onBlur = () => {
      if (gesture.current) latestEnd.current(gesture.current);
    };
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("blur", onBlur);
      lockCursor(null);
    };
  }, [latestEnd]);

  /** Fills the hold ring; once full, without the pointer having moved, the dial opens. */
  const holdStep = (now: number) => {
    const current = gesture.current;
    if (!current || current.mode) return;
    const hold = Math.min(1, (now - current.since) / GESTURE.holdMs);
    if (hold < 1) {
      session.holdKnob(hold);
      current.frame = requestAnimationFrame(holdStep);
      return;
    }
    current.mode = "dial";
    lockCursor("none");
    session.openDial(openDial(current.center, window.innerHeight));
    session.aimDial(current.last);
  };

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0) return;
      event.preventDefault();
      const box = event.currentTarget.getBoundingClientRect();
      const point = { x: event.clientX, y: event.clientY };
      event.currentTarget.setPointerCapture(event.pointerId);
      gesture.current = {
        pointerId: event.pointerId,
        target: event.currentTarget,
        start: point,
        last: point,
        center: { x: box.left + box.width / 2, y: box.top + box.height / 2 },
        since: performance.now(),
        mode: null,
        frame: requestAnimationFrame(holdStep),
      };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const current = gesture.current;
      if (!current || current.pointerId !== event.pointerId) return;
      // Released outside the window: no pointerup will arrive.
      if (event.pointerType === "mouse" && !(event.buttons & 1)) return end(current);
      const point = { x: event.clientX, y: event.clientY };
      current.last = point;
      if (current.mode === "dial") return session.aimDial(point);
      if (!current.mode) {
        if (Math.hypot(point.x - current.start.x, point.y - current.start.y) < GESTURE.dragPx) return;
        current.mode = "drag";
        cancelAnimationFrame(current.frame);
        lockCursor("none");
        session.grabKnob();
      }
      // ⊕ keeps the offset it was grabbed at, so it does not jump to the pointer.
      session.moveKnob({ x: point.x - (current.start.x - current.center.x), y: point.y - (current.start.y - current.center.y) });
    },
    onPointerUp: finish,
    onPointerCancel: finish,
    onLostPointerCapture: finish,
    onPointerEnter(event: PointerEvent<HTMLElement>) {
      if (event.pointerType !== "touch") session.setKnobHover(true);
    },
    onPointerLeave() {
      session.setKnobHover(false);
    },
    onFocus(event: FocusEvent<HTMLElement>) {
      session.setKnobFocus(event.currentTarget.matches(":focus-visible"));
    },
    onBlur() {
      session.setKnobFocus(false);
    },
    onKeyDown(event: KeyboardEvent<HTMLElement>) {
      const step = KEY_STEP[event.key];
      if (!step) return;
      event.preventDefault();
      session.stepKnob(step * (event.shiftKey ? LARGE_STEP : 1));
    },
  };
}
