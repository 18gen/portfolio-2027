import { useEffect, useRef, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";

import { GESTURE } from "../constants";
import { lockCursor } from "../dom";
import type { Point } from "../geometry";
import type { BioSession } from "../session";

interface Gesture {
  pointerId: number;
  target: HTMLElement;
  start: Point;
  /** Where on ⊕ it was grabbed, so it does not jump to the pointer. */
  grab: Point;
  dragging: boolean;
}

const KEY_STEP: Record<string, 1 | -1> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
const LARGE_STEP = 5;

/** Pointer and keyboard handling for ⊕. */
export function useKnobControls(session: BioSession) {
  const gesture = useRef<Gesture | null>(null);

  const finish = (pointerId?: number) => {
    const current = gesture.current;
    if (!current || (pointerId !== undefined && pointerId !== current.pointerId)) return;
    gesture.current = null;
    if (current.target.hasPointerCapture(current.pointerId)) current.target.releasePointerCapture(current.pointerId);
    lockCursor(null);
    session.dropKnob();
  };

  useEffect(() => {
    const onBlur = () => {
      const current = gesture.current;
      if (!current) return;
      gesture.current = null;
      lockCursor(null);
      session.dropKnob();
    };
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("blur", onBlur);
      lockCursor(null);
    };
  }, [session]);

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0) return;
      event.preventDefault();
      const box = event.currentTarget.getBoundingClientRect();
      event.currentTarget.setPointerCapture(event.pointerId);
      gesture.current = {
        pointerId: event.pointerId,
        target: event.currentTarget,
        start: { x: event.clientX, y: event.clientY },
        grab: { x: event.clientX - (box.left + box.width / 2), y: event.clientY - (box.top + box.height / 2) },
        dragging: false,
      };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const current = gesture.current;
      if (!current || current.pointerId !== event.pointerId) return;
      // Released outside the window: no pointerup will arrive.
      if (event.pointerType === "mouse" && !(event.buttons & 1)) return finish(event.pointerId);
      if (!current.dragging) {
        if (Math.hypot(event.clientX - current.start.x, event.clientY - current.start.y) < GESTURE.dragPx) return;
        current.dragging = true;
        lockCursor("none");
        session.grabKnob();
      }
      session.moveKnob({ x: event.clientX - current.grab.x, y: event.clientY - current.grab.y });
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => finish(event.pointerId),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => finish(event.pointerId),
    onLostPointerCapture: (event: PointerEvent<HTMLElement>) => finish(event.pointerId),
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
