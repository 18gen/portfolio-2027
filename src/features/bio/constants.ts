export const COPY = {
  section: "Interactive biography",
  eyebrow: "An interactive biography",
  reset: "Reset the biography",
  text: "Biography text",
  caret: "Write or erase words",
  wordWeight: (word: string) => `${word} weight`,
  wordCount: (count: number) => `${count} words`,
  atEnd: "No more registered facts",
  freshWeights: "Next words use the new weights",
  hintWeight: { pointer: "Drag any word up or down.", touch: "Tap any word, then use the slider." },
  hintCaret: { before: "Drag the", glyph: "bar", after: "at the end to keep writing." },
} as const;

export const DRAG = {
  /** Vertical distance for the full 0–1 weight range. */
  weightRangePx: 220,
  fineFactor: 4,
  caretStepPx: { pointer: 13, touch: 11 },
  overshootPx: 9,
} as const;

export const KEYS = {
  weightStep: 0.05,
  weightStepLarge: 0.25,
  caretStepLarge: 5,
} as const;

export const TIMING = {
  appearStaggerMs: 34,
  freshNoteMs: 1900,
  nudgeMs: 1500,
  demoDelayMs: 1500,
} as const;
