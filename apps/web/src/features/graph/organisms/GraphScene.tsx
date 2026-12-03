import type { GraphEdge } from '@crypt/contract';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  type InterleavedBufferAttribute,
} from 'three';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import type { GraphModelNode } from '../pages/useGraphPage';
import { AUTO_ROTATE, eased, fitFor, fovFor, HOME, nodeRadius, project, toScene } from './camera';
import { placeLabels, type LabelStyle } from './labels';
import type { FrameState } from './useGraphCanvas';

/** Colours and fonts come from the design tokens on :root, read once the page has styles. */
function readTokens() {
  const root = getComputedStyle(document.documentElement);
  const token = (name: string) => root.getPropertyValue(name).trim();
  return {
    ink: token('--color-ink'),
    quiet: token('--color-ink-quiet'),
    faint: token('--color-ink-faint'),
    accent: token('--color-accent'),
    paper: token('--color-paper'),
    serif: token('--font-display'),
    mono: token('--font-mono'),
  };
}
type Tokens = ReturnType<typeof readTokens>;

const RING_SEGMENTS = 64;

/** A flat ring whose radii are set each frame (a 1.5 px outline must stay 1.5 px at any depth). */
function ringGeometry() {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array((RING_SEGMENTS + 1) * 6), 3));
  const index: number[] = [];
  for (let i = 0; i < RING_SEGMENTS; i++) {
    const a = 2 * i;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  geometry.setIndex(index);
  return geometry;
}

function setRing(geometry: BufferGeometry, inner: number, outer: number) {
  const position = geometry.getAttribute('position') as BufferAttribute;
  for (let i = 0; i <= RING_SEGMENTS; i++) {
    const angle = (i / RING_SEGMENTS) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    position.setXYZ(2 * i, inner * cos, inner * sin, 0);
    position.setXYZ(2 * i + 1, outer * cos, outer * sin, 0);
  }
  position.needsUpdate = true;
}

/** The meshes and lines for one graph, built once and moved every frame. */
function buildScene(nodes: GraphModelNode[], edges: GraphEdge[], tokens: Tokens) {
  const group = new Group();
  // Every object is transparent with depth testing off, so renderOrder alone paints far to near, as the prototype does.
  const flat = (color: string) => new MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false });
  const fills = { ink: flat(tokens.ink), faint: flat(tokens.faint), accent: flat(tokens.accent), paper: flat(tokens.paper) };
  const disc = new CircleGeometry(1, 48);
  const ring = (renderOrder = 0) => {
    const mesh = new Mesh(ringGeometry(), fills.ink);
    mesh.frustumCulled = false;
    mesh.renderOrder = renderOrder;
    group.add(mesh);
    return mesh;
  };

  const dots = nodes.map((node) => {
    const fill = node.kind === 'private' ? fills.paper : node.kind === 'theme' ? fills.faint : node.kind === 'other' ? fills.accent : fills.ink;
    const mesh = new Mesh(disc, fill);
    group.add(mesh);
    return { node, mesh, outline: node.kind === 'private' ? ring() : null };
  });
  const focusRings = { hover: ring(), pinned: ring() };

  // Edges, grouped by look: other-crypt links accent, the rest ink; links to a private note dashed.
  const index = new Map(nodes.map((node, i) => [node.id, i]));
  const looks = new Map<string, { color: string; opacity: number; dashed: boolean; pairs: [number, number][] }>();
  for (const { from, to } of edges) {
    const a = index.get(from);
    const b = index.get(to);
    if (a === undefined || b === undefined) continue;
    const kinds = [nodes[a]?.kind, nodes[b]?.kind];
    const other = kinds.includes('other');
    const dashed = kinds.includes('private');
    const key = `${other}-${dashed}`;
    const look = looks.get(key) ?? { color: other ? tokens.accent : tokens.ink, opacity: other ? 0.4 : 0.22, dashed, pairs: [] };
    look.pairs.push([a, b]);
    looks.set(key, look);
  }
  const lines = [...looks.values()].map(({ color, opacity, dashed, pairs }) => {
    const geometry = new LineSegmentsGeometry();
    geometry.setPositions(new Float32Array(pairs.length * 6));
    // Width in CSS px (1, as the prototype), dashes 3 px on, 3 px off measured on screen.
    const material = new LineMaterial({ color, opacity, transparent: true, linewidth: 1, dashed, dashSize: 3, gapSize: 3, depthTest: false, depthWrite: false });
    const line = new LineSegments2(geometry, material);
    if (dashed) line.computeLineDistances();
    line.frustumCulled = false;
    group.add(line);
    return { geometry, material, dashed, pairs };
  });

  function dispose() {
    disc.dispose();
    Object.values(fills).forEach((material) => material.dispose());
    group.traverse((object) => {
      if (object instanceof Mesh && object.geometry !== disc) object.geometry.dispose();
    });
    lines.forEach(({ geometry, material }) => {
      geometry.dispose();
      material.dispose();
    });
  }

  return { group, dots, focusRings, lines, dispose };
}

