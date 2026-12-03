import { describe, expect, it } from "vitest";

import { mockGenerator } from "./mock-generator";
import { createBioReducer, createInitialState, type BioAction } from "./reducer";
import type { BioState } from "./types";

const reduce = createBioReducer(mockGenerator);
const run = (state: BioState, ...actions: BioAction[]) => actions.reduce(reduce, state);
const idOf = (state: BioState, text: string) => state.words.find((word) => word.text === text)!.id;

/** The first sentence written after the seed, given some steering. */
function nextSentence(...steer: BioAction[]): string {
  const state = run(createInitialState(), ...steer);
  const written = run(state, { type: "setLength", length: 1000 }).words.slice(state.words.length).map((word) => word.text);
  const end = written.findIndex((text) => /[.!?]$/.test(text));
  return written.slice(0, end + 1).join(" ");
}

describe("mockGenerator", () => {
  it("starts with Waterloo when nothing is picked", () => {
    expect(nextSentence()).toBe("I study CS at Waterloo.");
  });

  it("follows the topics of picked words, in detail", () => {
    const medicine = idOf(createInitialState(), "medicine,");
    expect(nextSentence({ type: "toggleLink", id: medicine })).toBe(
      "In April 2027, I'll transfer to Hamamatsu University School of Medicine.",
    );
  });

  it("keeps a picked topic brief when the text should be concise", () => {
    const medicine = idOf(createInitialState(), "medicine,");
    expect(
      nextSentence({ type: "toggleLink", id: medicine }, { type: "setTendency", pole: "concise", strength: 0.8, at: 9 }),
    ).toBe("In April 2027, I'll move into medicine.");
  });

  it("leads with what comes next when leaning toward the future", () => {
    expect(nextSentence({ type: "setTendency", pole: "future", strength: 0.8, at: 9 })).toBe(
      "In April 2027, I'll move into medicine.",
    );
  });

  it("leads with why it matters when leaning personal", () => {
    expect(nextSentence({ type: "setTendency", pole: "personal", strength: 0.8, at: 9 })).toBe(
      "Community medicine matters to me.",
    );
  });
});
