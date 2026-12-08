"use client";

import { useEffect, useRef, type MouseEvent, type PointerEvent, type RefObject } from "react";

import { axisOf, followOffset, SWIPE, swipeTarget } from "./swipe";

/** A touch on the panels: where it began, which way it is going, and where it has been lately. */
interface Touch {
  id: number;
  x: number;
  y: number;
  axis: "x" | "y" | null;
  dx: number;
  /** The last moves, for how fast it was going as it let go. */
  moves: { t: number; x: number }[];
}

/** The speed as the finger lets go is taken over this last stretch (ms). */
const LATELY = 100;
const SPRING_BACK = "translate 620ms var(--ease-spring), opacity 220ms ease";
const LEAVE = "translate 220ms ease-out, opacity 180ms ease, filter 220ms ease";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Touches that something inside takes for itself, such as ⊕, which is touch-none. */
const ownTouch = (target: EventTarget) => target instanceof Element && target.closest(".touch-none") !== null;

/** Takes back what a swipe set on a panel, so its own classes place it again. */
function handBack(panel: HTMLElement | undefined) {
  panel?.style.removeProperty("translate");
  panel?.style.removeProperty("opacity");
  panel?.style.removeProperty("transition");
}

/**
 * Swiping the panels sideways with a finger. The open panel follows it (a quarter as far past either end)
 * and fades a little; let go past 30% of the width, or with a quick flick, and onSwipe is told which tab to
 * show, while the panel carries on out the way it was going. Otherwise it springs back. Up and down stay
 * the browser's (the panels are touch-action: pan-y), and a mouse or a trackpad is left alone.
 * The panels are the container's children, in the tabs' order. Moves set styles directly: no re-renders.
 */
export function usePanelSwipe({
  panels,
  index,
  count,
  onSwipe,
}: {
  panels: RefObject<HTMLElement | null>;
  /** The open tab. */
  index: number;
  count: number;
  /** The tab to show, and which way the finger went: -1 left (the next tab), 1 right. */
  onSwipe: (next: number, direction: -1 | 1) => void;
}) {
  const touch = useRef<Touch | null>(null);
  const swallowClick = useRef(false);
  const settling = useRef(0);

  useEffect(() => () => window.clearTimeout(settling.current), []);

  const panelAt = (i: number) => panels.current?.children[i] as HTMLElement | undefined;

  const finish = (at: number, cancelled: boolean) => {
    const done = touch.current;
    touch.current = null;
    if (done?.axis !== "x") return;
    swallowClick.current = true;

    const panel = panelAt(index);
    const width = panels.current?.getBoundingClientRect().width ?? 0;
    const lately = done.moves.filter((move) => move.t >= at - LATELY);
    const first = lately[0];
    const last = lately.at(-1);
    const velocity = first && last && last.t > first.t ? (last.x - first.x) / (last.t - first.t) : 0;
    const next = cancelled ? null : swipeTarget({ dx: done.dx, velocity, width, index, count });

    if (next === null) {
      if (!panel || calm()) return handBack(panel);
      panel.style.transition = SPRING_BACK;
      panel.style.translate = "0px 0px";
      panel.style.opacity = "1";
      window.clearTimeout(settling.current);
      settling.current = window.setTimeout(() => {
        if (!touch.current) handBack(panel);
      }, 640);
      return;
    }

    const direction = done.dx < 0 ? -1 : 1;
    // The tab coming in may still carry what an earlier swipe left on it.
    handBack(panelAt(next));
    if (panel && !calm()) {
      panel.style.transition = LEAVE;
      panel.style.translate = `${direction * width * 0.5}px 0px`;
      panel.style.opacity = "0";
    } else {
      handBack(panel);
    }
    onSwipe(next, direction);
  };

  return {
    /** Gives a panel back to its classes: call for the tabs involved when they change by other means. */
    handBack: (i: number) => handBack(panelAt(i)),
    handlers: {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        swallowClick.current = false;
        if (event.pointerType !== "touch") return;
        // A second finger: this is a pinch, not a swipe.
        if (touch.current) return finish(event.timeStamp, true);
        if (event.defaultPrevented || ownTouch(event.target)) return;
        touch.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          axis: null,
          dx: 0,
          moves: [{ t: event.timeStamp, x: event.clientX }],
        };
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        const now = touch.current;
        if (!now || now.id !== event.pointerId) return;
        const dx = event.clientX - now.x;
        if (now.axis === null) {
          now.axis = axisOf(dx, event.clientY - now.y);
          if (now.axis === "y") touch.current = null;
          if (now.axis !== "x") return;
          window.clearTimeout(settling.current);
        }
        now.dx = dx;
        now.moves = [...now.moves.filter((move) => move.t >= event.timeStamp - LATELY), { t: event.timeStamp, x: event.clientX }];

        const panel = panelAt(index);
        const width = panels.current?.getBoundingClientRect().width;
        if (!panel || !width) return;
        const offset = followOffset(dx, index, count);
        panel.style.transition = "none";
        panel.style.translate = `${offset}px 0px`;
        panel.style.opacity = String(1 - Math.min(Math.abs(offset) / width, 1) * SWIPE.fade);
      },
      onPointerUp(event: PointerEvent<HTMLElement>) {
        if (touch.current?.id === event.pointerId) finish(event.timeStamp, false);
      },
      onPointerCancel(event: PointerEvent<HTMLElement>) {
        if (touch.current?.id === event.pointerId) finish(event.timeStamp, true);
      },
      // A swipe that ends over a link or a row must not also press it.
      onClickCapture(event: MouseEvent<HTMLElement>) {
        if (!swallowClick.current) return;
        swallowClick.current = false;
        event.preventDefault();
        event.stopPropagation();
      },
    },
  };
}
