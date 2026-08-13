# Consultant matrix

**Best for:** scenario planning, positioning frames, strategy decks — four named futures or archetypes across two independent drivers. Classic BCG/McKinsey-style 2×2.

Related to [Quadrant](type-quadrant.md) but a distinct grammar, not a skin swap: the standard quadrant plots *positioned items* inside a shared field; the consultant matrix names *four discrete scenarios*, one per cell. Don't reach for this type when the position inside a cell carries meaning — that's the standard quadrant.

**Use when** the reader should come away with four named bets, not a point cloud. **Don't use** for prioritization, density maps, or anything where in-cell position matters.

## What makes it distinct from a standard quadrant

| Move | Standard quadrant | Consultant matrix |
|---|---|---|
| Axis arrows | single-ended | **double-ended** — `marker-start` + `marker-end` on both axes |
| Cell content | small dots with labels | **named scenario + 1–3 line description** |
| Quadrant corner | short tag (e.g. DO FIRST) | **numbered tag + axis combination** (`01 · DIMENSION-A / DIMENSION-B`) |
| Focal accent | accent on one *item* | accent on one *quadrant* — tinted bg + accent stroke + accent corner tag |
| Axes | 1px muted stroke | **1.2px ink stroke** — the axes carry more of the figure |

Both types use Jobs-minimal axis labels: one word at each arrow tip, no glyphs (no `↑`/`→`), no parentheticals, no "HIGH/LOW" modifiers.

## Style tokens

- **Paper / bg**: `paper` from style-guide.md. Dot pattern optional (off by default).
- **Axis lines**: `ink`, `stroke-width: 1.2`, double-ended markers.
- **Focal quadrant tint**: full-rect wash behind the focal cell, `accent @ 0.04–0.06`.
- **Focal cell**: `accent-tint` fill, `accent` stroke at 1.2px. Corner tag in `accent`, weight 600.
- **Non-focal cells**: `store` treatment (`ink @ 0.04` fill, `muted @ 0.28` stroke).
- **Cell title**: node-name family, 16px, weight 600, `ink`.
- **Cell description**: node-name family, 11px, `muted`, 1–3 lines, left-aligned inside the cell.
- **Corner tag**: mono family, 8px, uppercase, tracked `0.18em`, `muted` (or `accent` on the focal cell). Format: `NN · DIMENSION-A / DIMENSION-B` — the two axis-dimension words must match the axis labels exactly, or the reader parses it as a bug.
- **Axis labels**: mono family, 9px regular weight, tracked `0.18em`, uppercase, `ink`. One word per tip, positioned beyond the tip (not on the line):
  - Top tip: `text-anchor="middle"`, ~12px above the tip
  - Bottom tip: `text-anchor="middle"`, ~20px below the tip
  - Left tip: `text-anchor="end"`, ~12px left of the tip, `dominant-baseline="middle"`
  - Right tip: `text-anchor="start"`, ~12px right of the tip, `dominant-baseline="middle"`

## Layout conventions

- Four cells, equal size (240×160 to 300×180 is the sweet spot), 40–60px gap from the axis cross.
- Axis cross passes *between* the cells, never through them.
- Arrow tips sit ~20–40px outside the outermost cell edge; single-word labels sit ~12px beyond each tip.
- Exactly one focal cell. Zero focal cells reads as an unfinished template; two erases the signal.
- Legend strip at the bottom (same convention as every other type) — swatches for "headline bet" (accent) and "candidate future" (neutral).

## Anti-patterns

- Plain white background with no editorial framing — the house paper + typography is load-bearing; stripping it to "look more corporate" turns the diagram generic (the whole point of this skill is *not* looking like a stock consulting template).
- Sans-serif H1 — keep the serif title family; the title/diagram contrast is the house signature.
- Unnamed cells ("Scenario 1/2/3/4") in a shipped diagram — fine as a blank scaffold, not as a finished artifact.
- Accent on more than one cell — same focal rule as everywhere else in the skill.
- 3×3 or 2×3 grids — that's a different diagram, not this type.
- Positioning dots *inside* the cells — if position matters, use the standard quadrant instead.
- Bolded axis labels, arrow glyphs in text (`↑ DRIVER`), or "HIGH/LOW" parentheticals — all forbidden.
- Corner tags that disagree with the axis labels — parsed as a bug in three seconds.

## Examples

- `assets/example-consultant-matrix.html` — minimal light
- `assets/example-consultant-matrix-dark.html` — minimal dark
- `assets/example-consultant-matrix-full.html` — full editorial (header + summary cards)
