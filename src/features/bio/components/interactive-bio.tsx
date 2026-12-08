"use client";

import { usePanelActive } from "@/features/sections/panel-active";

import { COPY, type BioFrameCopy } from "../constants";
import { useBioSession } from "../hooks/use-bio-session";
import { mockGenerator } from "../model/mock-generator";
import { BioCanvas } from "./bio-canvas";
import { BioFooter } from "./bio-footer";
import { BioHeading } from "./bio-heading";
import { FxLayer } from "./fx-layer";

/**
 * The biography is written by the visitor. Drag ⊕ ahead of the text, or press and hold below it, and
 * the next words are written toward the pointer one at a time; drag ⊕ back to rewind. Picked words
 * steer what comes next, and holding ⊕ opens a dial that sets the tone.
 */
export function InteractiveBio({ copy = COPY }: { copy?: BioFrameCopy }) {
  const session = useBioSession(mockGenerator);
  // The overlay is fixed to the window, so it would show over the other tabs; the session keeps running.
  const active = usePanelActive();

  return (
    <section
      aria-label={copy.section}
      className="relative grid min-w-0 grid-rows-[auto_1fr_auto] overflow-x-clip text-[clamp(14px,1.35vw,17px)] [-webkit-tap-highlight-color:transparent]"
    >
      <BioHeading label={copy.eyebrow} resetLabel={copy.reset} onReset={() => session.reset()} />
      <BioCanvas session={session} />
      <BioFooter hints={copy.hints} />
      {active && <FxLayer session={session} />}
    </section>
  );
}
