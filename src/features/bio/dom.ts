import type { Box, Point } from "./geometry";
import type { Layout } from "./session";

/** Where ⊕ rests, past the end marker by a little more than a space. */
const REST_EM = 0.62;

/** False while the element or an ancestor is display: none, e.g. inside a tab panel that is not selected. */
export function isRendered(element: Element): boolean {
  return element.getClientRects().length > 0;
}

/**
 * Measures the text inside the canvas, relative to the canvas's top-left corner. Null while the canvas
 * is not rendered: its boxes would all be zero, and the writer would take every word as already reached.
 */
export function measureLayout(canvas: HTMLElement): { layout: Layout; origin: Point } | null {
  if (!isRendered(canvas)) return null;
  const text = canvas.querySelector<HTMLElement>("[data-bio-text]");
  const end = canvas.querySelector<HTMLElement>("[data-bio-end]");
  if (!text || !end) return null;

  const frame = canvas.getBoundingClientRect();
  const local = (rect: DOMRect): Box => ({
    left: rect.left - frame.left,
    right: rect.right - frame.left,
    top: rect.top - frame.top,
    bottom: rect.bottom - frame.top,
  });
  const style = getComputedStyle(text);
  const em = parseFloat(style.fontSize);
  const marker = local(end.getBoundingClientRect());

  return {
    origin: { x: frame.left, y: frame.top },
    layout: {
      boxes: Array.from(text.querySelectorAll("[data-core]"), (core) => local(core.getBoundingClientRect())),
      lineHeight: parseFloat(style.lineHeight),
      end: { x: marker.left + em * REST_EM, y: (marker.top + marker.bottom) / 2 },
      text: local(text.getBoundingClientRect()),
      width: frame.width,
      height: frame.height,
    },
  };
}

export function originOf(canvas: HTMLElement): Point {
  const frame = canvas.getBoundingClientRect();
  return { x: frame.left, y: frame.top };
}

/** Keeps one cursor on the whole page while a drag runs, even outside the element that started it. */
export function lockCursor(cursor: string | null) {
  const root = document.documentElement;
  if (cursor) {
    root.dataset.dragCursor = "";
    root.style.setProperty("--drag-cursor", cursor);
  } else {
    delete root.dataset.dragCursor;
    root.style.removeProperty("--drag-cursor");
  }
}

export function wordIndexOf(target: EventTarget | null): number | null {
  const word = target instanceof Element ? target.closest<HTMLElement>("[data-word-index]") : null;
  return word ? Number(word.dataset.wordIndex) : null;
}

export function wordElement(container: Element, index: number) {
  return container.querySelector<HTMLElement>(`[data-word-index="${index}"]`);
}
