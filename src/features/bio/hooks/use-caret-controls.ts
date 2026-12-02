import { useState, type Dispatch, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";

import { useLatest } from "@/hooks/use-latest";
import { usePointerDrag } from "@/hooks/use-pointer-drag";

import { DRAG, KEYS } from "../constants";
import type { BioAction } from "../model/reducer";
import type { BioState } from "../model/types";

interface CaretControlsOptions {
  state: BioState;
  dispatch: Dispatch<BioAction>;
  touch: boolean;
  onInteract: () => void;
}

/** How far past either end the caret is being pulled, as a small rubber-band offset. */
function overshootOf(target: number, state: BioState): number {
  const past =
    target < state.seedCount
      ? target - state.seedCount
      : state.atEnd && target > state.words.length
        ? target - state.words.length
        : 0;
  return Math.max(-DRAG.overshootPx, Math.min(DRAG.overshootPx, past * 1.5));
}

const KEY_DIRECTION: Record<string, 1 | -1> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };

/** Drag right to write the next words, left to erase; arrow keys do the same one word at a time. */
export function useCaretControls({ state, dispatch, touch, onInteract }: CaretControlsOptions) {
  const [hovered, setHovered] = useState(false);
  const [focusVisible, setFocusVisible] = useState(false);
  const [overshoot, setOvershoot] = useState(0);
  const latestState = useLatest(state);
  const stepPx = touch ? DRAG.caretStepPx.touch : DRAG.caretStepPx.pointer;

  const drag = usePointerDrag<{ length: number }>({
    cursor: "ew-resize",
    start() {
      onInteract();
      return { length: state.words.length };
    },
    move({ length }, delta) {
      const target = length + Math.round(delta.x / stepPx);
      dispatch({ type: "setLength", length: target });
      setOvershoot(overshootOf(target, latestState.current));
    },
    end() {
      setOvershoot(0);
    },
  });

  const active = drag.active !== null;

  return {
    active,
    showsCount: active || hovered || focusVisible,
    overshoot,
    props: {
      ...drag.handlers,
      onPointerEnter(event: PointerEvent<HTMLElement>) {
        if (touch || event.pointerType === "touch") return;
        onInteract();
        setHovered(true);
      },
      onPointerLeave() {
        setHovered(false);
      },
      onFocus(event: FocusEvent<HTMLElement>) {
        setFocusVisible(event.currentTarget.matches(":focus-visible"));
      },
      onBlur() {
        setFocusVisible(false);
      },
      onKeyDown(event: KeyboardEvent<HTMLElement>) {
        const direction = KEY_DIRECTION[event.key];
        if (!direction) return;
        event.preventDefault();
        onInteract();
        dispatch({ type: "changeLength", delta: direction * (event.shiftKey ? KEYS.caretStepLarge : 1) });
      },
    },
  };
}
