# Crypt v1 · 3D graph visual spec

**Live prototype:** [https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon) · Specs: [design-spec.md](design-spec.md) · [design-system.md](design-system.md) · [components.md](components.md) · [interactions.md](interactions.md) · [graph-spec.md](graph-spec.md) · [accessibility.md](accessibility.md) · [copy.md](copy.md) · [frontend-plan.md](frontend-plan.md)

Live: [crypt graph](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s9-default) · [peek](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s9-peek) · [pinned](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s9-pinned) · [sparse](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s9-sparse) · [list](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s9-list) · [all crypts](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s14-default) · [one link](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s14-link) · [several links](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s14-links) · [list](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s14-list). Drag, scroll, hover and click all work in the prototype.

Implementation-agnostic; numbers map directly to three.js / react-three-fiber (`<Canvas>` + instanced spheres + `<Html>` or SDF text for labels). The prototype (`prototype/graph.js`) is a 2D-canvas stand-in that implements the same layout, colours, label rules and interactions; port its `drawLabels` logic as-is.

## Scene

| Item | Value |
|---|---|
| Background | transparent over `paper` (no fog, no grid, no lights to speak of: use unlit/basic materials so dots stay flat ink) |
| Camera | perspective, FOV 35°, distance so the layout's bounding sphere fills 80% of the shorter viewport side (prototype: `fit = min(W,H) × 0.4 / R`) |
| Home view | yaw −20°, pitch +12.6°, zoom 1 |
| Controls | drag = orbit (yaw free, pitch clamped ±69°); wheel = zoom 0.5–2.4 (×1.08 per notch); no pan |
| Auto-rotate | 0.07°/frame yaw until the first pointer/key interaction, and never while hovering/pinned or under reduced motion |
| Recenter | ease camera to home view over 400ms (ease-out cubic); clears the pin |
| Layout | deterministic force layout in 3D (seeded Fibonacci sphere → 220 iterations of repulsion + springs), centre node fixed at origin. Same data must give the same picture. |

## Crypt graph (S9)

| Node | Radius (px at zoom 1) | Fill | Label |
|---|---|---|---|
| Book (centre) | 10 | ink | serif 20, ink, always shown |
| Note | 5 | ink | mono 11, ink |
| Theme | 4 | `ink-faint` #86827D | mono 11, `ink-quiet` (never ink-faint: fails contrast) |
| Other-crypt note | 6 | accent | mono 11, accent |
| Private note (user-linked) | 5 | paper fill, 1.5px ink ring | mono 11, ink |

Edges: 1px; ink at 22% opacity; edges touching an other-crypt node accent at 40%; edges touching a private node dashed 3/3. Hover/pinned node gets a 1.5px ink ring 4px outside its dot. Depth: radius and position scale with perspective; draw far → near.

## All-crypts graph (S14)

| Item | Value |
|---|---|
| Crypt node | radius `5 + 2.6 × √notes` px (5 notes ≈ 11px, 14 notes ≈ 15px), ink fill |
| Halo | radial gradient from radius to 3.2× radius, `accent-glow` → transparent |
| Notes | one 1.6px ink dot at 55% opacity per note, orbiting its crypt at 26–44 units (seeded) |
| Link line | dashed 5/4, 1.5px, accent 40%; hover or selected → 95%, 2.5px |
| Label | serif 17 × perspective (max 1.25×), ink, below the node |
| Line hit area | 6px either side of the segment |
| Click crypt | open its crypt page |
| Click line | open the 400px right link sidebar (graph area shrinks to `right: 400px`) |
| Click empty | close the sidebar |

## Labels {#labels}

This is the fix for the mockup's overlapping labels ("The Trask brothers" / "Journal of a Novel").

1. **Priority order:** pinned/hovered → centre book → by kind (notes, other-crypt, private before themes) → nearer the camera first.
2. **Obstacles:** every dot (radius + 2px) is an obstacle before any label is placed.
3. **Four candidate spots** per label, tried in order: below (default, as in the mockups), above, right, left; gap 5px from the dot.
4. **Collision:** a spot is taken only if its box (text width + 4, line height + 2) hits no placed label or dot. If none fits, the label is **hidden** (the dot stays; hover shows it).
5. **Zoom rules:** theme labels hide below zoom 0.9; any node whose perspective scale is < 0.82 (far back) waits for hover.
6. **Halo:** every label is drawn with a 4px `paper` stroke behind the fill so lines never cut through letters.
7. Re-run placement every frame (it is O(n²) on ≤ 200 nodes; fine). Above 200 nodes, use a grid-bucket spatial index.

## Overlays

| Overlay | Placement | Spec |
|---|---|---|
| Legend | bottom-left, 24 from edges | caps 11px quiet, 8px dots, gap 24. Shares one flex footer row with the hint so they never overlap. |
| Hint | bottom-right, 32 from right | caps 11px quiet, right-aligned, wraps when the link sidebar is open |
| Peek card (hover) | 22px right and below the dot, clamped inside the canvas | 260 wide, surface, 1.5px ink, no shadow; caps kind label (lock + PRIVATE for private), title-s, first line 12px. `role=tooltip`. Appears after 80ms hover. |
| Pinned card (click) | same | adds hard shadow and "open →" link; `role=dialog`; stays until click elsewhere / Esc / Recenter |
| Link sidebar | right, 400 wide, full height under the top bar | SHARED IDEA · title-m idea · crypt names caps · per pair: dashed box "A ↔ B" (links), reason, DISMISS LINK (ghost). Dismiss → toast "Link dismissed", line fades out over 200ms. |
| Sparse state | centred in the lower third | title-s "Two notes so far." + small quiet line |
| Top bar actions | SHOW AS LIST (outline sm, list icon) + RECENTER (outline sm) | |

## List fallback (accessibility and keyboard)

`Show as list` swaps the canvas for a 640 column. Crypt graph: groups NOTES / THEMES / IN OTHER CRYPTS / PRIVATE NOTES, each row "dot · linked title — first line". All-crypts graph: one row per link "Crypt ↔ Crypt · IDEA" with each note pair and reason underneath. The choice persists per user. The canvas has `role="img"` with an `aria-label` stating counts and pointing to the list.
