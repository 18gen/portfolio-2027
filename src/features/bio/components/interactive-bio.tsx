"use client";

import { useReducer, useRef } from "react";

import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

import { COPY, TIMING } from "../constants";
import { useCaretControls } from "../hooks/use-caret-controls";
import { mockGenerator } from "../model/mock-generator";
import { createBioReducer, createInitialState } from "../model/reducer";
import type { BioState } from "../model/types";
import { BioCaret } from "./bio-caret";
import { BioFooter } from "./bio-footer";
import { BioHeading } from "./bio-heading";
import { CaretReadout } from "./bio-overlays";
import { BioWord } from "./bio-word";

const bioReducer = createBioReducer(mockGenerator);
const ignore = () => {};

function caretReadout(state: BioState, showsCount: boolean) {
  if (!showsCount) return null;
  if (state.atEnd) return { text: COPY.atEnd, tone: "muted" } as const;
  return { text: COPY.wordCount(state.words.length), tone: "glow" } as const;
}

export function InteractiveBio() {
  const [state, dispatch] = useReducer(bioReducer, undefined, createInitialState);
  const touch = useMediaQuery("(pointer: coarse)");
  const rootRef = useRef<HTMLElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const caret = useCaretControls({ state, dispatch, touch, onInteract: ignore });
  const readout = caretReadout(state, caret.showsCount);

  return (
    <section
      ref={rootRef}
      aria-label={COPY.section}
      className="@container relative grid min-w-0 grid-rows-[1fr_auto] overflow-x-clip [-webkit-tap-highlight-color:transparent]"
    >
      <div
        className={cn(
          "max-w-[32em] min-w-0 pt-[clamp(40px,10cqi,140px)] pb-11 text-[clamp(18px,2.8cqi,30px)]",
          "lg:pt-0 lg:text-[clamp(18px,3.5cqi,30px)]",
          touch && "pr-10",
        )}
      >
        <BioHeading onReset={() => dispatch({ type: "reset" })} />
        <p className="leading-[2] [overflow-wrap:break-word]">
          <span role="group" aria-label={COPY.text}>
            {state.words.map((word, index) => (
              <BioWord
                key={word.id}
                word={word}
                index={index}
                enterDelay={index >= state.enterFrom ? (index - state.enterFrom) * TIMING.appearStaggerMs : null}
              />
            ))}
          </span>
          <BioCaret
            ref={caretRef}
            touch={touch}
            active={caret.active}
            pulse={false}
            overshoot={caret.overshoot}
            count={state.words.length}
            min={state.seedCount}
            {...caret.props}
          />
        </p>
      </div>

      <BioFooter />

      {readout && <CaretReadout container={rootRef} anchor={caretRef} touch={touch} {...readout} />}
    </section>
  );
}
