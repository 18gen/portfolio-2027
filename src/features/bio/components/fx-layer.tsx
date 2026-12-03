import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

import { useSnapshot } from "../hooks/use-bio-session";
import { fxScene, type ReadoutTone } from "../scene";
import type { BioSession } from "../session";
import { TendencyDial } from "./tendency-dial";

/** Far enough to reach any window edge. */
const FAR = 1e5;

const TONE: Record<ReadoutTone, string> = {
  live: "fill-hot",
  count: "fill-muted-foreground",
  unit: "fill-white",
  speed: "fill-muted-foreground",
};

/**
 * Drawn over the whole window in client coordinates, outside the page's layout, so nothing clips it.
 * Rendered only after the canvas has been measured, which happens on the client.
 */
export function FxLayer({ session }: { session: BioSession }) {
  const snapshot = useSnapshot(session, (s) => s);
  const fx = fxScene(snapshot);
  if (!snapshot.layout) return null;

  return createPortal(
    <svg aria-hidden className="pointer-events-none fixed inset-0 z-50 size-full overflow-visible">
      {fx?.dial && <TendencyDial {...fx.dial} />}
      {fx?.cross && <Cross {...fx.cross} />}
      {fx?.dot && <circle cx={fx.dot.x} cy={fx.dot.y} r={3} className={fx.dot.hot ? "fill-hot" : "fill-white"} />}
      {fx?.readout && (
        <text
          x={fx.readout.x}
          y={fx.readout.y}
          className="font-mono text-xs font-medium tracking-[0.02em] [paint-order:stroke] stroke-black stroke-4 [stroke-linejoin:round]"
        >
          {fx.readout.parts.map((part) => (
            <tspan key={part.tone + part.text} dx={part.gap} className={TONE[part.tone]}>
              {part.text}
            </tspan>
          ))}
        </text>
      )}
    </svg>,
    document.body,
  );
}

function Cross({ x, y, gap, left, hot }: { x: number; y: number; gap: number; left: number; hot: boolean }) {
  const className = cn("stroke-1", hot ? "stroke-hot/75" : "stroke-white/16");
  return (
    <g className={className}>
      {x - gap > left && <line x1={left} y1={y} x2={x - gap} y2={y} />}
      <line x1={x + gap} y1={y} x2={FAR} y2={y} />
      <line x1={x} y1={-FAR} x2={x} y2={y - gap} />
      <line x1={x} y1={y + gap} x2={x} y2={FAR} />
    </g>
  );
}
