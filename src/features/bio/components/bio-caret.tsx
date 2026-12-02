import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

import { COPY } from "../constants";

interface BioCaretProps extends Omit<ComponentProps<"span">, "children"> {
  touch: boolean;
  active: boolean;
  pulse: boolean;
  overshoot: number;
  count: number;
  min: number;
}

export function BioCaret({ touch, active, pulse, overshoot, count, min, className, ...props }: BioCaretProps) {
  return (
    <span
      role="slider"
      tabIndex={0}
      aria-label={COPY.caret}
      aria-orientation="horizontal"
      aria-valuemin={min}
      aria-valuenow={count}
      aria-valuetext={COPY.wordCount(count)}
      className={cn(
        "group/caret relative inline-block h-[1.05em] w-[0.4em] cursor-ew-resize touch-none align-[-0.16em] outline-none select-none",
        "before:absolute before:content-['']",
        touch ? "before:-inset-x-5 before:-top-3.5 before:-bottom-5.5" : "before:-inset-x-[0.55em] before:-inset-y-[0.35em]",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "absolute inset-y-0 left-[0.14em] w-0.5 rounded-[1px] bg-foreground transition-transform duration-250 ease-[cubic-bezier(0.3,1.4,0.5,1)] group-focus-visible/caret:bg-glow",
          !touch && "group-hover/caret:bg-glow",
          active && "bg-glow",
          pulse && "motion-safe:animate-caret-think",
        )}
        style={overshoot ? { transform: `translateX(${overshoot}px)` } : undefined}
      />
      {touch && (
        <span
          className={cn(
            "absolute -bottom-[11px] left-[calc(0.14em+1px)] size-3 -translate-x-1/2 rounded-full bg-foreground",
            active && "bg-glow",
          )}
        />
      )}
    </span>
  );
}
