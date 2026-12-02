// The prototype's graph layout (graph.js), ported with the same numbers: a Fibonacci-sphere seed, then a short 3D
// force relaxation. Deterministic: the same nodes and edges always land in the same places.

export interface Point3 {
  x: number;
  y: number;
  z: number;
}

/** How far the layout spreads (the crypt graph's 210). */
export const SPREAD = 210;
const ITERATIONS = 220;

/** Deterministic noise in [0, 1) for index i. */
export function seeded(i: number) {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/** Each node's position, in node order. A fixed node (the centre) stays at the origin. */
export function layout(
  nodes: readonly { id: string; fixed?: boolean }[],
  edges: readonly { from: string; to: string }[],
  spread = SPREAD,
): Point3[] {
  const n = nodes.length;
  const pos = nodes.map((node, i): Point3 => {
    if (node.fixed) return { x: 0, y: 0, z: 0 };
    const k = i + 0.5;
    const phi = Math.acos(1 - (2 * k) / n);
    const th = Math.PI * (1 + Math.sqrt(5)) * k;
    const r = spread * (0.75 + 0.5 * seeded(i));
    return { x: r * Math.cos(th) * Math.sin(phi), y: r * Math.cos(phi) * 0.8, z: r * Math.sin(th) * Math.sin(phi) };
  });
  const fixed = nodes.map((node) => Boolean(node.fixed));
  const index = new Map(nodes.map((node, i) => [node.id, i]));
  const links = edges.flatMap(({ from, to }) => {
    const a = index.get(from);
    const b = index.get(to);
    return a === undefined || b === undefined ? [] : [[a, b] as const];
  });

  for (let it = 0; it < ITERATIONS; it++) {
    // Every pair repels.
    for (let a = 0; a < n; a++) {
      for (let b = a + 1; b < n; b++) {
        const A = pos[a] as Point3;
        const B = pos[b] as Point3;
        let dx = A.x - B.x;
        let dy = A.y - B.y;
        let dz = A.z - B.z;
        const d2 = dx * dx + dy * dy + dz * dz + 25;
        const f = Math.min(0.5, (spread * spread * 0.05) / d2 / Math.sqrt(d2));
        dx *= f;
        dy *= f;
        dz *= f;
        if (!fixed[a]) {
          A.x += dx;
          A.y += dy;
          A.z += dz;
        }
        if (!fixed[b]) {
          B.x -= dx;
          B.y -= dy;
          B.z -= dz;
        }
      }
    }
    // Linked nodes pull towards a rest length.
    for (const [a, b] of links) {
      const A = pos[a] as Point3;
      const B = pos[b] as Point3;
      const dx = B.x - A.x;
      const dy = B.y - A.y;
      const dz = B.z - A.z;
      const d = Math.hypot(dx, dy, dz) || 1;
      const f = ((d - spread * 0.55) / d) * 0.04;
      if (!fixed[a]) {
        A.x += dx * f;
        A.y += dy * f;
        A.z += dz * f;
      }
      if (!fixed[b]) {
        B.x -= dx * f;
        B.y -= dy * f;
        B.z -= dz * f;
      }
    }
  }
  return pos;
}
