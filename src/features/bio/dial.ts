import { DIAL } from "./constants";
import type { Point } from "./geometry";
import { POLES } from "./model/content";
import type { PoleId } from "./model/types";

export interface Dial {
  /** ⊕'s centre, in client coordinates. */
  center: Point;
  /** Opens upward when there is no room below. */
  flip: boolean;
  /** The tendency being edited, and its strength (0–1). */
  pole: PoleId | null;
  strength: number;
}

/** Where each slice sits on the half ellipse, in degrees counted from the right. */
const SLICES: Record<PoleId, { from: number; to: number }> = {
  future: { from: 0, to: 60 },
  personal: { from: 60, to: 120 },
  concise: { from: 120, to: 180 },
};

const FLIP_ROOM_PX = 90;
/** A little above the centre line still counts, so the outermost slices are easy to reach. */
const ABOVE_SLACK = 0.08;
const LABEL_OUT = 1.07;
const HUB_RING_R = 8;

const rad = (deg: number) => (deg * Math.PI) / 180;
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function openDial(center: Point, viewportHeight: number): Dial {
  return { center, flip: viewportHeight - center.y < DIAL.ry + FLIP_ROOM_PX, pole: null, strength: 0 };
}

/** The slice under the pointer picks the tendency; how far out it is, in ellipse terms, sets the strength. */
export function aimDial(dial: Dial, point: Point): Dial {
  const nx = (point.x - dial.center.x) / DIAL.rx;
  const ny = ((point.y - dial.center.y) * (dial.flip ? -1 : 1)) / DIAL.ry;
  const reach = Math.hypot(nx, ny);
  if (reach < DIAL.dead || ny < -ABOVE_SLACK) return { ...dial, pole: null, strength: 0 };
  const angle = (Math.atan2(Math.max(ny, 0), nx) * 180) / Math.PI;
  const pole = POLES.find(({ id }) => angle >= SLICES[id].from && angle <= SLICES[id].to)?.id ?? "concise";
  return { ...dial, pole, strength: clamp01((reach - DIAL.dead) / (1 - DIAL.dead)) };
}

export interface DialLabel {
  pole: PoleId;
  x: number;
  y: number;
  anchor: "start" | "middle" | "end";
  name: string;
  /** Shown while the slice is edited or has a value. */
  percent: string | null;
  hint: string;
  on: boolean;
}

export interface DialSlice {
  pole: PoleId;
  on: boolean;
  /** The filled wedge, and the ellipse its gradient spans; null when the tendency is unset. */
  fill: { path: string; rx: number; ry: number } | null;
  rim: string;
}

export interface DialShapes {
  center: Point;
  /** A dark pad under the dial and its labels; its edge fades out so it never reads as a box. */
  pad: { cx: number; cy: number; rx: number; ry: number };
  base: string;
  slices: DialSlice[];
  hub: string;
  hubRing: number;
  labels: DialLabel[];
}

/**
 * One quiet half ellipse with no dividers. Each tendency fills its slice from the centre and brightens
 * toward its edge; only the rim of the slice being edited turns orange; labels sit outside.
 */
export function dialShapes(dial: Dial, values: Readonly<Record<PoleId, number>>): DialShapes {
  const { x: cx, y: cy } = dial.center;
  const dir = dial.flip ? -1 : 1;
  const sweep = dial.flip ? 0 : 1;
  const at = (deg: number, k: number) => ({
    x: cx + Math.cos(rad(deg)) * DIAL.rx * k,
    y: cy + dir * Math.sin(rad(deg)) * DIAL.ry * k,
  });
  const arcTo = (deg: number, k: number) => {
    const p = at(deg, k);
    return `A${DIAL.rx * k} ${DIAL.ry * k} 0 0 ${sweep} ${p.x} ${p.y}`;
  };
  const wedge = (from: number, to: number, k: number) => {
    const p = at(from, k);
    return `M${cx} ${cy} L${p.x} ${p.y} ${arcTo(to, k)} Z`;
  };
  const arc = (from: number, to: number, k: number) => {
    const p = at(from, k);
    return `M${p.x} ${p.y} ${arcTo(to, k)}`;
  };
  const reach = (strength: number) => DIAL.dead + (1 - DIAL.dead) * strength;

  return {
    center: dial.center,
    pad: { cx, cy: cy + dir * DIAL.ry * 0.5, rx: DIAL.rx + 170, ry: DIAL.ry * 0.5 + 118 },
    base: wedge(0, 180, 1),
    slices: POLES.map(({ id }) => {
      const { from, to } = SLICES[id];
      const value = values[id];
      const k = reach(value);
      return {
        pole: id,
        on: dial.pole === id,
        fill: value > 0 ? { path: wedge(from, to, k), rx: DIAL.rx * k, ry: DIAL.ry * k } : null,
        rim: arc(from, to, 1),
      };
    }),
    hub: wedge(0, 180, DIAL.dead),
    hubRing: HUB_RING_R,
    labels: POLES.map(({ id, label, hint }) => {
      const on = dial.pole === id;
      const mid = (SLICES[id].from + SLICES[id].to) / 2;
      const anchor = mid > 100 ? "end" : mid < 80 ? "start" : "middle";
      const p = at(mid, anchor === "middle" ? 1 : LABEL_OUT);
      return {
        pole: id,
        x: p.x + (anchor === "end" ? -4 : anchor === "start" ? 4 : 0),
        y: anchor === "middle" ? p.y + (dial.flip ? -36 : 24) : p.y + (dial.flip ? -12 : 4),
        anchor,
        name: label,
        percent: on || values[id] > 0 ? `${Math.round(values[id] * 100)}%` : null,
        hint,
        on,
      };
    }),
  };
}
