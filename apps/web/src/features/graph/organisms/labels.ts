// The prototype's label placement (graph.js), ported as-is: labels go in priority order, each trying below, above,
// right and left of its dot, and are hidden when all four collide (they come back on hover).
import { nodeRadius, type NodeKind, type Projected } from './camera';

export interface LabelNode extends Projected {
  id: string;
  kind: NodeKind;
  label: string;
}

export interface LabelStyle {
  size: number;
  family: 'serif' | 'mono';
  tone: 'ink' | 'quiet' | 'accent';
}

export function labelStyle(kind: NodeKind): LabelStyle {
  if (kind === 'center') return { size: 20, family: 'serif', tone: 'ink' };
  if (kind === 'other') return { size: 11, family: 'mono', tone: 'accent' };
  if (kind === 'theme') return { size: 11, family: 'mono', tone: 'quiet' };
  return { size: 11, family: 'mono', tone: 'ink' };
}

export interface Focus {
  hoverId: string | null;
  pinnedId: string | null;
}

/** Lower goes first: pinned or hovered, then the centre, then nearer the camera, with themes after notes. */
export function priority(node: LabelNode, focus: Focus) {
  if (node.id === focus.pinnedId || node.id === focus.hoverId) return -1e6;
  const kindRank = node.kind === 'center' ? -5e5 : node.kind === 'theme' ? 3000 : 0;
  return kindRank + node.depth;
}

export interface Placement {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  style: LabelStyle;
  /** Shown although every spot collides (pinned, hovered or the centre): drawn on a paper box. */
  boxed: boolean;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  dot?: string;
}

const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/** Which labels show and where (top-left corner, CSS px), in drawing order. `measure` gives a label's width. */
export function placeLabels(
  nodes: readonly LabelNode[],
  focus: Focus & { zoom: number },
  measure: (text: string, style: LabelStyle) => number,
): Placement[] {
  // Dots are obstacles too, so a label never sits on another node.
  const placed: Box[] = nodes.map((node) => {
    const rr = nodeRadius(node.kind, node.s) + 2;
    return { x: node.sx - rr, y: node.sy - rr, w: rr * 2, h: rr * 2, dot: node.id };
  });
  const placements: Placement[] = [];
  const order = [...nodes].sort((a, b) => priority(a, focus) - priority(b, focus));

  for (const node of order) {
    const forced = node.id === focus.pinnedId || node.id === focus.hoverId || node.kind === 'center';
    // Zoom-based hiding: themes need zoom 0.9 or more; anything far back (s < 0.82) waits for hover.
    if (!forced && node.kind === 'theme' && focus.zoom < 0.9) continue;
    if (!forced && node.s < 0.82) continue;

    const style = labelStyle(node.kind);
    const w = measure(node.label, style);
    const h = style.size + 2;
    const r = nodeRadius(node.kind, node.s) + 5;
    const spots = [
      { x: node.sx - w / 2, y: node.sy + r }, // below
      { x: node.sx - w / 2, y: node.sy - r - h }, // above
      { x: node.sx + r, y: node.sy - h / 2 }, // right
      { x: node.sx - r - w, y: node.sy - h / 2 }, // left
    ];
    const others = placed.filter((box) => box.dot !== node.id);
    const free = spots.find((spot) => {
      const box = { x: spot.x - 2, y: spot.y - 1, w: w + 4, h: h + 2 };
      return !others.some((other) => overlaps(box, other));
    });
    const spot = free ?? (forced ? spots[0] : undefined);
    if (!spot) continue;
    placed.push({ x: spot.x - 2, y: spot.y - 1, w: w + 4, h: h + 2 });
    placements.push({ id: node.id, label: node.label, x: spot.x, y: spot.y, width: w, height: h, style, boxed: forced && !free });
  }
  return placements;
}
