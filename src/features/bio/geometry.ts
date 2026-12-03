/** A word's box, measured in any one coordinate space. */
export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface Point {
  x: number;
  y: number;
}

/** Which part of a word a point must pass for the word to count as reached. */
export type Edge = "start" | "middle" | "end";

interface Line {
  cy: number;
  words: { index: number; box: Box }[];
}

const SAME_LINE_PX = 4;

/** Groups word boxes, given in reading order, into lines. */
export function linesOf(boxes: readonly Box[]): Line[] {
  const lines: Line[] = [];
  boxes.forEach((box, index) => {
    const cy = (box.top + box.bottom) / 2;
    const line = lines.at(-1);
    if (line && Math.abs(line.cy - cy) < SAME_LINE_PX) line.words.push({ index, box });
    else lines.push({ cy, words: [{ index, box }] });
  });
  return lines;
}

const reachOf = (box: Box, edge: Edge) =>
  edge === "start" ? box.left : edge === "end" ? box.right : (box.left + box.right) / 2;

/**
 * How many words the text has if it ends at `point`: every word the point has passed in reading
 * order. Above the first line that is none; below the last line it is all of them.
 */
export function lengthAt(boxes: readonly Box[], point: Point, lineHeight: number, edge: Edge = "middle"): number {
  const lines = linesOf(boxes);
  const first = lines[0];
  const last = lines.at(-1);
  if (!first || !last) return 0;
  const half = lineHeight / 2;
  if (point.y < first.cy - half) return 0;
  if (point.y > last.cy + half) return boxes.length;

  const line = lines.reduce((best, l) => (Math.abs(l.cy - point.y) < Math.abs(best.cy - point.y) ? l : best));
  const next = line.words.find(({ box }) => point.x < reachOf(box, edge));
  return next ? next.index : line.words.at(-1)!.index + 1;
}

const HIT_PX = { x: 5, y: 7 };

/** The word under a point, with a little slack around each word. */
export function wordAt(boxes: readonly Box[], point: Point): number | null {
  const index = boxes.findIndex(
    (box) =>
      point.x >= box.left - HIT_PX.x &&
      point.x <= box.right + HIT_PX.x &&
      point.y >= box.top - HIT_PX.y &&
      point.y <= box.bottom + HIT_PX.y,
  );
  return index === -1 ? null : index;
}
