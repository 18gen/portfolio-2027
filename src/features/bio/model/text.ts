import type { Draft } from "./types";

export function splitWords(text: string): string[] {
  return text.split(" ");
}

/** "medicine," → ["medicine", ","] */
export function splitPunct(text: string): [core: string, punct: string] {
  const match = /^(.*?)([.,!?;:]*)$/.exec(text);
  if (!match?.[1]) return [text, ""];
  return [match[1], match[2]];
}

export function endsSentence(text: string): boolean {
  return /[.!?]$/.test(text);
}

/** Identifies everything the next word depends on: the text, which words are picked, and the tendencies. */
export function signatureOf({ words, links, tendencies }: Pick<Draft, "words" | "links" | "tendencies">): string {
  const picked = new Set(links);
  const leaning = tendencies
    .map((t) => `${t.pole}:${t.strength.toFixed(2)}`)
    .sort()
    .join(",");
  return `${leaning}\u0004${words.map((word) => word.text + (picked.has(word.id) ? "\u0003" : "")).join("\u0002")}`;
}
