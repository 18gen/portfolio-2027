/** The words around the biography, which a page may translate. The biography itself stays in English. */
export interface BioFrameCopy {
  section: string;
  reset: string;
  /** The how-to above the text, run together: each lead in bold, then the rest. */
  hints: readonly { lead: string; rest: string }[];
  /** The mark beside the reset button while the biography is still being built. */
  status: string;
}

export const COPY = {
  section: "Interactive biography",
  reset: "Reset the biography",
  text: "Biography text. Pick words to steer what comes next.",
  knob: "Head of the text: drag to write or rewind, hold for the tendency dial",
  removeTendency: (label: string) => `Remove ${label}`,
  wordCount: (count: number) => `${count} words`,
  noMore: "no more facts",
  droppedPicks: (count: number) => `dropped ${count} ${count === 1 ? "pick" : "picks"}`,
  pickedAtRandom: (count: number) => `picked ${count} at random`,
  nothingToPick: "nothing to pick yet",
  hints: [
    { lead: "Drag ⊕", rest: " to write. " },
    { lead: "Click a word", rest: " to steer what's next." },
  ],
  status: "In development",
} as const satisfies BioFrameCopy & Record<string, unknown>;

/** How fast the stand-in model writes. Restored words come back faster than new ones are written. */
export const MODEL = { firstWordMs: 180, wordMs: 38, cachedMs: 25 } as const;

export const GESTURE = {
  /** Movement before pressing ⊕ turns into a drag. */
  dragPx: 5,
  /** Holding ⊕ this long without moving opens the tendency dial. */
  holdMs: 450,
  /** Two taps on ⊕ closer together than this are a double-click. */
  doubleTapMs: 320,
  /** Around ⊕ the cursor aims at nothing, so pressing ⊕ never picks a word. */
  quietPx: 18,
  /** How far outside the text the cursor still aims at it. */
  aimMarginPx: 48,
  /** Below the text and this close to ⊕, a dotted line points from the cursor back to ⊕. */
  tetherPx: { min: 24, max: 240 },
} as const;

export const TIMING = {
  /** How long the readout stays after writing stops. */
  readoutMs: 900,
  blockedMs: 1600,
  /** How long ⊕ shows the word count after a drop or a key press. */
  countMs: 1100,
  noteMs: 1400,
  /** Random picks land one after another, so each line visibly reaches out from ⊕. */
  randomPickMs: 170,
  enterStaggerMs: 40,
} as const;

/** The tendency dial: a half ellipse; `dead` is the share of its radius around ⊕ that sets nothing. */
export const DIAL = { rx: 176, ry: 124, dead: 0.24 } as const;

/** Monospace glyphs at 12px are about this wide; enough to keep short labels inside the canvas. */
export const MONO_CHAR_PX = 7.4;

/** A random pick's line draws out from ⊕, then the word stays orange a moment before settling to white. */
export const FLASH = { drawMs: 260, holdMs: 750 } as const;
