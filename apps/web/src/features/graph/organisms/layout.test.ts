import { describe, expect, it } from 'vitest';
import { layout, seeded, SPREAD } from './layout';

const nodes = [{ id: 'c', fixed: true }, ...['a', 'b', 'd', 'e', 'f', 'g'].map((id) => ({ id }))];
const edges = [
  { from: 'c', to: 'a' },
  { from: 'c', to: 'b' },
  { from: 'a', to: 'd' },
  { from: 'e', to: 'f' },
];
const distance = (p: { x: number; y: number; z: number }, q: { x: number; y: number; z: number }) =>
  Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);

describe('seeded', () => {
  it('is deterministic noise in [0, 1)', () => {
    for (let i = 0; i < 50; i++) {
      expect(seeded(i)).toBe(seeded(i));
      expect(seeded(i)).toBeGreaterThanOrEqual(0);
      expect(seeded(i)).toBeLessThan(1);
    }
  });
});

describe('layout', () => {
  it('places the same graph in the same places every time', () => {
    expect(layout(nodes, edges)).toEqual(layout(nodes, edges));
  });

  it('keeps a fixed node (the centre) at the origin', () => {
    expect(layout(nodes, edges)[0]).toEqual({ x: 0, y: 0, z: 0 });
  });

  it('spreads every other node out to a finite position around the centre', () => {
    const points = layout(nodes, edges).slice(1);
    for (const p of points) {
      expect(Number.isFinite(p.x + p.y + p.z)).toBe(true);
      expect(Math.hypot(p.x, p.y, p.z)).toBeGreaterThan(SPREAD * 0.2);
    }
  });

  it('pulls linked nodes closer than unlinked ones', () => {
    const p = layout(nodes, edges);
    const at = (id: string) => p[nodes.findIndex((n) => n.id === id)] ?? { x: 0, y: 0, z: 0 };
    expect(distance(at('e'), at('f'))).toBeLessThan(distance(at('e'), at('d')));
  });

  it('ignores an edge to a node that isn’t there', () => {
    expect(layout(nodes, [...edges, { from: 'a', to: 'missing' }])).toEqual(layout(nodes, edges));
  });
});
