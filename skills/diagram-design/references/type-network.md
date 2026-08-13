# Network / mesh

**Original type.** Best for: partner/integration ecosystems, decentralized systems, peer-to-peer topologies. Distinct from **Architecture** (directed, layered, rectangular nodes, arrows imply flow) — a network diagram is **undirected**, nodes are circles not boxes, and placement is organic rather than columnar. Use this when the relationship being shown is "connected to," not "sends data to" or "depends on."

## Layout conventions

- Nodes are **circles**, not rectangles — this is the primary visual signal that distinguishes "network" grammar from "architecture" grammar at a glance. Regular nodes: `r=24`, white fill, `ink` stroke. One focal hub node (rarely two): `r=32`, `accent-tint` fill, `accent` stroke — larger radius alone communicates centrality without needing an extra label.
- Organic, roughly circular placement around the focal hub — not a grid, not columns. Coordinates still land on the 4px grid; "organic" describes the arrangement, not a license to ignore the grid.
- **Edges are undirected — plain hairline strokes, no arrowheads.** This is a deliberate, documented exception to the SKILL.md §6 mandatory-orthogonal-connector rule: that rule exists to show flow/direction clearly, and this type has no direction to show. Straight center-to-center lines are correct here (drawn *before* the node circles, same z-order principle as everywhere else — the opaque circle fill covers the line stub that would otherwise show inside the node).
- Hub-and-spoke plus a handful of direct peer-to-peer edges is what makes it read as a *mesh* rather than a plain star topology — don't connect the hub to everything and stop there; include 2–4 edges between non-hub nodes too.
- Node label sits centered inside the circle for the hub (short — one or two words), and directly below the circle for regular nodes (node-name family, 11px, 600).
- 6–9 nodes total. Above 9, the mesh reads as a hairball — group into clusters and draw one diagram per cluster, or promote the busiest sub-cluster to its own hub.
- Max 12 edges (same connector budget as every other type). If every node connects to every other node, that's not information — pick the edges that are actually worth showing.

## Anti-patterns

- Rectangular nodes — that's Architecture's grammar, not this type's. If you find yourself wanting boxes with ports and layers, you want Architecture instead.
- Arrowheads on the edges — implies direction this diagram doesn't have. If direction genuinely matters, use Architecture or a Flowchart.
- A perfect grid layout — defeats the organic/decentralized read that's the whole point of choosing this type over Architecture.
- More than one or two focal (accent) hubs — same focal rule as everywhere else; a mesh with three accent nodes has no hub at all.
- Every node connected to every other node — a genuine complete graph is rarely the useful information; curate the edges that matter.

## Examples

- `assets/example-network.html` — minimal light
- `assets/example-network-dark.html` — minimal dark
- `assets/example-network-full.html` — full editorial
