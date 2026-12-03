import { COPY, FLASH, MONO_CHAR_PX } from "./constants";
import type { Dial } from "./dial";
import type { Box, Point } from "./geometry";
import { POLES } from "./model/content";
import type { BioState, PoleId } from "./model/types";
import type { Snapshot, View } from "./session";

/** ⊕ rests just after the last word unless it is held or was dropped somewhere. */
export function knobPoint({ view, layout }: Snapshot): Point | null {
  return view.knobAt ?? layout?.end ?? null;
}

/** The word the cursor aims at, unless it was just clicked; otherwise the word focused from the keyboard. */
export function aimedWord({ aim, quiet, focused }: Pick<View, "aim" | "quiet" | "focused">): number | null {
  return aim && aim.index !== null && aim.index !== quiet ? aim.index : focused;
}

/** The note beside ⊕: the word count while ⊕ is hovered or focused, or just after it moved the text. */
export function knobLabel(snapshot: Snapshot): { text: string; at: Point } | null {
  const { view, state } = snapshot;
  const knob = knobPoint(snapshot);
  if (!knob || view.rewindFrom !== null || view.writing || view.dragging || view.dial) return null;
  if (view.now < view.readoutUntil) return null;
  const at = { x: knob.x + 18, y: knob.y + 14 };
  if (view.note && view.now < view.note.until) return { text: view.note.text, at };
  if (!view.knobHover && !view.knobFocus && view.now >= view.countUntil) return null;
  return { text: COPY.wordCount(state.words.length), at };
}

export type ReadoutTone = "live" | "count" | "unit" | "speed";

export interface ReadoutPart {
  text: string;
  tone: ReadoutTone;
  /** Space before this part, in px. */
  gap?: number;
}

/** Words per second over the current run; "--" until there are two words to measure between. */
function speedOf(times: readonly number[]): string {
  if (times.length < 2) return "--";
  return String(Math.round(((times.length - 1) / (times[times.length - 1] - times[0])) * 1000));
}

/** What sits at the cursor's lower right: "+5 words  24 w/s" while writing, or how far a rewind went. */
export function readoutParts({ state, view }: Snapshot): ReadoutPart[] | null {
  const count = state.words.length;
  if (view.rewindFrom !== null) {
    const delta = count - view.rewindFrom;
    return [
      { text: `${delta < 0 ? "−" : "+"}${Math.abs(delta)}`, tone: "live" },
      { text: "words", tone: "unit", gap: 5 },
    ];
  }
  if (view.now < view.blockedUntil) return [{ text: COPY.noMore, tone: "speed" }];
  if (!view.writing && view.now >= view.readoutUntil) return null;
  const written = Math.max(0, count - (view.run?.start ?? count));
  return [
    { text: `+${written}`, tone: view.writing ? "live" : "count" },
    { text: "words", tone: "unit", gap: 5 },
    { text: `${speedOf(view.run?.times ?? [])} w/s`, tone: "speed", gap: 12 },
  ];
}

export interface Crosshair {
  /** Centre, in client coordinates. */
  x: number;
  y: number;
  /** Empty space around the centre, so the lines never cross on top of what is pointed at. */
  gap: number;
  /** The horizontal line starts just left of the canvas; the cursor's lines span only the biography. */
  left: number;
  hot: boolean;
}

/** Strengths to show: the slice being edited follows the cursor, the others keep what is set. */
export function dialValues(state: BioState, dial: Dial): Record<PoleId, number> {
  const strength = (pole: PoleId) => state.tendencies.find((t) => t.pole === pole)?.strength ?? 0;
  return Object.fromEntries(
    POLES.map(({ id }) => [id, dial.pole === id ? dial.strength : strength(id)]),
  ) as Record<PoleId, number>;
}

export interface Fx {
  dial: { dial: Dial; values: Record<PoleId, number> } | null;
  cross: Crosshair | null;
  dot: { x: number; y: number; hot: boolean } | null;
  readout: { x: number; y: number; parts: ReadoutPart[] } | null;
}

