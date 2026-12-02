// The prototype's camera (graph.js), with the same numbers: yaw and pitch rotate the layout, and a pinhole camera
// 900 units away projects it. The WebGL scene uses the same maths, so labels and hit-tests land on the drawn nodes.
import type { Point3 } from './layout';

export type NodeKind = 'center' | 'note' | 'theme' | 'other' | 'private';

export interface Camera {
  yaw: number;
  pitch: number;
  zoom: number;
}

/** Where the graph opens, and where Recenter returns. */
export const HOME: Camera = { yaw: -0.35, pitch: 0.22, zoom: 1 };
/** The camera's distance from the centre, in layout units. */
export const DISTANCE = 900;
/** Yaw added each frame while auto-rotating. */
export const AUTO_ROTATE = 0.0012;
export const RECENTER_MS = 400;

/** A node on screen: its position in CSS px, its depth (larger is further) and its perspective scale. */
export interface Projected {
  sx: number;
  sy: number;
  depth: number;
  s: number;
}

/** The point rotated by the camera: x right, y down, z away from the viewer. */
function rotate(p: Point3, cam: Camera) {
  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);
  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const x1 = p.x * cy - p.z * sy;
  const z1 = p.x * sy + p.z * cy;
  return { x: x1, y: p.y * cp - z1 * sp, z: p.y * sp + z1 * cp };
}

/** Layout units to screen px at zoom 1, so the layout fills 40% of the shorter side. */
export function fitFor(width: number, height: number, points: readonly Point3[]) {
  const r0 = Math.max(0, ...points.map((p) => Math.hypot(p.x, p.y, p.z))) || 1;
  return (Math.min(width, height) * 0.4) / r0;
}

export function project(p: Point3, cam: Camera, width: number, height: number, fit: number): Projected {
  const r = rotate(p, cam);
  const s = (DISTANCE / Math.max(200, DISTANCE + r.z)) * cam.zoom;
  return { sx: width / 2 + r.x * s * fit, sy: height / 2 + r.y * s * fit, depth: r.z, s };
}

/** The point in the WebGL scene, whose camera sits at z = DISTANCE looking down -z with y up. */
export function toScene(p: Point3, cam: Camera): [number, number, number] {
  const r = rotate(p, cam);
  return [r.x, -r.y, -r.z];
}

/** The vertical field of view (degrees) that gives the scene the same projection as `project`. */
export const fovFor = (height: number, fit: number, zoom: number) =>
  (2 * Math.atan(height / (2 * DISTANCE * fit * zoom)) * 180) / Math.PI;

const BASE_RADIUS: Record<NodeKind, number> = { center: 10, note: 5, theme: 4, other: 6, private: 5 };

/** A node's dot radius in px. */
export const nodeRadius = (kind: NodeKind, s: number) => BASE_RADIUS[kind] * s;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Dragging by (dx, dy) px from where the drag started rotates the graph; pitch stops at ±1.2. */
export const dragged = (start: Camera, dx: number, dy: number): Camera => ({
  ...start,
  yaw: start.yaw + dx * 0.006,
  pitch: clamp(start.pitch + dy * 0.006, -1.2, 1.2),
});

/** One wheel step: scrolling down zooms out by 0.92, up zooms in by 1.08, between 0.5 and 2.4. */
export const zoomed = (zoom: number, deltaY: number) => clamp(zoom * (deltaY > 0 ? 0.92 : 1.08), 0.5, 2.4);

/** The camera t (0 to 1) of the way from one view to another, eased out. */
export function eased(from: Camera, to: Camera, t: number): Camera {
  const e = 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  return {
    yaw: from.yaw + (to.yaw - from.yaw) * e,
    pitch: from.pitch + (to.pitch - from.pitch) * e,
    zoom: from.zoom + (to.zoom - from.zoom) * e,
  };
}

/** The index of the node under (x, y), the nearest within its dot plus 4 px (at least 10 px), or -1. */
export function nodeAt(nodes: readonly { sx: number; sy: number; r: number }[], x: number, y: number) {
  let best = -1;
  let bestDistance = Infinity;
  nodes.forEach((node, i) => {
    const d = Math.hypot(node.sx - x, node.sy - y);
    if (d < Math.max(10, node.r + 4) && d < bestDistance) {
      bestDistance = d;
      best = i;
    }
  });
  return best;
}

/** Where the peek card goes for a node at (sx, sy): below right, kept 280 px from the right edge. */
export const peekAnchor = (sx: number, sy: number, width: number) => ({ left: Math.min(sx + 22, width - 280), top: sy + 22 });
