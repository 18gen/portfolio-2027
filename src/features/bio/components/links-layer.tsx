import { useSnapshot } from "../hooks/use-bio-session";
import { linksScene } from "../scene";
import type { BioSession } from "../session";

/** Lines between ⊕ and the text, under the text's own layer of interaction. */
export function LinksLayer({ session }: { session: BioSession }) {
  const snapshot = useSnapshot(session, (s) => s);
  const links = linksScene(snapshot);
  if (!links) return null;

  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 z-[2] size-full overflow-visible">
      {links.pull && <line {...links.pull} className="stroke-hot/55 stroke-1 [stroke-linecap:round]" />}
    </svg>
  );
}
