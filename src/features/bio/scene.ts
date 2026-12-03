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

export interface Fx {
  cross: Crosshair;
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
  const { view, layout, origin } = snapshot;
  if (!layout) return null;
  const knob = knobPoint(snapshot);
  const onKnob = view.dragging || (view.knobHover && !view.press);
  const at = onKnob && knob ? { x: origin.x + knob.x, y: origin.y + knob.y } : view.pointer;
  if (!at) return null;
  const inside =
    at.x >= origin.x && at.x <= origin.x + layout.width && at.y >= origin.y && at.y <= origin.y + layout.height;
  if (!inside) return null;

  const parts = readoutParts(snapshot);
  return {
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

export interface Links {
  /** While a press writes, a thin hot line from ⊕ to the cursor. */
  pull: Segment | null;
}

/** Everything drawn between ⊕ and the text, in canvas coordinates. */
export function linksScene(snapshot: Snapshot): Links | null {
  const { view, origin } = snapshot;
  const knob = knobPoint(snapshot);
  if (!knob) return null;
  const toCanvas = (p: Point) => ({ x: p.x - origin.x, y: p.y - origin.y });
  return {
    pull: view.press?.point ? segmentFrom(knob, toCanvas(view.press.point)) : null,
  };
}
