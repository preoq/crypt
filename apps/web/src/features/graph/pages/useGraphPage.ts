import type { CryptGraph, GraphEdge } from '@crypt/contract';
import { useMemo, useReducer, useSyncExternalStore } from 'react';
import { useSignedInUser } from '../../../shared/me.api';
import { useCryptGraph } from '../graph.api';
import type { NodeKind } from '../organisms/camera';
import { layout, type Point3 } from '../organisms/layout';

/** A private node's line. It is UI copy, never note text: private text never reaches the graph. */
export const PRIVATE_LINE = 'Private · never read by AI';

export interface GraphModelNode {
  id: string;
  kind: NodeKind;
  label: string;
  /** The peek card's and the list's first line; none for themes and the centre. */
  line: string | null;
  /** The node's own note page; none for themes and the centre. */
  href: string | null;
  position: Point3;
}

export interface GraphModel {
  nodes: GraphModelNode[];
  edges: GraphEdge[];
}

/** The crypt at the centre (at the origin), then its nodes, each placed by the layout. */
export function graphModel(graph: CryptGraph, cryptId: string): GraphModel {
  const center = { id: cryptId, kind: 'center' as const, label: graph.center, line: null, href: null };
  const nodes = graph.nodes.map((node) => ({
    id: node.id,
    kind: node.kind,
    label: node.label,
    line: node.kind === 'private' ? PRIVATE_LINE : node.kind === 'theme' ? null : node.firstLine,
    href: node.kind === 'theme' ? null : `/crypts/${node.cryptId}/notes/${node.noteId}`,
  }));
  const all = [center, ...nodes];
  const positions = layout(
    all.map((node) => ({ id: node.id, fixed: node.kind === 'center' })),
    graph.edges,
  );
  return {
    nodes: all.map((node, i) => ({ ...node, position: positions[i] ?? { x: 0, y: 0, z: 0 } })),
    edges: graph.edges,
  };
}

const FEW_NOTES = ['No notes so far.', 'One note so far.', 'Two notes so far.'];

/** The sparse message for a crypt with two notes or fewer, else null. */
export function sparseMessage(graph: CryptGraph) {
  return FEW_NOTES[graph.nodes.filter((node) => node.kind === 'note').length] ?? null;
}

/** A node shown in the peek card, and where the card sits (CSS px in the graph area). */
export interface Peek {
  id: string;
  left: number;
  top: number;
}

export interface GraphViewState {
  view: 'graph' | 'list';
  hover: Peek | null;
  pinned: Peek | null;
  /** Counts Recenter presses; the canvas eases home when it changes. */
  recentered: number;
}

export type GraphViewEvent =
  | { type: 'list' }
  | { type: 'graph' }
  | { type: 'hover'; peek: Peek | null }
  /** A click on a node (or on empty space, null): pins it, or unpins when it is already pinned. */
  | { type: 'click'; peek: Peek | null }
  | { type: 'recenter' };

export const initialView: GraphViewState = { view: 'graph', hover: null, pinned: null, recentered: 0 };

export function graphViewReducer(state: GraphViewState, event: GraphViewEvent): GraphViewState {
  switch (event.type) {
    case 'list':
      return { ...state, view: 'list', hover: null, pinned: null };
    case 'graph':
      return { ...state, view: 'graph' };
    case 'hover':
      return { ...state, hover: event.peek };
    case 'click':
      return { ...state, pinned: event.peek && event.peek.id !== state.pinned?.id ? event.peek : null };
    case 'recenter':
      return { ...state, pinned: null, recentered: state.recentered + 1 };
  }
}

/** The peek card: the pinned node, else the hovered one. */
export function shownPeek(state: GraphViewState) {
  if (state.pinned) return { peek: state.pinned, pinned: true };
  if (state.hover) return { peek: state.hover, pinned: false };
  return null;
}

let webglChecked: boolean | undefined;

/** Whether this browser can draw the graph: three.js needs WebGL2. Checked once, and the probe context released. */
function hasWebGL() {
  if (webglChecked === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    webglChecked = Boolean(gl);
  }
  return webglChecked;
}

const noSubscription = () => () => {};

/** The crypt graph page (S9): the graph, the view (graph or list), hover, pin and Recenter. */
export function useGraphPage(cryptId: string) {
  const { failed } = useSignedInUser();
  const { data: graph } = useCryptGraph(cryptId);
  const model = useMemo(() => (graph ? graphModel(graph, cryptId) : graph), [graph, cryptId]);
  const [state, dispatch] = useReducer(graphViewReducer, initialView);
  // Unknown on the server (null); without WebGL the page shows the list, the graph's text alternative.
  const webgl = useSyncExternalStore(noSubscription, hasWebGL, () => null);
  return { failed, graph, model, state, dispatch, webgl, sparse: graph ? sparseMessage(graph) : null };
}
