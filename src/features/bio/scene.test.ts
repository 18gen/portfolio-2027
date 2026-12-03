import { describe, expect, it } from "vitest";

import { mockGenerator } from "./model/mock-generator";
import { createInitialState, projectAhead } from "./model/reducer";
import { fxScene, knobPoint, readoutParts } from "./scene";
import { INITIAL_VIEW, type Layout, type Snapshot, type View } from "./session";

const LAYOUT: Layout = {
  boxes: [],
  lineHeight: 30,
  end: { x: 200, y: 15 },
  text: { left: 0, right: 600, top: 0, bottom: 30 },
  width: 800,
  height: 400,
};

const VIEW: View = { ...INITIAL_VIEW, now: 1000 };

function snapshot(view: Partial<View> = {}): Snapshot {
  const state = createInitialState();
  return {
    state,
    ahead: projectAhead(state, mockGenerator),
    ghosts: 0,
    typed: new Set(),
    view: { ...VIEW, ...view },
    layout: LAYOUT,
    origin: { x: 100, y: 50 },
  };
}

const text = (parts: ReturnType<typeof readoutParts>) => parts?.map((part) => part.text).join(" ");

describe("knobPoint", () => {
  it("rests at the end of the text until it is dropped somewhere", () => {
    expect(knobPoint(snapshot())).toEqual(LAYOUT.end);
    expect(knobPoint(snapshot({ knobAt: { x: 40, y: 90 } }))).toEqual({ x: 40, y: 90 });
  });
});

describe("readoutParts", () => {
  it("counts the words written in this run and their pace", () => {
    const count = createInitialState().words.length;
    const parts = readoutParts(snapshot({ writing: true, run: { start: count - 3, times: [0, 100, 200] } }));
    expect(text(parts)).toBe("+3 words 10 w/s");
    expect(parts?.[0].tone).toBe("live");
  });

  it("shows no speed until two words have arrived", () => {
    expect(text(readoutParts(snapshot({ writing: true, run: { start: 9, times: [0] } })))).toContain("-- w/s");
  });

  it("stays for a moment after writing stops, then goes", () => {
    expect(readoutParts(snapshot({ readoutUntil: 1500 }))?.[0].tone).toBe("count");
    expect(readoutParts(snapshot({ readoutUntil: 900 }))).toBeNull();
  });

  it("shows how far a rewind went", () => {
    const count = createInitialState().words.length;
    expect(text(readoutParts(snapshot({ rewindFrom: count + 4 })))).toBe("−4 words");
  });
});

describe("fxScene", () => {
  it("draws nothing while the pointer is outside the canvas", () => {
    expect(fxScene(snapshot({ pointer: { x: 50, y: 60 } }))).toBeNull();
  });

  it("puts a dot at the pointer, orange over a word", () => {
    expect(fxScene(snapshot({ pointer: { x: 300, y: 70 } }))?.dot).toEqual({ x: 300, y: 70, hot: false });
    expect(fxScene(snapshot({ pointer: { x: 300, y: 70 }, overWord: true }))?.dot?.hot).toBe(true);
  });

  it("centres on ⊕ with a wider gap and no dot while ⊕ is hovered", () => {
    const fx = fxScene(snapshot({ pointer: { x: 305, y: 70 }, knobHover: true }));
    expect(fx?.dot).toBeNull();
    expect(fx?.cross).toMatchObject({ x: 300.5, y: 65.5, gap: 24, hot: false });
  });

  it("keeps the dot orange and off ⊕ while pressing below the text", () => {
    const fx = fxScene(snapshot({ pointer: { x: 305, y: 70 }, knobHover: true, press: { min: 10, point: { x: 305, y: 70 } } }));
    expect(fx?.dot).toEqual({ x: 305, y: 70, hot: true });
  });

  it("turns hot only while ⊕ is dragged", () => {
    expect(fxScene(snapshot({ pointer: { x: 300, y: 70 }, dragging: true, knobAt: { x: 120, y: 80 } }))?.cross.hot).toBe(true);
  });
});
