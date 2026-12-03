import { describe, expect, it } from "vitest";

import { lengthAt, linesOf, wordAt, type Box } from "./geometry";

const LINE = 30;
const word = (left: number, right: number, row: number): Box => ({ left, right, top: row * LINE + 8, bottom: row * LINE + 22 });

// Two lines: [0–40] [50–90] [100–140] / [0–60] [70–100]
const BOXES = [word(0, 40, 0), word(50, 90, 0), word(100, 140, 0), word(0, 60, 1), word(70, 100, 1)];

describe("linesOf", () => {
  it("groups words that share a line", () => {
    expect(linesOf(BOXES).map((line) => line.words.map((w) => w.index))).toEqual([[0, 1, 2], [3, 4]]);
  });
});

describe("lengthAt", () => {
  it("counts no words above the text and all of them below it", () => {
    expect(lengthAt(BOXES, { x: 200, y: -40 }, LINE)).toBe(0);
    expect(lengthAt(BOXES, { x: 0, y: 200 }, LINE)).toBe(5);
  });

  it("counts a word once the point passes the chosen part of it", () => {
    const inSecondWord = { x: 75, y: 15 };
    expect(lengthAt(BOXES, inSecondWord, LINE, "start")).toBe(2);
    expect(lengthAt(BOXES, inSecondWord, LINE, "middle")).toBe(2);
    expect(lengthAt(BOXES, inSecondWord, LINE, "end")).toBe(1);
  });

  it("counts the whole line once the point is past its last word", () => {
    expect(lengthAt(BOXES, { x: 400, y: 15 }, LINE)).toBe(3);
  });

  it("uses the line nearest the point", () => {
    expect(lengthAt(BOXES, { x: 65, y: 44 }, LINE, "end")).toBe(4);
  });

  it("is zero when there are no words", () => {
    expect(lengthAt([], { x: 0, y: 0 }, LINE)).toBe(0);
  });
});

describe("wordAt", () => {
  it("finds the word under a point, with a little slack", () => {
    expect(wordAt(BOXES, { x: 52, y: 15 })).toBe(1);
    expect(wordAt(BOXES, { x: 94, y: 15 })).toBe(1);
    expect(wordAt(BOXES, { x: 44, y: 15 })).toBe(0);
    expect(wordAt(BOXES, { x: 200, y: 15 })).toBeNull();
  });
});
