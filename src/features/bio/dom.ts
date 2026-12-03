export function wordElement(container: Element | null, index: number) {
  return container?.querySelector<HTMLElement>(`[data-word-index="${index}"]`) ?? null;
}
