import { describe, expect, it } from "vitest";

import { mockGenerator } from "./model/mock-generator";
import { createInitialState, projectAhead } from "./model/reducer";
import { aimedWord, fxScene, knobPoint, linksScene, readoutParts, wordLink } from "./scene";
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
    expect(fxScene(snapshot({ pointer: { x: 300, y: 70 }, dragging: true, knobAt: { x: 120, y: 80 } }))?.cross?.hot).toBe(true);
  });
});

describe("wordLink", () => {
  const box = { left: 100, right: 180, top: 0, bottom: 20 };

  it("leaves from whichever end of the underline is nearer ⊕", () => {
    expect(wordLink(box, { x: 20, y: 60 }, true).line).toMatchObject({ x2: 100, y2: 19.5 });
    expect(wordLink(box, { x: 260, y: 60 }, true).line).toMatchObject({ x2: 180, y2: 19.5 });
  });

  it("draws the underline only when asked", () => {
    expect(wordLink(box, { x: 20, y: 60 }, true).underline).toEqual({ x1: 100, y1: 19.5, x2: 180, y2: 19.5 });
    expect(wordLink(box, { x: 20, y: 60 }, false).underline).toBeNull();
  });
});

describe("aimedWord", () => {
  it("ignores the word that was just clicked", () => {
    const aim = { index: 3, point: { x: 0, y: 0 } };
    expect(aimedWord({ aim, quiet: null, focused: null })).toBe(3);
    expect(aimedWord({ aim, quiet: 3, focused: null })).toBeNull();
  });

  it("falls back to the word focused from the keyboard", () => {
    expect(aimedWord({ aim: null, quiet: null, focused: 5 })).toBe(5);
    expect(aimedWord({ aim: { index: 3, point: { x: 0, y: 0 } }, quiet: null, focused: 5 })).toBe(3);
  });
});

describe("linksScene", () => {
  const boxes = createInitialState().words.map((_, i) => ({ left: i * 50, right: i * 50 + 40, top: 0, bottom: 20 }));

  it("links picked words in white and the aimed one in orange", () => {
    const base = snapshot({ aim: { index: 2, point: { x: 110, y: 10 } } });
    const s: Snapshot = { ...base, layout: { ...LAYOUT, boxes }, state: { ...base.state, links: ["s5"] } };
    const links = linksScene(s);
    expect(links?.words.map((w) => [w.key, w.tone, w.underline !== null])).toEqual([
      ["s5", "link", true],
      ["aim", "aim", false],
    ]);
    expect(links?.aim).toBeNull();
  });

  it("runs the orange line to the cursor when no word is under it", () => {
    const links = linksScene(snapshot({ aim: { index: null, point: { x: 20, y: 80 } } }));
    expect(links?.aim).toMatchObject({ x2: 20, y2: 80 });
  });
});

describe("tether", () => {
  it("runs from just outside ⊕ to just short of the cursor, fainter further away", () => {
    const near = linksScene(snapshot({ pointer: { x: 300, y: 165 }, tether: 0.8 }))?.tether;
    expect(near).toMatchObject({ x1: 200, y1: 29, x2: 200, y2: 106 });
    expect(near?.opacity).toBeCloseTo(0.58);
  });

  it("hides while ⊕ is dragged or a press writes", () => {
    expect(linksScene(snapshot({ pointer: { x: 300, y: 165 }, tether: 0.8, dragging: true }))?.tether).toBeNull();
    expect(linksScene(snapshot({ pointer: { x: 300, y: 165 }, tether: 0.8, press: { min: 10, point: null } }))?.tether).toBeNull();
  });
});
