import type { CryptGraph } from '@crypt/contract';
import { describe, expect, it } from 'vitest';
import { edenGraph, sparseGraph } from '../../../shared/fixtures';
import { fitFor, HOME, project } from '../organisms/camera';
import { graphModel, graphViewReducer, initialView, PRIVATE_LINE, shownPeek, sparseMessage, type GraphViewEvent } from './useGraphPage';

const run = (events: GraphViewEvent[], from = initialView) => events.reduce(graphViewReducer, from);
const peek = (id: string) => ({ id, left: 10, top: 20 });

describe('graphModel', () => {
  const model = graphModel(edenGraph, 'eoe');

  it('puts the crypt at the centre, at the origin, then every node in order', () => {
    expect(model.nodes[0]).toMatchObject({ id: 'eoe', kind: 'center', label: 'East of Eden', position: { x: 0, y: 0, z: 0 } });
    expect(model.nodes.slice(1).map((n) => n.id)).toEqual(edenGraph.nodes.map((n) => n.id));
  });

  it('links notes, other crypts and private notes to their own note page; not themes or the centre', () => {
    const href = (id: string) => model.nodes.find((n) => n.id === id)?.href;
    expect(href('tim')).toBe('/crypts/eoe/notes/n3');
    expect(href('pl')).toBe('/crypts/pl/notes/p1');
    expect(href('adam')).toBe('/crypts/eoe/notes/m1');
    expect(href('fw')).toBeNull();
    expect(href('eoe')).toBeNull();
  });

  it('gives a private node only the fixed private line, never note text', () => {
    expect(model.nodes.find((n) => n.id === 'adam')?.line).toBe(PRIVATE_LINE);
    expect(model.nodes.find((n) => n.id === 'gen')?.line).toBeNull();
  });
});

describe('sparseMessage', () => {
  const withNotes = (count: number): CryptGraph => ({
    ...edenGraph,
    nodes: [...edenGraph.nodes.filter((n) => n.kind !== 'note'), ...edenGraph.nodes.filter((n) => n.kind === 'note').slice(0, count)],
  });

  it('spells out zero, one or two notes, and says nothing from three', () => {
    expect(sparseMessage(withNotes(0))).toBe('No notes so far.');
    expect(sparseMessage(withNotes(1))).toBe('One note so far.');
    expect(sparseMessage(sparseGraph('dune', 'Dune'))).toBe('Two notes so far.');
    expect(sparseMessage(withNotes(3))).toBeNull();
    expect(sparseMessage(edenGraph)).toBeNull();
  });
});

describe('graphViewReducer', () => {
  it('switches between the graph and the list, dropping any hover or pin', () => {
    const list = run([{ type: 'click', peek: peek('tim') }, { type: 'hover', peek: peek('sam') }, { type: 'list' }]);
    expect(list).toMatchObject({ view: 'list', hover: null, pinned: null });
    expect(run([{ type: 'graph' }], list).view).toBe('graph');
  });

  it('shows the hovered node’s peek, and the pinned one over it', () => {
    const hovered = run([{ type: 'hover', peek: peek('sam') }]);
    expect(shownPeek(hovered)).toEqual({ peek: peek('sam'), pinned: false });
    const both = run([{ type: 'click', peek: peek('tim') }], hovered);
    expect(shownPeek(both)).toEqual({ peek: peek('tim'), pinned: true });
    expect(shownPeek(initialView)).toBeNull();
  });

  it('pins on click, unpins on a second click or a click on empty space, and moves the pin to another node', () => {
    const pinned = run([{ type: 'click', peek: peek('tim') }]);
    expect(pinned.pinned?.id).toBe('tim');
    expect(run([{ type: 'click', peek: peek('tim') }], pinned).pinned).toBeNull();
    expect(run([{ type: 'click', peek: null }], pinned).pinned).toBeNull();
    expect(run([{ type: 'click', peek: peek('sam') }], pinned).pinned?.id).toBe('sam');
  });

  it('unpins on Recenter and counts it, so the canvas eases home', () => {
    const recentered = run([{ type: 'click', peek: peek('tim') }, { type: 'recenter' }]);
    expect(recentered).toMatchObject({ pinned: null, recentered: 1 });
  });
});

describe('the East of Eden graph matches the prototype', () => {
  // [id, sx, sy, s] from the prototype's own graph.js, mounted on a 1440 × 783 canvas at the home camera.
  const prototype: [string, number, number, number][] = [
    ['eoe', 720, 391.5, 1],
    ['lee', 681.75, 419.34, 0.8825],
    ['sam', 793.9, 525.01, 0.9471],
    ['sal', 562.35, 375.25, 1.0899],
    ['tim', 695.52, 276.84, 0.9178],
    ['cain', 846.06, 432.72, 1.1045],
    ['bible', 565.9, 332.73, 0.872],
    ['trask', 892.42, 352.69, 1.0065],
    ['jn', 621.38, 581.44, 1.1496],
    ['cov', 655.07, 581.49, 0.996],
    ['js', 707.02, 417.15, 1.1706],
    ['ge', 789.74, 271.76, 1.1163],
    ['fw', 814.57, 216.56, 0.8709],
    ['gen', 821.26, 275.89, 1.009],
    ['gow', 438.23, 287.39, 1.0361],
    ['pl', 909.08, 160.59, 0.9634],
    ['adam', 641.58, 133.95, 0.9813],
  ];

  it('puts every node where the prototype does, at the same scale', () => {
    const { nodes } = graphModel(edenGraph, 'eoe');
    const positions = nodes.map((n) => n.position);
    const fit = fitFor(1440, 783, positions);
    const actual = nodes.map((n) => {
      const p = project(n.position, HOME, 1440, 783, fit);
      return [n.id, p.sx, p.sy, p.s] as const;
    });
    actual.forEach(([id, sx, sy, s], i) => {
      const [pid, psx, psy, ps] = prototype[i] ?? ['', 0, 0, 0];
      expect(id).toBe(pid);
      expect(sx).toBeCloseTo(psx, 1);
      expect(sy).toBeCloseTo(psy, 1);
      expect(s).toBeCloseTo(ps, 3);
    });
  });
});
