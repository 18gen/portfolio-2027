"use client";

import { useReducer, useRef, type CSSProperties, type KeyboardEvent } from "react";

import { useMediaQuery } from "@/hooks/use-media-query";
import { useTimedFlag } from "@/hooks/use-timed-flag";
import { cn } from "@/lib/utils";

import { COPY, TIMING } from "../constants";
import { wordCoreElement } from "../dom";
import { useCaretControls } from "../hooks/use-caret-controls";
import { useHintDemo } from "../hooks/use-hint-demo";
import { useWordControls } from "../hooks/use-word-controls";
import { mockGenerator } from "../model/mock-generator";
import { createBioReducer, createInitialState } from "../model/reducer";
import { splitPunct } from "../model/text";
import type { BioState } from "../model/types";
import { WEIGHT_GRADIENT_STOPS } from "../model/weights";
import { BioCaret } from "./bio-caret";
import { BioFooter } from "./bio-footer";
import { BioHeading } from "./bio-heading";
import { CaretReadout, HintArrow, ValueTag } from "./bio-overlays";
import { BioWord } from "./bio-word";
import { EdgeSlider } from "./edge-slider";

const bioReducer = createBioReducer(mockGenerator);

const isPrintableKey = (event: KeyboardEvent) =>
  !event.metaKey && !event.ctrlKey && !event.altKey && event.key.length === 1 && event.key !== " ";

interface ReadoutFlags {
  freshNote: boolean;
  showsCount: boolean;
  dragging: boolean;
}

function caretReadout(state: BioState, { freshNote, showsCount, dragging }: ReadoutFlags) {
  if (freshNote && state.fresh && !dragging) return { text: COPY.freshWeights, tone: "glow" } as const;
  if (!showsCount) return null;
  if (state.atEnd) return { text: COPY.atEnd, tone: "muted" } as const;
  return { text: COPY.wordCount(state.words.length), tone: "glow" } as const;
}

/**
 * Drag any word up or down to weight it; the text never changes when a weight does.
 * Drag the caret right to write the next words with the current weights, left to erase.
 */
export function InteractiveBio() {
  const [state, dispatch] = useReducer(bioReducer, mockGenerator, createInitialState);
  const touch = useMediaQuery("(pointer: coarse)");
  const rootRef = useRef<HTMLElement>(null);
  const wordsRef = useRef<HTMLSpanElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);

  const [freshNote, showFreshNote] = useTimedFlag(TIMING.freshNoteMs);
  const [nudged, nudge] = useTimedFlag(TIMING.nudgeMs);
  const [pulse, pulseCaret] = useTimedFlag(TIMING.nudgeMs);

  const demo = useHintDemo({ rootRef, state, dispatch, onFresh: showFreshNote, onDone: pulseCaret });
  const words = useWordControls({
    words: state.words,
    dispatch,
    touch,
    containerRef: wordsRef,
    onInteract: demo.stop,
    onWeightChange: showFreshNote,
  });
  const caret = useCaretControls({ state, dispatch, touch, onInteract: demo.stop });

  const marked = words.held ?? words.selected ?? demo.hint?.index ?? words.hovered ?? words.focused;
  const markedWord = marked === null ? undefined : state.words[marked];
  const selected = words.selected;
  const selectedWord = selected === null ? undefined : state.words[selected];
  const arrowIndex = demo.hint?.arrow ? demo.hint.index : null;
  const wordAt = (index: number) => (paragraph: Element) => wordCoreElement(paragraph, index);

  const readout = caretReadout(state, { freshNote, showsCount: caret.showsCount, dragging: caret.active });

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!isPrintableKey(event)) return;
    nudge();
    pulseCaret();
  };

  const reset = () => {
    demo.stop();
    dispatch({ type: "reset" });
    words.reset();
  };

  return (
    <section
      ref={rootRef}
      aria-label={COPY.section}
      onKeyDown={onKeyDown}
      style={{ "--weight-stops": WEIGHT_GRADIENT_STOPS } as CSSProperties}
      className="@container relative grid min-w-0 grid-rows-[1fr_auto] overflow-x-clip [-webkit-tap-highlight-color:transparent]"
    >
      <div
        className={cn(
          "max-w-[32em] min-w-0 pt-[clamp(40px,10cqi,140px)] pb-11 text-[clamp(18px,2.8cqi,30px)]",
          "lg:pt-0 lg:text-[clamp(18px,3.5cqi,30px)]",
          touch && "pr-10",
        )}
      >
        <BioHeading onReset={reset} />
        <p className="leading-[2] [overflow-wrap:break-word]">
          <span ref={wordsRef} role="group" aria-label={COPY.text} {...words.groupProps}>
            {state.words.map((word, index) => (
              <BioWord
                key={word.id}
                word={word}
                index={index}
                touch={touch}
                marked={index === marked}
                tabbable={index === words.tabbable}
                enterDelay={index >= state.enterFrom ? (index - state.enterFrom) * TIMING.appearStaggerMs : null}
              />
            ))}
          </span>
          <BioCaret
            ref={caretRef}
            touch={touch}
            active={caret.active}
            pulse={pulse}
            overshoot={caret.overshoot}
            count={state.words.length}
            min={state.seedCount}
            {...caret.props}
          />
        </p>
      </div>

      <BioFooter touch={touch} highlightCaretHint={nudged} />

      {marked !== null && markedWord && (
        <ValueTag container={rootRef} anchor={wordsRef} resolve={wordAt(marked)} weight={markedWord.weight} />
      )}
      {arrowIndex !== null && <HintArrow container={rootRef} anchor={wordsRef} resolve={wordAt(arrowIndex)} />}
      {readout && <CaretReadout container={rootRef} anchor={caretRef} touch={touch} {...readout} />}

      {selected !== null && selectedWord && (
        <EdgeSlider
          label={COPY.wordWeight(splitPunct(selectedWord.text)[0])}
          weight={selectedWord.weight}
          onChange={(weight) => dispatch({ type: "setWeight", index: selected, weight })}
          onCommit={showFreshNote}
        />
      )}
    </section>
  );
}
