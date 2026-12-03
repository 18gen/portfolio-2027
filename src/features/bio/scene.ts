import { COPY } from "./constants";
import type { Point } from "./geometry";
import type { Snapshot } from "./session";

/** ⊕ rests just after the last word unless it is held or was dropped somewhere. */
export function knobPoint({ view, layout }: Snapshot): Point | null {
  return view.knobAt ?? layout?.end ?? null;
}

/** The note beside ⊕: the word count while ⊕ is hovered or focused, or just after it moved the text. */
export function knobLabel(snapshot: Snapshot): { text: string; at: Point } | null {
  const { view, state } = snapshot;
  const knob = knobPoint(snapshot);
  if (!knob || view.rewindFrom !== null || view.writing || view.dragging || view.now < view.readoutUntil) return null;
  if (!view.knobHover && !view.knobFocus && view.now >= view.countUntil) return null;
  return { text: COPY.wordCount(state.words.length), at: { x: knob.x + 18, y: knob.y + 14 } };
}
