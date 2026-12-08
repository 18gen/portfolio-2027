import { RotateCcw } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function BioHeading({
  label,
  resetLabel,
  onReset,
}: {
  label: string;
  resetLabel: string;
  onReset: () => void;
}) {
  const [spinning, setSpinning] = useState(false);

  return (
    <div className="-mt-2 mb-3.5 flex max-w-[38em] items-center justify-between gap-3">
      <h2 className="text-[12px] leading-[1.4] tracking-[0.28em] text-muted-foreground uppercase">{label}</h2>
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
  );
}
