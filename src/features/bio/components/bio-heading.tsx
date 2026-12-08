import { RotateCcw } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { BioFrameCopy } from "../constants";

/** Above the text: how to write it on the left; on the right, the in-development mark and reset. */
export function BioHeading({
  hints,
  status,
  resetLabel,
  onReset,
}: {
  hints: BioFrameCopy["hints"];
  status: string;
  resetLabel: string;
  onReset: () => void;
}) {
  const [spinning, setSpinning] = useState(false);

  return (
    <div className="-mt-2 mb-3.5 flex max-w-[38em] items-start justify-between gap-3">
      {/* 5px puts the first line level with the middle of the 32px reset button. */}
      <p className="min-w-0 pt-[5px] text-[15px] leading-[22px] text-muted-foreground">
        {hints.map(({ lead, rest }) => (
          <span key={lead}>
            <b className="font-medium text-foreground">{lead}</b>
            {rest}
          </span>
        ))}
      </p>
      <div className="flex shrink-0 items-center gap-2">
        <span className="inline-flex h-6 items-center gap-[7px] rounded-full border border-white/12 px-[9px] text-[13px] whitespace-nowrap text-[#a1a1aa] lg:h-[22px] lg:text-xs">
          <span aria-hidden className="size-1.5 rounded-full bg-hot motion-safe:animate-dev-pulse" />
          {status}
        </span>
        <Button
          variant="quiet"
          size="icon"
          aria-label={resetLabel}
          title={resetLabel}
          className="-mr-1.5"
          onClick={() => {
            setSpinning(true);
            onReset();
          }}
        >
          <RotateCcw
            className={cn("size-[18px]", spinning && "motion-safe:animate-reset-spin")}
            onAnimationEnd={() => setSpinning(false)}
          />
        </Button>
      </div>
    </div>
  );
}