const CROSS_GAP = 10;
const KNOB_GAP = 24;
const CROSS_OVERHANG = 24;
const READOUT_OFFSET = { x: 14, y: 26 };

/**
 * The cursor: a white dot with a crosshair through it, faint white normally and hot while ⊕ is
 * dragged. Over ⊕ the dot gets out of the way and the crosshair centres on ⊕ itself.
 */
export function fxScene(snapshot: Snapshot): Fx | null {
  const { view, layout, origin, state } = snapshot;
  if (!layout) return null;
  // While the dial is open it is all there is, with a plain dot for the cursor.
  if (view.dial) {
    return {
      dial: { dial: view.dial, values: dialValues(state, view.dial) },
      cross: null,
      dot: view.pointer && { ...view.pointer, hot: false },
      readout: null,
    };
  }
  const knob = knobPoint(snapshot);
  const onKnob = view.dragging || (view.knobHover && !view.press);
  const at = onKnob && knob ? { x: origin.x + knob.x, y: origin.y + knob.y } : view.pointer;
  if (!at) return null;
  const inside =
    at.x >= origin.x && at.x <= origin.x + layout.width && at.y >= origin.y && at.y <= origin.y + layout.height;
  if (!inside) return null;

  const parts = readoutParts(snapshot);
  return {
    dial: null,
    cross: {
      x: Math.round(at.x) + 0.5,
      y: Math.round(at.y) + 0.5,
      gap: onKnob ? KNOB_GAP : CROSS_GAP,
      left: origin.x - CROSS_OVERHANG,
      hot: view.dragging,
    },
    dot: onKnob ? null : { x: at.x, y: at.y, hot: view.overWord || view.press !== null },
    readout:
      parts && view.pointer
        ? { x: view.pointer.x + READOUT_OFFSET.x, y: view.pointer.y + READOUT_OFFSET.y, parts }
        : null,
  };
}

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** Lines leave ⊕ from just outside its halo. */
const KNOB_CLEARANCE = 12;

function segmentFrom(from: Point, to: Point): Segment | null {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const start = { x: from.x + Math.cos(angle) * KNOB_CLEARANCE, y: from.y + Math.sin(angle) * KNOB_CLEARANCE };
  if (Math.hypot(to.x - start.x, to.y - start.y) < 4) return null;
  return { x1: start.x, y1: start.y, x2: to.x, y2: to.y };
}

export interface WordLink {
  key: string;
  /** "link": picked, in white; "aim": under the cursor, in orange. */
  tone: "link" | "aim";
  line: Segment | null;
  underline: Segment | null;
}

/**
 * A word's underline, and its line from ⊕ to whichever end of the underline is nearer. `reach` below 1
 * draws the line only part of the way out, with no underline yet.
 */
export function wordLink(box: Box, knob: Point, underline: boolean, reach = 1): Pick<WordLink, "line" | "underline"> {
  const y = Math.round(box.bottom - 1) + 0.5;
  const nearLeft = Math.hypot(knob.x - box.left, knob.y - y) < Math.hypot(knob.x - box.right, knob.y - y);
  const end = { x: nearLeft ? box.left : box.right, y };
  if (reach < 1) {
    return { line: segmentFrom(knob, { x: knob.x + (end.x - knob.x) * reach, y: knob.y + (end.y - knob.y) * reach }), underline: null };
  }
  return { line: segmentFrom(knob, end), underline: underline ? { x1: box.left, y1: y, x2: box.right, y2: y } : null };
}

export interface Links {
  words: WordLink[];
  /** Over the text but not over a word, the orange line runs to the cursor itself. */
  aim: Segment | null;
  /** While a press writes, a thin hot line from ⊕ to the cursor. */
  pull: Segment | null;
  /** Near ⊕ and below the text, a dotted line from ⊕ to the cursor, fainter further away. */
  tether: (Segment & { opacity: number }) | null;
  /** Holding ⊕: a ring fills around it until the dial opens. */
  ring: { cx: number; cy: number; r: number; progress: number } | null;
}

