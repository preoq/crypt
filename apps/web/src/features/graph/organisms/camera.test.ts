import { describe, expect, it } from 'vitest';
import { DISTANCE, dragged, eased, fitFor, fovFor, HOME, nodeAt, nodeRadius, peekAnchor, project, toScene, zoomed } from './camera';

const W = 1440;
const H = 800;
const fit = 1.2;

describe('project', () => {
  it('puts the centre in the middle of the screen, at the zoom’s scale', () => {
    expect(project({ x: 0, y: 0, z: 0 }, HOME, W, H, fit)).toEqual({ sx: W / 2, sy: H / 2, depth: 0, s: 1 });
    expect(project({ x: 0, y: 0, z: 0 }, { ...HOME, zoom: 2 }, W, H, fit).s).toBe(2);
  });

  it('draws nearer nodes larger', () => {
    const near = project({ x: 0, y: 0, z: -100 }, { yaw: 0, pitch: 0, zoom: 1 }, W, H, fit);
    const far = project({ x: 0, y: 0, z: 100 }, { yaw: 0, pitch: 0, zoom: 1 }, W, H, fit);
    expect(near.s).toBeGreaterThan(far.s);
    expect(near.depth).toBeLessThan(far.depth);
  });

  it('agrees with the WebGL camera: a pinhole at DISTANCE with the field of view from fovFor', () => {
    const cam = { yaw: 0.7, pitch: -0.4, zoom: 1.3 };
    const p = { x: 120, y: -80, z: 60 };
    const [X, Y, Z] = toScene(p, cam);
    const focal = H / 2 / Math.tan(((fovFor(H, fit, cam.zoom) / 2) * Math.PI) / 180);
    const { sx, sy } = project(p, cam, W, H, fit);
    expect(W / 2 + (X * focal) / (DISTANCE - Z)).toBeCloseTo(sx, 6);
    expect(H / 2 - (Y * focal) / (DISTANCE - Z)).toBeCloseTo(sy, 6);
  });

  it('fits the layout into 40% of the shorter side', () => {
    expect(fitFor(W, H, [{ x: 0, y: 0, z: 0 }, { x: 0, y: 160, z: 0 }])).toBe((H * 0.4) / 160);
  });
});

describe('controls', () => {
  it('rotates 0.006 rad a pixel, with pitch held within ±1.2', () => {
    expect(dragged(HOME, 100, 0).yaw).toBeCloseTo(HOME.yaw + 0.6);
    expect(dragged(HOME, 0, 1000).pitch).toBe(1.2);
    expect(dragged(HOME, 0, -1000).pitch).toBe(-1.2);
  });

  it('zooms by 0.92 and 1.08 a wheel step, between 0.5 and 2.4', () => {
    expect(zoomed(1, 10)).toBeCloseTo(0.92);
    expect(zoomed(1, -10)).toBeCloseTo(1.08);
    expect(zoomed(0.51, 10)).toBe(0.5);
    expect(zoomed(2.39, -10)).toBe(2.4);
  });

  it('eases out from one view to another', () => {
    const from = { yaw: 2, pitch: 1, zoom: 2 };
    expect(eased(from, HOME, 0)).toEqual(from);
    const end = eased(from, HOME, 1);
    expect(end.yaw).toBeCloseTo(HOME.yaw, 12);
    expect(end.pitch).toBeCloseTo(HOME.pitch, 12);
    expect(end.zoom).toBeCloseTo(HOME.zoom, 12);
    const half = eased(from, HOME, 0.5);
    expect(half.zoom).toBeLessThan(1.5); // past the halfway mark at half time
  });
});

describe('nodeAt', () => {
  const nodes = [
    { sx: 100, sy: 100, r: 5 },
    { sx: 130, sy: 100, r: 20 },
  ];

  it('finds the nearest node within its dot plus 4 px, and at least 10 px', () => {
    expect(nodeAt(nodes, 108, 100)).toBe(0);
    expect(nodeAt(nodes, 112, 100)).toBe(1);
    expect(nodeAt(nodes, 100, 60)).toBe(-1);
  });
});

it('sizes dots by kind: centre 10, note 5, theme 4, other 6, private 5', () => {
  expect([nodeRadius('center', 1), nodeRadius('note', 1), nodeRadius('theme', 1), nodeRadius('other', 1), nodeRadius('private', 2)]).toEqual([
    10, 5, 4, 6, 10,
  ]);
});

it('puts the peek card below right of the node, clear of the right edge', () => {
  expect(peekAnchor(100, 50, W)).toEqual({ left: 122, top: 72 });
  expect(peekAnchor(W - 20, 50, W)).toEqual({ left: W - 280, top: 72 });
});
