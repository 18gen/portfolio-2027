import { useState, type FocusEvent, type KeyboardEvent } from "react";

import { wordElement, wordIndexOf } from "../dom";
import type { BioSession } from "../session";

const KEY_STEP: Record<string, 1 | -1> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** The words are one tab stop: arrow keys move between them, Enter or Space picks or drops one. */
export function useWordKeys(session: BioSession, count: number) {
  const [roving, setRoving] = useState(0);

  const focusWord = (group: HTMLElement, index: number) =>
    wordElement(group, Math.max(0, Math.min(count - 1, index)))?.focus();

  return {
    tabbable: Math.min(roving, count - 1),
    groupProps: {
      onFocus(event: FocusEvent<HTMLElement>) {
        const index = wordIndexOf(event.target);
        if (index === null) return;
        setRoving(index);
        session.focusWord(event.target.matches(":focus-visible") ? index : null);
      },
      onBlur() {
        session.focusWord(null);
      },
      onKeyDown(event: KeyboardEvent<HTMLElement>) {
        const index = wordIndexOf(event.target);
        if (index === null) return;
        const step = KEY_STEP[event.key];
        const to = step ? index + step : event.key === "Home" ? 0 : event.key === "End" ? count - 1 : null;
        if (to !== null) {
          event.preventDefault();
          focusWord(event.currentTarget, to);
        } else if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          session.toggleWord(index);
        }
      },
    },
  };
}
