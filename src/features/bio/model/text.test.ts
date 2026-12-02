import { describe, expect, it } from "vitest";

import { endsSentence, signatureOf, splitPunct } from "./text";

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

describe("signatureOf", () => {
  it("changes when a weight changes by a hundredth", () => {
    const words = [{ text: "a", weight: 0.5 }];
    expect(signatureOf(words)).toBe(signatureOf([{ text: "a", weight: 0.501 }]));
    expect(signatureOf(words)).not.toBe(signatureOf([{ text: "a", weight: 0.51 }]));
  });
});