interface GraphSceneProps {
  nodes: GraphModelNode[];
  edges: GraphEdge[];
  frame: RefObject<FrameState>;
  labelsRef: RefObject<HTMLCanvasElement | null>;
}

/** Inside the r3f canvas: moves the camera, nodes and edges every frame and paints the labels on the 2D overlay. */
export function GraphScene({ nodes, edges, frame, labelsRef }: GraphSceneProps) {
  const camera = useThree((state) => state.camera);
  const tokens = useMemo(readTokens, []);
  const scene = useMemo(() => buildScene(nodes, edges, tokens), [nodes, edges, tokens]);
  const positions = useMemo(() => nodes.map((node) => node.position), [nodes]);
  const widths = useRef(new Map<string, number>());
  const fontsReady = useRef(false);

  useEffect(() => scene.dispose, [scene]);
  // Labels wait for the web fonts, so they are measured and placed with the real glyphs.
  useEffect(() => {
    void document.fonts.ready.then(() => {
      fontsReady.current = true;
    });
  }, []);

  useFrame(({ size }) => {
    const f = frame.current;
    const { width, height } = size;
    f.width = width;
    f.height = height;

    if (f.anim) {
      const t = f.anim.duration > 0 ? (performance.now() - f.anim.t0) / f.anim.duration : 1;
      f.cam = eased(f.anim.from, HOME, t);
      if (t >= 1) f.anim = null;
    } else if (f.autorotate && !f.drag && !f.focus.hoverId && !f.focus.pinnedId) {
      f.cam.yaw += AUTO_ROTATE;
    }

    const fit = fitFor(width, height, positions);
    if (camera instanceof PerspectiveCamera) {
      const fov = fovFor(height, fit, f.cam.zoom);
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    }

    // Project every node: the scene, the labels and the pointer all use these numbers.
    const at = nodes.map((node) => toScene(node.position, f.cam));
    f.projected = nodes.map((node) => {
      const p = project(node.position, f.cam, width, height, fit);
      return { id: node.id, kind: node.kind, label: node.label, ...p, r: nodeRadius(node.kind, p.s) };
    });
    // World units per screen px at a node's depth.
    const perPx = (i: number) => 1 / (fit * (f.projected[i]?.s ?? 1));

    const order = f.projected.map((_, i) => i).sort((a, b) => (f.projected[b]?.depth ?? 0) - (f.projected[a]?.depth ?? 0));
    scene.focusRings.hover.visible = false;
    scene.focusRings.pinned.visible = false;
    order.forEach((i, rank) => {
      const dot = scene.dots[i];
      const p = f.projected[i];
      const xyz = at[i];
      if (!dot || !p || !xyz) return;
      const base = 10 + rank * 3;
      dot.mesh.position.set(...xyz);
      dot.mesh.scale.setScalar(p.r * perPx(i));
      dot.mesh.renderOrder = base;
      if (dot.outline) {
        // A 1.5 px ink ring centred on the dot's edge.
        dot.outline.position.set(...xyz);
        setRing(dot.outline.geometry, (p.r - 0.75) * perPx(i), (p.r + 0.75) * perPx(i));
        dot.outline.renderOrder = base + 1;
      }
      for (const [which, id] of [['hover', f.focus.hoverId], ['pinned', f.focus.pinnedId]] as const) {
        if (id !== p.id) continue;
        // Hovered or pinned: a 1.5 px ink ring 4 px out from the dot.
        const ring = scene.focusRings[which];
        ring.visible = true;
        ring.position.set(...xyz);
        setRing(ring.geometry, (p.r + 3.25) * perPx(i), (p.r + 4.75) * perPx(i));
        ring.renderOrder = base + 2;
      }
    });

    for (const line of scene.lines) {
      line.material.resolution.set(width, height);
      const start = line.geometry.getAttribute('instanceStart') as InterleavedBufferAttribute;
      const ends = start.data.array as Float32Array;
      line.pairs.forEach(([a, b], k) => {
        ends.set(at[a] ?? [0, 0, 0], k * 6);
        ends.set(at[b] ?? [0, 0, 0], k * 6 + 3);
      });
      start.data.needsUpdate = true;
      if (line.dashed) {
        // Distances in screen px, so a dash is 3 px wherever the edge is.
        const distance = line.geometry.getAttribute('instanceDistanceStart') as InterleavedBufferAttribute;
        const lengths = distance.data.array as Float32Array;
        line.pairs.forEach(([a, b], k) => {
          const pa = f.projected[a];
          const pb = f.projected[b];
          lengths[k * 2] = 0;
          lengths[k * 2 + 1] = pa && pb ? Math.hypot(pb.sx - pa.sx, pb.sy - pa.sy) : 0;
        });
        distance.data.needsUpdate = true;
      }
    }

    drawLabels(labelsRef.current, f, tokens, fontsReady.current, widths.current);
  });

  return <primitive object={scene.group} />;
}

