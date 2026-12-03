import { useSnapshot } from "../hooks/use-bio-session";
import { knobLabel } from "../scene";
import type { BioSession } from "../session";

/** Monospace glyphs are about 0.6em wide; enough to keep a short label inside the canvas. */
const CHAR_PX = 7.4;
const INSET = 10;

export function KnobLabel({ session }: { session: BioSession }) {
  const snapshot = useSnapshot(session, (s) => s);
  const label = knobLabel(snapshot);
  if (!label || !snapshot.layout) return null;

  const max = snapshot.layout.width - label.text.length * CHAR_PX - INSET;
  return (
    <span
      role="status"
      className="pointer-events-none absolute top-0 left-0 z-[3] font-mono text-xs leading-[1.35] tracking-[0.02em] whitespace-nowrap text-muted-foreground tabular-nums"
      style={{ left: Math.max(INSET, Math.min(label.at.x, max)), top: label.at.y }}
    >
      {label.text}
    </span>
  );
}
