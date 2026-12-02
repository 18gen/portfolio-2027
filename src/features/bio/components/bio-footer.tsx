import { cn } from "@/lib/utils";

import { COPY } from "../constants";

interface BioFooterProps {
  touch: boolean;
  highlightCaretHint: boolean;
}

export function BioFooter({ touch, highlightCaretHint }: BioFooterProps) {
  return (
    <footer className="flex flex-wrap items-end justify-between gap-x-7 gap-y-4">
      <p className="text-[15px] leading-[1.75] text-muted-foreground">
        <span className="block">{touch ? COPY.hintWeight.touch : COPY.hintWeight.pointer}</span>
        <span className={cn("block transition-colors duration-300", highlightCaretHint && "text-glow")}>
          {COPY.hintCaret.before}
          <span aria-hidden className="mx-[0.32em] inline-block h-[1.05em] w-0.5 rounded-[1px] bg-current align-[-0.2em]" />
          <span className="sr-only">{COPY.hintCaret.glyph}</span> {COPY.hintCaret.after}
        </span>
      </p>
      {!touch && <WeightLegend />}
    </footer>
  );
}

function WeightLegend() {
  return (
    <div aria-hidden className="w-[180px] shrink-0">
      <div className="h-1 rounded-full bg-[linear-gradient(90deg,var(--weight-stops))]" />
      <div className="mt-2.5 grid grid-cols-3 text-xs text-muted-foreground tabular-nums">
        <span>0</span>
        <span className="text-center">0.5</span>
        <span className="text-right">1</span>
      </div>
    </div>
  );
}
