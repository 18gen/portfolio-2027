"use client";

import { cn } from "@/lib/utils";

import { COPY } from "../constants";
import { useBioSession } from "../hooks/use-bio-session";
import { mockGenerator } from "../model/mock-generator";
import { BioCanvas } from "./bio-canvas";
import { BioFooter } from "./bio-footer";
import { BioHeading } from "./bio-heading";
import { FxLayer } from "./fx-layer";

/**
 * Drag ⊕ ahead of the text and the next words are written toward it, one at a time; drag it back to
 * rewind. Dropped, ⊕ stays put and the text keeps filling until it gets there.
 */
export function InteractiveBio() {
  const session = useBioSession(mockGenerator);

  return (
    <section
      aria-label={COPY.section}
      className="@container relative grid min-w-0 grid-rows-[1fr_auto] overflow-x-clip [-webkit-tap-highlight-color:transparent]"
    >
      <div
        className={cn(
          "max-w-[32em] min-w-0 pt-[clamp(40px,10cqi,140px)] text-[clamp(18px,2.8cqi,30px)]",
          "lg:pt-0 lg:text-[clamp(18px,3.5cqi,30px)]",
        )}
      >
        <BioHeading onReset={() => session.reset()} />
        <BioCanvas session={session} />
      </div>
      <BioFooter />
      <FxLayer session={session} />
    </section>
  );
}
