'use client';

import type { GraphEdge } from '@crypt/contract';
import { Canvas } from '@react-three/fiber';
import type { GraphModelNode, Peek } from '../pages/useGraphPage';
import { DISTANCE } from './camera';
import { GraphScene } from './GraphScene';
import { useGraphCanvas } from './useGraphCanvas';

interface GraphCanvasProps {
  nodes: GraphModelNode[];
  edges: GraphEdge[];
  hoverId: string | null;
  pinnedId: string | null;
  /** Counts Recenter presses. */
  recentered: number;
  /** The text alternative for the picture. */
  label: string;
  onHover: (peek: Peek | null) => void;
  onClick: (peek: Peek | null) => void;
}

/**
 * Organism: the 3D graph. WebGL (react-three-fiber) draws the nodes and edges; a 2D canvas on top draws the labels.
 * Loaded on the client only, so three.js stays out of every other page's bundle.
 */
export function GraphCanvas({ nodes, edges, label, ...input }: GraphCanvasProps) {
  const { containerRef, labelsRef, frame, handlers } = useGraphCanvas(input);
  return (
    <div ref={containerRef} role="img" aria-label={label} className="absolute inset-0 cursor-grab touch-none" {...handlers}>
      <Canvas
        flat
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0, DISTANCE], near: 1, far: DISTANCE * 4 }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <GraphScene nodes={nodes} edges={edges} frame={frame} labelsRef={labelsRef} />
      </Canvas>
      <canvas ref={labelsRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
    </div>
  );
}
