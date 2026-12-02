export const EDGE_SLIDER_SELECTOR = "[data-edge-slider]";

export function findWordElement(container: Element | null, target: EventTarget | null) {
  const element = target instanceof Element ? target.closest<HTMLElement>("[data-word-index]") : null;
  if (!element || !container?.contains(element)) return null;
  return { element, index: Number(element.dataset.wordIndex) };
}

export function wordElement(container: Element | null, index: number) {
  return container?.querySelector<HTMLElement>(`[data-word-index="${index}"]`) ?? null;
}

export function wordCoreElement(container: Element | null, index: number) {
  return wordElement(container, index)?.querySelector<HTMLElement>("[data-word-core]") ?? null;
}
