import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

import { useLatest } from "./use-latest";

const THRESHOLD_PX = 4;

interface DragDelta {
  x: number;
  y: number;
}

interface PointerDragOptions<T> {
  /** Shown everywhere while dragging, so the cursor never flickers off the target. */
  cursor: "ns-resize" | "ew-resize";
  /** Returns the drag context, or null to ignore this pointer. */
  start: (event: PointerEvent<HTMLElement>) => T | null;
  move: (context: T, delta: DragDelta, event: PointerEvent<HTMLElement>) => void;
  end?: (context: T, moved: boolean) => void;
}

interface Drag<T> {
  context: T;
  pointerId: number;
  origin: DragDelta;
  moved: boolean;
  target: HTMLElement;
}

function lockCursor(cursor: string | null) {
  const root = document.documentElement;
  if (cursor) {
    root.dataset.dragCursor = "";
    root.style.setProperty("--drag-cursor", cursor);
  } else {
    delete root.dataset.dragCursor;
    root.style.removeProperty("--drag-cursor");
  }
}

export function usePointerDrag<T>(options: PointerDragOptions<T>) {
  const latest = useLatest(options);
  const drag = useRef<Drag<T> | null>(null);
  const [active, setActive] = useState<T | null>(null);

  const finish = useCallback(
    (pointerId?: number) => {
      const current = drag.current;
      if (!current || (pointerId !== undefined && pointerId !== current.pointerId)) return;
      drag.current = null;
      if (current.target.hasPointerCapture(current.pointerId)) {
        current.target.releasePointerCapture(current.pointerId);
      }
      lockCursor(null);
      setActive(null);
      latest.current.end?.(current.context, current.moved);
    },
    [latest],
  );

  useEffect(() => {
    if (active === null) return;
    const onBlur = () => finish();
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, [active, finish]);

  useEffect(() => () => lockCursor(null), []);

  const handlers = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0) return;
      const context = latest.current.start(event);
      if (context === null) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = {
        context,
        pointerId: event.pointerId,
        origin: { x: event.clientX, y: event.clientY },
        moved: false,
        target: event.currentTarget,
      };
      setActive(() => context);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const current = drag.current;
      if (!current || current.pointerId !== event.pointerId) return;
      // Released outside the page: no pointerup will arrive.
      if (!(event.buttons & 1)) return finish(event.pointerId);
      const delta = { x: event.clientX - current.origin.x, y: event.clientY - current.origin.y };
      if (!current.moved) {
        if (Math.hypot(delta.x, delta.y) < THRESHOLD_PX) return;
        current.moved = true;
        lockCursor(latest.current.cursor);
      }
      latest.current.move(current.context, delta, event);
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => finish(event.pointerId),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => finish(event.pointerId),
    onLostPointerCapture: (event: PointerEvent<HTMLElement>) => finish(event.pointerId),
  };

  return { active, handlers };
}
