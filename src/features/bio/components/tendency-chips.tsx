import { COPY } from "../constants";
import { useSnapshot } from "../hooks/use-bio-session";
import { chipsScene } from "../scene";
import type { BioSession } from "../session";

/** Set tendencies, pinned beside the line where they were set. Click one to remove it. */
export function TendencyChips({ session }: { session: BioSession }) {
  const snapshot = useSnapshot(session, (s) => s);
  return chipsScene(snapshot).map((chip) => (
    <button
      key={chip.pole}
      type="button"
      aria-label={COPY.removeTendency(chip.label)}
      onClick={() => session.removeTendency(chip.pole)}
      className="group/chip absolute top-0 left-0 z-[3] inline-flex h-6 items-center gap-[7px] rounded-md pr-2 pl-[7px] font-mono text-xs font-medium whitespace-nowrap text-muted-foreground outline-none bg-background hover:bg-[#141417] hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-hot before:size-[7px] before:rounded-full before:bg-hot before:content-['']"
      style={{ left: chip.x, top: chip.y }}
    >
      {chip.label}
      <b className="font-medium text-hot tabular-nums">{chip.percent}</b>
      <span aria-hidden className="invisible text-white/30 group-hover/chip:visible group-focus-visible/chip:visible">
        ×
      </span>
    </button>
  ));
}
