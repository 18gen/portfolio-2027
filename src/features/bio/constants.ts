export const COPY = {
  section: "Interactive biography",
  eyebrow: "An interactive biography",
  reset: "Reset the biography",
  text: "Biography text",
  caret: "Write or erase words",
  wordCount: (count: number) => `${count} words`,
  atEnd: "No more registered facts",
  hintCaret: { before: "Drag the", glyph: "bar", after: "at the end to keep writing." },
} as const;

export const DRAG = {
  caretStepPx: { pointer: 13, touch: 11 },
  overshootPx: 9,
} as const;

export const KEYS = {
  caretStepLarge: 5,
} as const;

export const TIMING = {
  appearStaggerMs: 34,
} as const;
