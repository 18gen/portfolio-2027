import { useRef, type PointerEvent } from "react";

import type { BioSession } from "../session";

const overWord = (target: EventTarget) => target instanceof Element && target.closest("[data-word-index]") !== null;
/** ⊕, chips and words handle their own presses. */
const handlesOwnPress = (target: EventTarget) =>
  target instanceof Element && target.closest("button, [data-word-index]") !== null;

/** Pointer handling for the writing surface: tracking the cursor, and pressing below the text to write. */
export function useCanvasControls(session: BioSession) {
  const pressing = useRef<number | null>(null);

  const endPress = (event: PointerEvent<HTMLElement>) => {
    if (pressing.current !== event.pointerId || event.target !== event.currentTarget) return;
    pressing.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    session.endPress();
  };

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0 || handlesOwnPress(event.target)) return;
      const point = { x: event.clientX, y: event.clientY };
      if (!session.writesAt(point)) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      pressing.current = event.pointerId;
      session.startPress(point);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const point = { x: event.clientX, y: event.clientY };
      if (pressing.current === event.pointerId) {
        // Released outside the window: no pointerup will arrive.
        if (event.pointerType === "mouse" && !(event.buttons & 1)) return endPress(event);
        session.movePress(point);
        return;
      }
      session.point(point, overWord(event.target));
    },
    onPointerLeave() {
      if (pressing.current === null) session.point(null);
    },
    onPointerUp: endPress,
    onPointerCancel: endPress,
    onLostPointerCapture: endPress,
  };
}
