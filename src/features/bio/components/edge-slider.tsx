import type { CSSProperties } from "react";

import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

import { weightColor } from "../model/weights";

interface EdgeSliderProps {
  label: string;
  weight: number;
  onChange: (weight: number) => void;
  onCommit: () => void;
}

/** Touch only: the selected word is adjusted here, within reach of the thumb. */
export function EdgeSlider({ label, weight, onChange, onCommit }: EdgeSliderProps) {
  const color = weightColor(weight);

  return (
    <div
      data-edge-slider
      className="fixed top-1/2 right-[max(8px,env(safe-area-inset-right))] z-30 flex h-[280px] w-11 -translate-y-1/2 flex-col items-center gap-2.5 rounded-full bg-[rgb(28_28_31/0.92)] pt-3.5 pb-[18px] backdrop-blur-md"
      style={{ "--thumb": color } as CSSProperties}
    >
      <span className="text-xs tabular-nums" style={{ color }}>
        {weight.toFixed(2)}
      </span>
      <Slider
        orientation="vertical"
        min={0}
        max={1}
        step={0.01}
        value={[weight]}
        thumbLabel={label}
        onValueChange={(value) => onChange(Array.isArray(value) ? value[0] : value)}
        onValueCommitted={onCommit}
        className={cn(
          "min-h-0 flex-1",
          "[&_[data-slot=slider-track]]:w-1.5 [&_[data-slot=slider-track]]:bg-[linear-gradient(to_top,var(--weight-stops))]",
          "[&_[data-slot=slider-range]]:bg-transparent",
          "[&_[data-slot=slider-thumb]]:size-6 [&_[data-slot=slider-thumb]]:border-0 [&_[data-slot=slider-thumb]]:bg-(--thumb) [&_[data-slot=slider-thumb]]:shadow-[0_0_0_3px_rgb(0_0_0/0.6)]",
        )}
      />
    </div>
  );
}
