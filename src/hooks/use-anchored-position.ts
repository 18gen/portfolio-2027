import { useEffect, useLayoutEffect, type RefObject } from "react";

import { useLatest } from "./use-latest";

export interface AnchoredPositionOptions {
  /** Positioned ancestor the element is absolutely placed in. */
  container: RefObject<HTMLElement | null>;
  anchor: RefObject<Element | null>;
  /** Picks the element to anchor to inside `anchor`, e.g. one word in a paragraph. */
  resolve?: (anchor: Element) => Element | null;
  side: "top" | "bottom";
  gap?: number | ((anchor: Element) => number);
  /** Keeps the element this many px inside the container's left and right edges. */
  inset?: number;
}

function position(element: HTMLElement | null, options: AnchoredPositionOptions) {
  const { container, anchor, resolve, side, gap = 0, inset } = options;
  const box = container.current;
  if (!element || !box) return;

  const base = anchor.current;
  const target = base && resolve ? resolve(base) : base;
  if (!target) {
    element.style.visibility = "hidden";
    return;
  }

  const bounds = box.getBoundingClientRect();
  const rect = target.getBoundingClientRect();
  const offset = typeof gap === "function" ? gap(target) : gap;
  const { offsetWidth: width, offsetHeight: height } = element;

  let left = rect.left + rect.width / 2 - width / 2;
  if (inset !== undefined) {
    left = Math.max(bounds.left + inset, Math.min(bounds.right - inset - width, left));
  }
  const top = side === "bottom" ? rect.bottom + offset : rect.top - offset - height;

  element.style.left = `${left - bounds.left}px`;
  element.style.top = `${top - bounds.top}px`;
  element.style.visibility = "visible";
}

/** Centres an absolutely positioned element above or below an anchor, after every render and on resize. */
export function useAnchoredPosition(target: RefObject<HTMLElement | null>, options: AnchoredPositionOptions) {
  const latest = useLatest(options);

  useLayoutEffect(() => {
    position(target.current, latest.current);
  });

  useEffect(() => {
    const box = latest.current.container.current;
    if (!box) return;
    const observer = new ResizeObserver(() => position(target.current, latest.current));
    observer.observe(box);
    return () => observer.disconnect();
  }, [target, latest]);
}
