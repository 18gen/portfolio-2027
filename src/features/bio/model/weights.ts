export const DEFAULT_WEIGHT = 0.5;

type Rgb = readonly [number, number, number];

/** Gray (0) → white (0.5) → yellow → orange → red (1). */
const RAMP: readonly (readonly [stop: number, color: Rgb])[] = [
  [0, [128, 128, 132]],
  [0.5, [255, 255, 255]],
  [0.66, [250, 214, 120]],
  [0.82, [240, 160, 84]],
  [1, [236, 84, 72]],
];

const rgb = ([r, g, b]: Rgb) => `rgb(${r} ${g} ${b})`;

export const WEIGHT_GRADIENT_STOPS = RAMP.map(([stop, color]) => `${rgb(color)} ${stop * 100}%`).join(", ");

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function isDefaultWeight(weight: number): boolean {
  return Math.abs(weight - DEFAULT_WEIGHT) < 0.005;
}

export function weightColor(weight: number): string {
  const w = clamp01(weight);
  const upper = RAMP.findIndex(([stop]) => w <= stop);
  if (upper <= 0) return rgb(RAMP[0][1]);
  const [lowStop, low] = RAMP[upper - 1];
  const [highStop, high] = RAMP[upper];
  const t = (w - lowStop) / (highStop - lowStop);
  const mix = (i: 0 | 1 | 2) => Math.round(low[i] + (high[i] - low[i]) * t);
  return rgb([mix(0), mix(1), mix(2)]);
}
