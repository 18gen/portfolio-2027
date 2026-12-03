export const COPY = {
  section: "Interactive biography",
  eyebrow: "An interactive biography",
  reset: "Reset the biography",
  text: "Biography text",
  knob: "Head of the text: drag to write or rewind, hold for the tendency dial",
  removeTendency: (label: string) => `Remove ${label}`,
  wordCount: (count: number) => `${count} words`,
  noMore: "no more facts",
  hint: "Drag ⊕ ahead of the text to keep writing, or back to rewind.",
} as const;

/** How fast the stand-in model writes. Restored words come back faster than new ones are written. */
export const MODEL = { firstWordMs: 180, wordMs: 38, cachedMs: 25 } as const;

export const GESTURE = {
  /** Movement before pressing ⊕ turns into a drag. */
  dragPx: 5,
  /** Holding ⊕ this long without moving opens the tendency dial. */
  holdMs: 450,
  /** Around ⊕ the cursor aims at nothing, so pressing ⊕ never picks a word. */
  quietPx: 18,
  /** How far outside the text the cursor still aims at it. */
  aimMarginPx: 48,
} as const;

export const TIMING = {
  /** How long the readout stays after writing stops. */
  readoutMs: 900,
  blockedMs: 1600,
  /** How long ⊕ shows the word count after a drop or a key press. */
  countMs: 1100,
  enterStaggerMs: 40,
} as const;

/** The tendency dial: a half ellipse; `dead` is the share of its radius around ⊕ that sets nothing. */
export const DIAL = { rx: 176, ry: 124, dead: 0.24 } as const;

/** Monospace glyphs at 12px are about this wide; enough to keep short labels inside the canvas. */
export const MONO_CHAR_PX = 7.4;
