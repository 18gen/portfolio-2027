import { describe, expect, it } from "vitest";

import { endsSentence, isContentWord, signatureOf, splitPunct } from "./text";
import type { Tendency } from "./types";

describe("splitPunct", () => {
  it("separates trailing punctuation from the word", () => {
    expect(splitPunct("medicine,")).toEqual(["medicine", ","]);
    expect(splitPunct("Waterloo.")).toEqual(["Waterloo", "."]);
    expect(splitPunct("I'll")).toEqual(["I'll", ""]);
  });
});

describe("endsSentence", () => {
  it("is true only for sentence-final punctuation", () => {
    expect(endsSentence("too.")).toBe(true);
    expect(endsSentence("2027,")).toBe(false);
  });
});

describe("isContentWord", () => {
  it("leaves out short and function words", () => {
    expect(isContentWord("medicine,")).toBe(true);
    expect(isContentWord("Waterloo.")).toBe(true);
    expect(isContentWord("I'm")).toBe(false);
    expect(isContentWord("into")).toBe(false);
    expect(isContentWord("CS")).toBe(false);
  });
});

describe("signatureOf", () => {
  const words = [
    { id: "a", text: "I", signature: "" },
    { id: "b", text: "study", signature: "" },
  ];
  const plain = signatureOf({ words, links: [], tendencies: [] });

  it("changes when a word is picked", () => {
    expect(signatureOf({ words, links: ["b"], tendencies: [] })).not.toBe(plain);
  });

  it("changes when a tendency changes by a hundredth, in any order", () => {
    const a: Tendency = { pole: "future", strength: 0.4, at: 2 };
    const b: Tendency = { pole: "concise", strength: 0.2, at: 2 };
    expect(signatureOf({ words, links: [], tendencies: [a, b] })).toBe(signatureOf({ words, links: [], tendencies: [b, a] }));
    expect(signatureOf({ words, links: [], tendencies: [a] })).not.toBe(
      signatureOf({ words, links: [], tendencies: [{ ...a, strength: 0.41 }] }),
    );
  });
});
