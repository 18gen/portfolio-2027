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

export function signatureOf(words: readonly { text: string; weight: number }[]): string {
  return words.map((word) => `${word.text}\u0001${word.weight.toFixed(2)}`).join("\u0002");
}
