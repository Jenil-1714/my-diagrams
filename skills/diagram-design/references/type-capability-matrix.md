# Capability / comparison matrix

**Original type.** Best for: pricing/tier comparisons, build-vs-buy feature grids, vendor shortlists. This is the one type in the skill that's a table's closest cousin — reach for it only when a plain markdown table genuinely loses something: many columns, a status glyph that scans faster than the word "Yes", or a focal column (your product, your recommendation) that needs visual emphasis a table can't give it.

**Don't use this type** if a 3-column table communicates the same thing just as fast — that's still the house rule (§2 in SKILL.md). The bar for choosing this over a table: 3+ option columns *and* a focal column worth highlighting.

## Layout conventions

- One label column (capabilities/features, left-aligned) + 2–4 option columns (plans, vendors, approaches).
- Exactly one **focal column** — the recommended option. Full-column-height `accent-tint` wash behind it, a 2px `accent` rule across its top edge, and a small `MOST POPULAR` / `RECOMMENDED` mono tag above its header. This is the entire reason this type earns its keep over a markdown table: the reader's eye lands on the right column in under a second.
- Status glyphs, not words, in every cell:
  - **Included** — small filled circle (`r=8`) with a checkmark stroke. `ink` stroke on non-focal columns; `accent` stroke (still the one house accent, just applied within the already-tinted focal column) inside the focal column.
  - **Partial** — outlined circle (`muted` stroke, no fill) with a small centered dot. Reads as "sort of" without a wishy-washy caption.
  - **Not included** — a short horizontal dash in `soft`, no circle at all. Deliberately quiet — this isn't a red X wall, it's an absence.
- Row separators: hairline `rule` between rows, no zebra striping (alternating row shading reads as noise once a `accent`-tinted column already exists on top of it).
- Header row: option titles in node-name family, 13px, 600. Row labels in the same family, 12px, regular weight.
- Legend at the bottom explains the three glyph states — same horizontal-strip convention as every other type.

## Anti-patterns

- More than 4 option columns — past 4, split into "shortlist" + "detail" (a capability matrix for the finalists, prose for the rest).
- More than 8–9 capability rows — over budget; group into categories with sub-headers instead, or cut to the capabilities that actually differ between options (a row where every column matches doesn't need to exist).
- Zero or two focal columns — zero reads as an unfinished template, two erases the "look here first" signal.
- Red/green traffic-light coloring on the glyphs — breaks the one-accent rule; the glyph *shape* (check / dot / dash) carries the meaning, not a second or third color.
- Using this type for a genuine before/after comparison (two states of the same thing over time) — that's better served by a plain table or prose; this type is for comparing *distinct options* against a shared capability list.

## Examples

- `assets/example-capability-matrix.html` — minimal light
- `assets/example-capability-matrix-dark.html` — minimal dark
- `assets/example-capability-matrix-full.html` — full editorial
