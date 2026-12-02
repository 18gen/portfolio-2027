import { describe, expect, it } from "vitest";

import { CANDIDATES, SEED_TEXT } from "./content";
import { mockGenerator } from "./mock-generator";
import { createBioReducer, createInitialState, type BioAction } from "./reducer";
import { endsSentence } from "./text";
import type { BioState } from "./types";

const reduce = createBioReducer(mockGenerator);
const initial = () => createInitialState(mockGenerator);
const run = (state: BioState, ...actions: BioAction[]) => actions.reduce(reduce, state);
const textOf = (state: BioState) => state.words.map((word) => word.text).join(" ");
const indexOf = (state: BioState, text: string) => state.words.findIndex((word) => word.text === text);

function sentencesOf(state: BioState): string[] {
  const sentences: string[] = [];
  let current: string[] = [];
  for (const word of state.words.slice(state.seedCount)) {
    current.push(word.text);
    if (endsSentence(word.text)) {
      sentences.push(current.join(" "));
      current = [];
    }
  }
  return sentences;
}

describe("initial state", () => {
  it("is the seed followed by three default sentences", () => {
    const state = initial();
    expect(textOf(state)).toBe(
      `${SEED_TEXT} I study CS at Waterloo. In April 2027, I'll move into medicine. Farming is part of the picture too.`,
    );
    expect(state.seedCount).toBe(9);
    expect(state.fresh).toBe(false);
  });
});

describe("weights", () => {
  it("never change text that is already written", () => {
    const state = initial();
    const medicine = indexOf(state, "medicine,");
    const next = run(state, { type: "setWeight", index: medicine, weight: 1 });
    expect(textOf(next)).toBe(textOf(state));
    expect(next.words[medicine].weight).toBe(1);
    expect(next.fresh).toBe(true);
  });

  it("are clamped to 0–1", () => {
    expect(run(initial(), { type: "setWeight", index: 0, weight: 4 }).words[0].weight).toBe(1);
  });

  it("step from the latest state, so quick repeats are never lost", () => {
    const state = run(initial(), { type: "nudgeWeight", index: 1, delta: 0.05 }, { type: "nudgeWeight", index: 1, delta: 0.05 });
    expect(state.words[1].weight).toBe(0.6);
  });
});

describe("writing and erasing", () => {
  it("brings the same words back when nothing before them changed", () => {
    const state = initial();
    const again = run(state, { type: "changeLength", delta: -8 }, { type: "changeLength", delta: 8 });
    expect(again.words.map((word) => word.id)).toEqual(state.words.map((word) => word.id));
  });

  it("rewrites with the new weights after stepping back", () => {
    const state = initial();
    const next = run(
      state,
      { type: "setWeight", index: indexOf(state, "medicine,"), weight: 0.85 },
      { type: "setLength", length: indexOf(state, "I'll") + 1 },
      { type: "changeLength", delta: 7 },
    );
    expect(textOf(next).endsWith("I'll transfer to Hamamatsu University School of Medicine.")).toBe(true);
    expect(next.fresh).toBe(false);
  });

  it("does not start a topic weighted down to 0", () => {
    const state = initial();
    const next = run(
      state,
      { type: "setWeight", index: indexOf(state, "farming."), weight: 0 },
      { type: "setLength", length: state.seedCount },
      { type: "setLength", length: 200 },
    );
    expect(textOf(next)).not.toContain("Farming is part of the picture too.");
    expect(next.atEnd).toBe(true);
  });

  it("never erases the seed", () => {
    expect(textOf(run(initial(), { type: "setLength", length: 0 }))).toBe(SEED_TEXT);
  });

  it("writes each fact once and then stops", () => {
    const state = run(initial(), { type: "setLength", length: 500 });
    const sentences = sentencesOf(state);
    const facts = sentences.map((sentence) => CANDIDATES.find((c) => c.text === sentence)?.fact);
    expect(state.atEnd).toBe(true);
    expect(new Set(facts).size).toBe(sentences.length);
    expect(sentences).toHaveLength(new Set(CANDIDATES.map((c) => c.fact)).size);
    expect(run(state, { type: "changeLength", delta: 1 }).words).toHaveLength(state.words.length);
  });

  it("is deterministic for the same words and weights", () => {
    const grow = () => textOf(run(initial(), { type: "setLength", length: 60 }));
    expect(grow()).toBe(grow());
  });

  it("restores a snapshot without animating it", () => {
    const snapshot = initial();
    const restored = run(snapshot, { type: "changeLength", delta: -5 }, { type: "restore", state: snapshot });
    expect(textOf(restored)).toBe(textOf(snapshot));
    expect(restored.enterFrom).toBe(restored.words.length);
  });
});
