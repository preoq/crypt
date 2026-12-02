import { useEffect, useRef, type PointerEvent } from 'react';
import type { Peek } from '../pages/useGraphPage';
import { dragged, HOME, nodeAt, peekAnchor, RECENTER_MS, zoomed, type Camera } from './camera';
import type { LabelNode } from './labels';

/** A node as drawn this frame: where it is on screen and its dot radius. */
export interface ProjectedNode extends LabelNode {
  r: number;
}

/** Everything the frame loop reads and writes. It lives in a ref, so frames never re-render React. */
export interface FrameState {
  cam: Camera;
  drag: { x: number; y: number; from: Camera; moved: boolean } | null;
  anim: { t0: number; from: Camera; duration: number } | null;
  /** Turns off for good at the first press, as in the prototype; never on under reduced motion. */
  autorotate: boolean;
  focus: { hoverId: string | null; pinnedId: string | null };
  /** This frame's projection, in node order: labels and hit-tests read it. */
  projected: ProjectedNode[];
  width: number;
  height: number;
}

interface GraphCanvasInput {
  hoverId: string | null;
  pinnedId: string | null;
  recentered: number;
  onHover: (peek: Peek | null) => void;
  onClick: (peek: Peek | null) => void;
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The graph's camera and pointer: drag rotates, the wheel zooms, hover peeks, a click pins; Recenter eases home. */
export function useGraphCanvas({ hoverId, pinnedId, recentered, onHover, onClick }: GraphCanvasInput) {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLCanvasElement>(null);
  const frame = useRef<FrameState>({
    cam: { ...HOME },
    drag: null,
    anim: null,
    autorotate: false,
    focus: { hoverId, pinnedId },
    projected: [],
    width: 0,
    height: 0,
  });
  const hoverSent = useRef<string | null>(null);
  const firstRecenter = useRef(recentered);

  useEffect(() => {
    frame.current.autorotate = !reducedMotion();
  }, []);

  useEffect(() => {
    frame.current.focus = { hoverId, pinnedId };
  }, [hoverId, pinnedId]);

  useEffect(() => {
    if (recentered === firstRecenter.current) return;
    const f = frame.current;
    f.anim = { t0: performance.now(), from: { ...f.cam }, duration: reducedMotion() ? 0 : RECENTER_MS };
  }, [recentered]);

  // The wheel must be non-passive to keep the page from scrolling, which React's onWheel can't promise.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    function onWheel(event: WheelEvent) {
      event.preventDefault();
      frame.current.cam.zoom = zoomed(frame.current.cam.zoom, event.deltaY);
    }
    container.addEventListener('wheel', onWheel, { passive: false });
    return () => container.removeEventListener('wheel', onWheel);
  }, []);

  function at(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const f = frame.current;
    const node = f.projected[nodeAt(f.projected, event.clientX - box.left, event.clientY - box.top)];
    return node ? { id: node.id, ...peekAnchor(node.sx, node.sy, f.width) } : null;
  }

  function hover(peek: Peek | null) {
    if ((peek?.id ?? null) === hoverSent.current) return;
    hoverSent.current = peek?.id ?? null;
    onHover(peek);
  }

  const handlers = {
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      const f = frame.current;
      f.drag = { x: event.clientX, y: event.clientY, from: { ...f.cam }, moved: false };
      f.autorotate = false;
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      const f = frame.current;
      if (f.drag) {
        const dx = event.clientX - f.drag.x;
        const dy = event.clientY - f.drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) f.drag.moved = true;
        f.cam = { ...dragged(f.drag.from, dx, dy), zoom: f.cam.zoom };
        event.currentTarget.style.cursor = 'grabbing';
        return;
      }
      const peek = at(event);
      hover(peek);
      event.currentTarget.style.cursor = peek ? 'pointer' : 'grab';
    },
    onPointerUp(event: PointerEvent<HTMLDivElement>) {
      const f = frame.current;
      const wasDrag = f.drag?.moved ?? false;
      f.drag = null;
      event.currentTarget.style.cursor = 'grab';
      if (!wasDrag) onClick(at(event));
    },
    onPointerLeave() {
      hover(null);
    },
  };

  return { containerRef, labelsRef, frame, handlers };
}
