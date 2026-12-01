export interface GraphNode {
  id: string;
  label: string;
}

/** List-view fallback used when the 3D graph cannot render. */
export function toListView(nodes: GraphNode[]): string[] {
  return [...nodes].sort((a, b) => a.label.localeCompare(b.label)).map((n) => n.label);
}
