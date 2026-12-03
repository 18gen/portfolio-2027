import { cn } from "@/lib/utils";

import { useSnapshot } from "../hooks/use-bio-session";
import { linksScene } from "../scene";
import type { BioSession } from "../session";

/** Lines from ⊕ to the picked words (white) and to whatever the cursor aims at (orange). */
export function LinksLayer({ session }: { session: BioSession }) {
  const snapshot = useSnapshot(session, (s) => s);
  const links = linksScene(snapshot);
  if (!links) return null;

  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 z-[2] size-full overflow-visible [stroke-linecap:round]">
      {links.words.map(({ key, tone, line, underline }) => (
        <g key={key}>
          {line && <line {...line} className={cn("stroke-1", tone === "aim" ? "stroke-hot" : "stroke-white/50")} />}
          {underline && (
            <line
              {...underline}
              className={cn("stroke-[1.5] [stroke-linecap:butt]", tone === "aim" ? "stroke-hot" : "stroke-white")}
            />
          )}
        </g>
      ))}
      {links.aim && <line {...links.aim} className="stroke-hot stroke-1" />}
      {links.pull && <line {...links.pull} className="stroke-hot/55 stroke-1" />}
    </svg>
  );
}
