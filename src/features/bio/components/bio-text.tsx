import { memo, useState, type HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

import { COPY, TIMING } from "../constants";
import { splitPunct } from "../model/text";
import type { BioState, Word } from "../model/types";

const MAX_STAGGER = 12;
const CHAR_STAGGER_MS = 12;

interface BioTextProps {
  state: BioState;
  ahead: readonly Word[];
  ghosts: number;
  typed: ReadonlySet<string>;
  /** The word under the cursor; if it is not picked yet, the word itself turns orange. */
  aimed: number | null;
  /** Words just picked at random glow orange for a moment. */
  flashes: ReadonlyMap<string, number>;
  /** The one word in the tab order. */
  tabbable: number;
  groupProps: HTMLAttributes<HTMLElement>;
}

/**
 * The written words, a zero-width marker where ⊕ rests, and every word that would follow, laid out
 * invisibly so each one arrives exactly where ⊕ passes it. Erased words that would come back
 * unchanged show as faint ghosts.
 */
export function BioText({ state, ahead, ghosts, typed, aimed, flashes, tabbable, groupProps }: BioTextProps) {
  const picked = new Set(state.links);
  const aimedWord = aimed === null ? undefined : state.words[aimed];
  const highlight = aimedWord && !picked.has(aimedWord.id) ? aimed : null;

  return (
    <p data-bio-text className="relative z-[1] max-w-[38em] leading-[1.95] [overflow-wrap:break-word]">
      <span role="group" aria-label={COPY.text} {...groupProps}>
        {state.words.map((word, index) => (
          <BioWord
            key={word.id}
            word={word}
            index={index}
            typed={typed.has(word.id)}
            picked={picked.has(word.id)}
            tabbable={index === tabbable}
            hot={index === highlight || flashes.has(word.id)}
            enterDelay={
              index >= state.enterFrom ? Math.min(index - state.enterFrom, MAX_STAGGER) * TIMING.enterStaggerMs : null
            }
          />
        ))}
      </span>
      <span data-bio-end aria-hidden className="inline-block h-[1.05em] w-0 align-[-0.16em]" />
      <span aria-hidden className="select-none">
        {ahead.map((word, index) => (
          <AheadWord key={word.id} word={word} ghost={index < ghosts} />
        ))}
      </span>
    </p>
  );
}

interface BioWordProps {
  word: Word;
  index: number;
  typed: boolean;
  picked: boolean;
  tabbable: boolean;
  hot: boolean;
  enterDelay: number | null;
}

const BioWord = memo(function BioWord({ word, index, typed, picked, tabbable, hot, enterDelay }: BioWordProps) {
  // Decided once, when the word appears: typed in if it was just written, faded in if it came back.
  const [entry] = useState(() => (typed ? "typed" : enterDelay));
  const [core, punct] = splitPunct(word.text);

  return (
    <span
      data-word-index={index}
      role="button"
      aria-pressed={picked}
      tabIndex={tabbable ? 0 : -1}
      className={cn(
        "group/word cursor-none outline-none select-none",
        typeof entry === "number" && "motion-safe:animate-word-in",
      )}
      style={typeof entry === "number" && entry > 0 ? { animationDelay: `${entry}ms` } : undefined}
    >
      {index > 0 && " "}
      <span
        data-core
        className={cn(
          "rounded-[2px] group-focus-visible/word:outline-1 group-focus-visible/word:outline-offset-4 group-focus-visible/word:outline-white/45 group-focus-visible/word:outline-solid",
          hot ? "text-hot" : "transition-colors duration-300",
        )}
      >
        {entry === "typed" ? <Typed text={core} /> : core}
      </span>
      {entry === "typed" ? <Typed text={punct} from={core.length} /> : punct}
    </span>
  );
});

/** Letters land one at a time, hot, then cool to white. */
function Typed({ text, from = 0 }: { text: string; from?: number }) {
  return Array.from(text, (char, k) => (
    <i
      key={k}
      className="not-italic motion-safe:animate-char-in"
      style={{ animationDelay: `${(from + k) * CHAR_STAGGER_MS}ms` }}
    >
      {char}
    </i>
  ));
}

const AheadWord = memo(function AheadWord({ word, ghost }: { word: Word; ghost: boolean }) {
  const [core, punct] = splitPunct(word.text);
  return (
    <span className={ghost ? "opacity-26" : "invisible"}>
      {" "}
      <span data-core>{core}</span>
      {punct}
    </span>
  );
});