const fontOf = (style: LabelStyle, tokens: Tokens) => `400 ${style.size}px ${style.family === 'serif' ? tokens.serif : tokens.mono}`;

/** The prototype's labels: placed by priority, each with a 4 px paper halo, or on a paper box when forced. */
function drawLabels(canvas: HTMLCanvasElement | null, f: FrameState, tokens: Tokens, fontsReady: boolean, widths: Map<string, number>) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(f.width * dpr) || canvas.height !== Math.round(f.height * dpr)) {
    canvas.width = Math.round(f.width * dpr);
    canvas.height = Math.round(f.height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, f.width, f.height);
  if (!fontsReady) return;

  const measure = (text: string, style: LabelStyle) => {
    const key = `${style.size}${style.family}${text}`;
    const known = widths.get(key);
    if (known !== undefined) return known;
    ctx.font = fontOf(style, tokens);
    const width = ctx.measureText(text).width;
    widths.set(key, width);
    return width;
  };
  const tone = { ink: tokens.ink, quiet: tokens.quiet, accent: tokens.accent };

  for (const p of placeLabels(f.projected, { ...f.focus, zoom: f.cam.zoom }, measure)) {
    ctx.font = fontOf(p.style, tokens);
    if (p.boxed) {
      ctx.fillStyle = tokens.paper;
      ctx.fillRect(p.x - 3, p.y - 1, p.width + 6, p.height + 2);
    }
    ctx.textBaseline = 'top';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = tokens.paper;
    ctx.strokeText(p.label, p.x, p.y);
    ctx.fillStyle = tone[p.style.tone];
    ctx.fillText(p.label, p.x, p.y);
  }
}
