import { ArrowUp } from "lucide-react";
import { useRef, type ComponentProps } from "react";

import { useAnchoredPosition, type AnchoredPositionOptions } from "@/hooks/use-anchored-position";
import { cn } from "@/lib/utils";

import { weightColor } from "../model/weights";

type FloatingLabelProps = AnchoredPositionOptions & ComponentProps<"span">;

/**
 * Labels live in an overlay, never inside the text run: anything positioned inside a line,
 * even absolutely, adds a break opportunity and can re-wrap the paragraph on hover.
 */
function FloatingLabel({ container, anchor, resolve, side, gap, inset, className, ...props }: FloatingLabelProps) {
  const ref = useRef<HTMLSpanElement>(null);
  useAnchoredPosition(ref, { container, anchor, resolve, side, gap, inset });
  return <span ref={ref} className={cn("pointer-events-none invisible absolute z-10", className)} {...props} />;
}

type AnchorProps = Pick<AnchoredPositionOptions, "container" | "anchor" | "resolve">;

const belowUnderline = (anchor: Element) => parseFloat(getComputedStyle(anchor).fontSize) * 0.1;

export function ValueTag({ weight, ...anchor }: AnchorProps & { weight: number }) {
  return (
    <FloatingLabel
      {...anchor}
      side="bottom"
      gap={belowUnderline}
      aria-hidden
      className="bg-background px-[0.3em] pt-px text-[clamp(11px,0.95cqi,14px)] leading-[1.2] tracking-[0.02em] whitespace-nowrap tabular-nums"
      style={{ color: weightColor(weight) }}
    >
      {weight.toFixed(2)}
    </FloatingLabel>
  );
}

export function HintArrow(anchor: AnchorProps) {
  return (
    <FloatingLabel {...anchor} side="top" gap={8} aria-hidden className="text-glow">
      <ArrowUp className="size-6 motion-safe:animate-bounce" />
    </FloatingLabel>
  );
}

export function CaretReadout({
  text,
  tone,
  touch,
  ...anchor
}: AnchorProps & { text: string; tone: "glow" | "muted"; touch: boolean }) {
  return (
    <FloatingLabel
      {...anchor}
      side="bottom"
      gap={touch ? 22 : 12}
      inset={16}
      role="status"
      className={cn(
        "text-[13px] leading-[1.3] whitespace-nowrap tabular-nums",
        tone === "muted" ? "text-muted-foreground" : "text-glow",
      )}
    >
      {text}
    </FloatingLabel>
  );
}
