import { memo } from "react";

import { cn } from "@/lib/utils";

import { splitPunct } from "../model/text";
import type { Word } from "../model/types";

interface BioWordProps {
  word: Word;
  index: number;
  enterDelay: number | null;
}

export const BioWord = memo(function BioWord({ word, index, enterDelay }: BioWordProps) {
  const [core, punct] = splitPunct(word.text);

  return (
    <span
      data-word-index={index}
      className={cn(enterDelay !== null && "motion-safe:animate-word-in")}
      style={enterDelay ? { animationDelay: `${enterDelay}ms` } : undefined}
    >
      {index > 0 && " "}
      <span data-word-core>{core}</span>
      {punct}
    </span>
  );
});
