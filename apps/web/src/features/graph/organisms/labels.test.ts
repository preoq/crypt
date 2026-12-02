import { describe, expect, it } from 'vitest';
import { placeLabels, priority, type Focus, type LabelNode, type LabelStyle } from './labels';

const node = (id: string, kind: LabelNode['kind'], sx: number, sy: number, extra: Partial<LabelNode> = {}): LabelNode => ({
  id,
  kind,
  label: id,
  sx,
  sy,
  depth: 0,
  s: 1,
  ...extra,
});
/** Every label is 40 px wide. */
const measure = (_text: string, _style: LabelStyle) => 40;
const focus: Focus & { zoom: number } = { hoverId: null, pinnedId: null, zoom: 1 };
const ids = (nodes: LabelNode[], f = focus) => placeLabels(nodes, f, measure).map((p) => p.id);

describe('placeLabels', () => {
  it('puts a label centred below its dot by default', () => {
    const [p] = placeLabels([node('a', 'note', 200, 200)], focus, measure);
    expect(p).toMatchObject({ x: 180, y: 210, width: 40, height: 13, boxed: false });
  });

  it('tries above, then right, then left when below collides', () => {
    const a = node('a', 'note', 200, 200);
    const below = node('b', 'note', 200, 216);
    expect(placeLabels([a, below], focus, measure).find((p) => p.id === 'a')).toMatchObject({ y: 200 - 10 - 13 });
    const above = node('c', 'note', 200, 184);
    expect(placeLabels([a, below, above], focus, measure).find((p) => p.id === 'a')).toMatchObject({ x: 210 });
  });

  it('hides a label when all four spots collide, but always shows the centre, on a paper box', () => {
    const crowd = [node('n', 'note', 200, 216), node('s', 'note', 200, 184), node('e', 'note', 225, 200), node('w', 'note', 175, 200)];
    expect(ids([node('a', 'note', 200, 200), ...crowd])).not.toContain('a');
    const centre = placeLabels([node('c', 'center', 200, 200, { depth: 1e6 }), ...crowd], focus, measure).find((p) => p.id === 'c');
    expect(centre).toMatchObject({ boxed: true, y: 200 + 10 + 5 });
  });

  it('hides themes below zoom 0.9, and far nodes (scale under 0.82), unless hovered or pinned', () => {
    const theme = node('t', 'theme', 100, 100);
    const far = node('f', 'note', 400, 400, { s: 0.8 });
    expect(ids([theme, far], { ...focus, zoom: 0.85 })).toEqual([]);
    expect(ids([theme, far], { ...focus, zoom: 0.85, hoverId: 't', pinnedId: 'f' }).sort()).toEqual(['f', 't']);
  });

  it('styles the centre serif 20 px, other crypts accent, themes quiet', () => {
    const placements = placeLabels([node('c', 'center', 0, 0), node('o', 'other', 300, 0), node('t', 'theme', 600, 0)], focus, measure);
    expect(placements.map((p) => p.style)).toEqual([
      { size: 20, family: 'serif', tone: 'ink' },
      { size: 11, family: 'mono', tone: 'accent' },
      { size: 11, family: 'mono', tone: 'quiet' },
    ]);
  });
});

describe('priority', () => {
  it('places pinned or hovered first, then the centre, then nearer nodes, themes last', () => {
    const near = node('near', 'note', 0, 0, { depth: -50 });
    const far = node('far', 'note', 0, 0, { depth: 50 });
    const theme = node('theme', 'theme', 0, 0, { depth: -100 });
    const centre = node('c', 'center', 0, 0);
    const order = [far, theme, near, centre].sort((a, b) => priority(a, focus) - priority(b, focus)).map((n) => n.id);
    expect(order).toEqual(['c', 'near', 'far', 'theme']);
    expect(priority(theme, { hoverId: 'theme', pinnedId: null })).toBeLessThan(priority(centre, focus));
  });
});
