import { useEffect, useLayoutEffect, useRef } from "react";

import { isRendered, measureLayout, originOf } from "../dom";
import { useSnapshot } from "../hooks/use-bio-session";
import { useCanvasControls } from "../hooks/use-canvas-controls";
import { useWordKeys } from "../hooks/use-word-keys";
import { aimedWord } from "../scene";
import type { BioSession } from "../session";
import { BioText } from "./bio-text";
import { Knob } from "./knob";
import { LinksLayer } from "./links-layer";
import { TendencyChips } from "./tendency-chips";
import { KnobLabel } from "./knob-label";

/** The writing surface: the text and the empty space under it. Overlays are placed in its coordinates. */
export function BioCanvas({ session }: { session: BioSession }) {
  const state = useSnapshot(session, (s) => s.state);
  const ahead = useSnapshot(session, (s) => s.ahead);
  const ghosts = useSnapshot(session, (s) => s.ghosts);
  const typed = useSnapshot(session, (s) => s.typed);
  const aimed = useSnapshot(session, (s) => aimedWord(s.view));
  const flashes = useSnapshot(session, (s) => s.view.flashes);
  const ref = useRef<HTMLDivElement>(null);
  const controls = useCanvasControls(session);
  const words = useWordKeys(session, state.words.length);

  useLayoutEffect(() => {
    const measured = ref.current && measureLayout(ref.current);
    if (measured) session.setLayout(measured.layout, measured.origin);
  }, [session, state, ahead, ghosts]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const remeasure = () => {
      const measured = measureLayout(canvas);
      if (measured) session.setLayout(measured.layout, measured.origin);
    };
    const follow = () => {
      if (isRendered(canvas)) session.setOrigin(originOf(canvas));
    };
    const observer = new ResizeObserver(remeasure);
    observer.observe(canvas);
    window.addEventListener("scroll", follow, { passive: true });
    void document.fonts?.ready.then(remeasure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", follow);
    };
  }, [session]);

  return (
    <div ref={ref} lang="en" className="relative min-h-[46vh] cursor-none pt-1.5 pb-24" {...controls}>
      <LinksLayer session={session} />
      <BioText state={state} ahead={ahead} ghosts={ghosts} typed={typed}
        aimed={aimed}
        flashes={flashes}
        tabbable={words.tabbable}
        groupProps={words.groupProps}
      />
      <Knob session={session} />
      <KnobLabel session={session} />
      <TendencyChips session={session} />
    </div>
  );
}
