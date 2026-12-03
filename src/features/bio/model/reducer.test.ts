import { describe, expect, it } from "vitest";

import { CANDIDATES, SEED_TEXT } from "./content";
import { mockGenerator } from "./mock-generator";
import { createBioReducer, createInitialState, ghostCount, projectAhead, type BioAction } from "./reducer";
import { endsSentence } from "./text";
import type { BioState } from "./types";

const reduce = createBioReducer(mockGenerator);
const run = (state: BioState, ...actions: BioAction[]) => actions.reduce(reduce, state);
const textOf = (state: BioState) => state.words.map((word) => word.text).join(" ");
const idOf = (state: BioState, text: string) => state.words.find((word) => word.text === text)!.id;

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
  it("is the first sentence only", () => {
    const state = createInitialState();
    expect(textOf(state)).toBe(SEED_TEXT);
    expect(state.seedCount).toBe(state.words.length);
    expect(state.links).toEqual([]);
  });
});

describe("writing and erasing", () => {
  it("never erases the first sentence", () => {
    expect(textOf(run(createInitialState(), { type: "setLength", length: 0 }))).toBe(SEED_TEXT);
  });

  it("brings the same words back when nothing before them changed", () => {
    const written = run(createInitialState(), { type: "changeLength", delta: 12 });
    const erased = run(written, { type: "changeLength", delta: -8 });
    expect(ghostCount(erased)).toBe(8);
    const again = run(erased, { type: "changeLength", delta: 8 });
    expect(again.words.map((word) => word.id)).toEqual(written.words.map((word) => word.id));
  });

  it("writes each fact once and then stops", () => {
    const state = run(createInitialState(), { type: "setLength", length: 1000 });
    const facts = sentencesOf(state).map((sentence) => CANDIDATES.find((c) => c.text === sentence)?.fact);
    expect(state.atEnd).toBe(true);
    expect(new Set(facts).size).toBe(facts.length);
    expect(facts).toHaveLength(new Set(CANDIDATES.map((c) => c.fact)).size);
    expect(run(state, { type: "changeLength", delta: 1 }).words).toHaveLength(state.words.length);
  });

  it("projects exactly what writing to the end would produce", () => {
    const state = createInitialState();
    const ahead = projectAhead(state, mockGenerator).map((word) => word.text);
    const written = run(state, { type: "setLength", length: 1000 });
    expect([...state.words.map((w) => w.text), ...ahead]).toEqual(written.words.map((w) => w.text));
  });
});

describe("picks", () => {
  it("toggle on and off without touching the text", () => {
    const state = createInitialState();
    const medicine = idOf(state, "medicine,");
    const picked = run(state, { type: "toggleLink", id: medicine });
    expect(picked.links).toEqual([medicine]);
    expect(textOf(picked)).toBe(textOf(state));
    expect(run(picked, { type: "toggleLink", id: medicine }).links).toEqual([]);
  });

  it("hide the ghost, because the erased words would now be rewritten", () => {
    const erased = run(createInitialState(), { type: "changeLength", delta: 10 }, { type: "changeLength", delta: -10 });
    const medicine = idOf(erased, "medicine,");
    const picked = run(erased, { type: "toggleLink", id: medicine });
    expect(ghostCount(picked)).toBe(0);
    expect(ghostCount(run(picked, { type: "toggleLink", id: medicine }))).toBe(10);
  });

  it("are dropped for words that can never come back", () => {
    const written = run(createInitialState(), { type: "changeLength", delta: 6 });
    const last = written.words.at(-1)!.id;
    const rewritten = run(
      written,
      { type: "toggleLink", id: last },
      { type: "changeLength", delta: -3 },
      { type: "toggleLink", id: idOf(written, "medicine,") },
      { type: "changeLength", delta: 3 },
    );
    expect(rewritten.links).not.toContain(last);
  });

  it("clear all at once", () => {
    const state = createInitialState();
    const picked = run(state, { type: "toggleLink", id: idOf(state, "medicine,") }, { type: "toggleLink", id: idOf(state, "farming.") });
    expect(run(picked, { type: "clearLinks" }).links).toEqual([]);
  });
});

describe("tendencies", () => {
  it("replace the same pole and disappear near zero", () => {
    const state = run(
      createInitialState(),
      { type: "setTendency", pole: "future", strength: 0.4, at: 9 },
      { type: "setTendency", pole: "future", strength: 0.7, at: 9 },
    );
    expect(state.tendencies).toEqual([{ pole: "future", strength: 0.7, at: 9 }]);
    expect(run(state, { type: "setTendency", pole: "future", strength: 0.01, at: 9 }).tendencies).toEqual([]);
    expect(run(state, { type: "removeTendency", pole: "future" }).tendencies).toEqual([]);
  });
});

describe("reset", () => {
  it("returns to the first sentence with no picks or tendencies", () => {
    const busy = run(
      createInitialState(),
      { type: "changeLength", delta: 10 },
      { type: "toggleLink", id: "s5" },
      { type: "setTendency", pole: "concise", strength: 0.5, at: 19 },
    );
    expect(run(busy, { type: "reset" })).toEqual(createInitialState());
  });
});
