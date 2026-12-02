import { memo } from "react";

import { cn } from "@/lib/utils";

import { COPY } from "../constants";
import { splitPunct } from "../model/text";
import type { Word } from "../model/types";
import { isDefaultWeight, weightColor } from "../model/weights";

interface BioWordProps {
  word: Word;
  index: number;
  touch: boolean;
  marked: boolean;
  tabbable: boolean;
  enterDelay: number | null;
}

/** A word that is also a vertical slider for its own weight. Its punctuation stays uncoloured. */
export const BioWord = memo(function BioWord({ word, index, touch, marked, tabbable, enterDelay }: BioWordProps) {
  const [core, punct] = splitPunct(word.text);

  return (
    <span
      data-word-index={index}
      role="slider"
      tabIndex={tabbable ? 0 : -1}
      aria-label={COPY.wordWeight(core)}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={Math.round(word.weight * 100) / 100}
      className={cn(
        // Vertical padding fills the line box, so the hit area has no gaps between lines.
        "group/word py-[0.4em] outline-none",
        touch ? "cursor-pointer" : "cursor-ns-resize select-none",
        enterDelay !== null && "motion-safe:animate-word-in",
      )}
      style={enterDelay ? { animationDelay: `${enterDelay}ms` } : undefined}
    >
      {index > 0 && " "}
      <span
        data-word-core
        className={cn(
          "rounded-[2px] underline decoration-transparent decoration-1 underline-offset-[0.2em]",
          "group-focus-visible/word:decoration-current group-focus-visible/word:outline-1 group-focus-visible/word:outline-offset-[6px] group-focus-visible/word:outline-white/45 group-focus-visible/word:outline-solid",
          marked && "decoration-current",
        )}
        style={isDefaultWeight(word.weight) ? undefined : { color: weightColor(word.weight) }}
      >
        {core}
      </span>
      {punct}
    </span>
  );
});
