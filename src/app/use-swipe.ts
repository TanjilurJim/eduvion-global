import { useRef, useState, type PointerEvent } from "react";

// Keep vertical gestures native and use the same slide direction for drag and button input.
export function useSwipe(count: number) {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const start = useRef<{ x: number; y: number } | null>(null);
  // Wrap either end of the list without rendering duplicate focusable controls.
  function select(index: number) {
    setDirection(index < active ? -1 : 1);
    setActive((index + count) % count);
  }
  const swipe = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (
        !e.isPrimary ||
        e.button !== 0 ||
        (e.target as Element).closest("button,a")
      )
        return;
      start.current = { x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerCancel() {
      start.current = null;
    },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      if (!e.isPrimary || !start.current) return;
      const dx = e.clientX - start.current.x,
        dy = e.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.4))
        select(active + (dx < 0 ? 1 : -1));
    },
  };
  return { active, select, swipe, direction };
}
