import type { PointerEvent } from "react";

import type { BioSession } from "../session";

const overWord = (target: EventTarget) => target instanceof Element && target.closest("[data-word-index]") !== null;

/** Pointer handling for the writing surface. */
export function useCanvasControls(session: BioSession) {
  return {
    onPointerMove(event: PointerEvent<HTMLElement>) {
      session.point({ x: event.clientX, y: event.clientY }, overWord(event.target));
    },
    onPointerLeave() {
      session.point(null);
    },
  };
}