const RING_R = 19;
const TETHER_INSET = { knob: 14, cursor: 9 };

function tetherOf(knob: Point, to: Point, strength: number) {
  const angle = Math.atan2(to.y - knob.y, to.x - knob.x);
  return {
    x1: knob.x + Math.cos(angle) * TETHER_INSET.knob,
    y1: knob.y + Math.sin(angle) * TETHER_INSET.knob,
    x2: to.x - Math.cos(angle) * TETHER_INSET.cursor,
    y2: to.y - Math.sin(angle) * TETHER_INSET.cursor,
    opacity: 0.18 + 0.5 * strength,
  };
}

/** Everything drawn between ⊕ and the text, in canvas coordinates. */
export function linksScene(snapshot: Snapshot): Links | null {
  const { view, origin, state, layout } = snapshot;
  const knob = knobPoint(snapshot);
  if (!knob || !layout) return null;
  const toCanvas = (p: Point) => ({ x: p.x - origin.x, y: p.y - origin.y });
  const aimed = aimedWord(view);
  const picked = new Set(state.links);

  const words: WordLink[] = [];
  state.words.forEach((word, index) => {
    const box = layout.boxes[index];
    if (!box || !picked.has(word.id) || index === aimed) return;
    const since = view.flashes.get(word.id);
    if (since === undefined) words.push({ key: word.id, tone: "link", ...wordLink(box, knob, true) });
    else words.push({ key: word.id, tone: "aim", ...wordLink(box, knob, true, Math.max(0, (view.now - since) / FLASH.drawMs)) });
  });
  const aimedBox = aimed === null ? undefined : layout.boxes[aimed];
  if (aimed !== null && aimedBox) {
    // A word not picked yet turns orange itself instead of getting an underline.
    words.push({ key: "aim", tone: "aim", ...wordLink(aimedBox, knob, picked.has(state.words[aimed]?.id ?? "")) });
  }

  return {
    words,
    aim: view.aim && aimed === null && view.aim.index === null ? segmentFrom(knob, view.aim.point) : null,
    pull: view.press?.point ? segmentFrom(knob, toCanvas(view.press.point)) : null,
    tether:
      view.tether !== null && view.pointer && !view.dragging && !view.press && !view.dial
        ? tetherOf(knob, toCanvas(view.pointer), view.tether)
        : null,
    ring: view.hold > 0 ? { cx: knob.x, cy: knob.y, r: RING_R, progress: view.hold } : null,
  };
}

export interface Chip {
  pole: PoleId;
  label: string;
  percent: string;
  x: number;
  y: number;
}

const CHIP = { gapPx: 28, insetPx: 12, height: 24, spacing: 26, paddingPx: 36 };

/** Set tendencies are pinned beside the line where they were set, stacked when they would overlap. */
export function chipsScene({ state, layout }: Snapshot): Chip[] {
  if (!layout) return [];
  const used: number[] = [];
  return state.tendencies.map((tendency) => {
    const pole = POLES.find(({ id }) => id === tendency.pole);
    const label = (pole?.label ?? tendency.pole).toLowerCase();
    const percent = `${Math.round(tendency.strength * 100)}%`;
    const anchor = layout.boxes[Math.min(tendency.at, state.words.length) - 1];
    let y = (anchor ? (anchor.top + anchor.bottom) / 2 : layout.end.y) - CHIP.height / 2;
    while (used.some((u) => Math.abs(u - y) < CHIP.height)) y += CHIP.spacing;
    used.push(y);
    const width = CHIP.paddingPx + `${label} ${percent} ×`.length * MONO_CHAR_PX;
    const x = Math.max(CHIP.insetPx, Math.min(layout.text.right + CHIP.gapPx, layout.width - CHIP.insetPx - width));
    return { pole: tendency.pole, label, percent, x, y };
  });
}
