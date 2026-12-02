import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from "react";

import { usePointerDrag } from "@/hooks/use-pointer-drag";

import { DRAG, KEYS } from "../constants";
import { EDGE_SLIDER_SELECTOR, findWordElement, wordElement } from "../dom";
import type { BioAction } from "../model/reducer";
import type { Word } from "../model/types";

interface WordControlsOptions {
  words: readonly Word[];
  dispatch: Dispatch<BioAction>;
  touch: boolean;
  containerRef: RefObject<HTMLElement | null>;
  onInteract: () => void;
  onWeightChange: () => void;
}

/** Hover, drag (mouse), tap-to-select (touch) and roving keyboard focus for the words. */
export function useWordControls({ words, dispatch, touch, containerRef, onInteract, onWeightChange }: WordControlsOptions) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [roving, setRoving] = useState(0);
  const lastPointerType = useRef("mouse");

  const hit = (target: EventTarget | null) => findWordElement(containerRef.current, target);

  const drag = usePointerDrag<{ index: number; origin: number }>({
    cursor: "ns-resize",
    start(event) {
      lastPointerType.current = event.pointerType;
      const word = hit(event.target);
      if (!word) return null;
      onInteract();
      if (touch || event.pointerType === "touch") return null;
      setHovered(word.index);
      setRoving(word.index);
      return { index: word.index, origin: words[word.index].weight };
    },
    move({ index, origin }, delta, event) {
      const range = DRAG.weightRangePx * (event.shiftKey ? DRAG.fineFactor : 1);
      dispatch({ type: "setWeight", index, weight: origin - delta.y / range });
    },
    end(_, moved) {
      if (moved) onWeightChange();
    },
  });

  const focusWord = (index: number) => {
    const next = Math.max(0, Math.min(words.length - 1, index));
    setRoving(next);
    wordElement(containerRef.current, next)?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const word = hit(event.target);
    if (!word) return;
    const step = event.shiftKey ? KEYS.weightStepLarge : KEYS.weightStep;
    switch (event.key) {
      case "ArrowLeft":
        focusWord(word.index - 1);
        break;
      case "ArrowRight":
        focusWord(word.index + 1);
        break;
      case "Home":
        focusWord(0);
        break;
      case "End":
        focusWord(words.length - 1);
        break;
      case "ArrowUp":
      case "ArrowDown":
        onInteract();
        dispatch({ type: "nudgeWeight", index: word.index, delta: event.key === "ArrowUp" ? step : -step });
        onWeightChange();
        break;
      case "Escape":
        setSelected(null);
        return;
      default:
        return;
    }
    event.preventDefault();
  };

  useEffect(() => {
    if (selected === null) return;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest(EDGE_SLIDER_SELECTOR) || findWordElement(containerRef.current, target)) return;
      setSelected(null);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [selected, containerRef]);

  const reset = () => {
    setHovered(null);
    setSelected(null);
    setRoving(0);
  };

  const groupProps = {
    ...drag.handlers,
    onKeyDown,
    onPointerOver(event: PointerEvent<HTMLElement>) {
      if (touch || event.pointerType === "touch" || drag.active) return;
      setHovered(hit(event.target)?.index ?? null);
    },
    onPointerLeave() {
      if (!drag.active) setHovered(null);
    },
    onClick(event: MouseEvent<HTMLElement>) {
      if (!touch && lastPointerType.current !== "touch") return;
      const word = hit(event.target);
      if (!word) return;
      setSelected((current) => (current === word.index ? null : word.index));
      setRoving(word.index);
    },
    onFocus(event: FocusEvent<HTMLElement>) {
      const word = hit(event.target);
      if (word?.element.matches(":focus-visible")) setFocused(word.index);
    },
    onBlur() {
      setFocused(null);
    },
  };

  return {
    held: drag.active?.index ?? null,
    hovered,
    selected,
    focused,
    tabbable: Math.min(roving, words.length - 1),
    reset,
    groupProps,
  };
}
