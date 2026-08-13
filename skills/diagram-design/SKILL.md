---
name: diagram-design
description: Create editorial-quality technical and product diagrams — architecture, high-level/IT current-state, flowchart, sequence, state machine, ER/data model, timeline, roadmap, swimlane, quadrant, consultant matrix, radar, risk matrix, capability matrix, loop/flywheel, nested, tree, org chart, network/mesh, layer stack, venn, pyramid, bar/line/scatter charts, gantt, process, medallion, data flow, DP integration, DP security matrix — as standalone HTML files with inline SVG. Ships with a neutral editorial skin, a deterministic brand-scan script that pulls colors and fonts from a live website plus a re-skin script that applies them across the whole gallery instantly, a lint script that checks every file against the current palette, a scaffolder for adding new types, and a first-run gate that prompts users to customize the style guide before generating.
license: MIT
metadata:
  version: "2.0"
  types: "32"
---

# Diagram Design

Create visual diagrams as self-contained HTML files with inline SVG and CSS, following an opinionated editorial design system.

Thirty-two diagram types. One shared design system, complexity budget, and taste gate. Type-specific conventions live in `references/` and are loaded only when you pick a type.

---

## 0. First-time setup — style guide gate

**Before generating your first diagram in a new project, verify the style guide has been customized.**

Open [`references/style-guide.md`](references/style-guide.md) and check the default tokens. If they're still the shipped defaults (paper `#f5f5f5`, ink `#2d3142`, accent `#eb6c36`), **pause and ask the user**:

> *"This is your first diagram in this project. The style guide is still at the default (white-smoke + atomic-tangerine). Want me to pull your brand from your website first? I can run a deterministic scan (colors + fonts, in seconds) or match by hand. Options: (a) scan a live URL, (b) extract from an installed skill, (c) extract from a local design-token folder, (d) paste tokens manually, (e) proceed with the default for now."*

Then branch:

- **(a) URL** → **prefer the scripts.** Run:
  ```bash
  node scripts/brand-scan.js https://example.com --write
  node scripts/apply-brand.js
  ```
  The first command fetches the page (and any linked stylesheets), extracts a real palette + font stack, runs actual WCAG contrast math, auto-corrects any token that fails AA, and patches `references/style-guide.md`. The second **instantly re-skins every one of the 100+ example files** to match — a full gallery re-theme in one command instead of hand-editing SVG fills. Show the printed diffs, confirm with the user. If Node isn't available or the fetch fails, fall back to the manual flow in [`references/onboarding.md` § URL](references/onboarding.md#-url).
- **(b) Skill** → follow [`references/onboarding.md` § Skill`](references/onboarding.md#-skill) — ask which skill, read its SKILL.md / CSS / token files, map to semantic roles, propose diff, then run `scripts/apply-brand.js` after writing the tokens.
- **(c) Folder** → follow [`references/onboarding.md` § Folder`](references/onboarding.md#-folder) — same pattern, source is a local design-token directory.
- **(d)** → accept the user's tokens, write them into `style-guide.md`, then run `scripts/apply-brand.js`.
- **(e)** → proceed; optionally remind the user they can run onboarding later.

**Once the style guide has been customized** (or the user explicitly opted for default), skip this gate on subsequent runs. A simple way to detect customization: if the `accent` value in `style-guide.md` differs from `#eb6c36`, assume custom.

Don't silently ship default-skinned diagrams into a branded project — that's the failure mode this gate exists to prevent.

---

## 1. Philosophy

**The highest-quality move is usually deletion.**

Confident restraint. Earn every element. One color accent, two-to-three font families, a small spacing vocabulary. If removing it wouldn't hurt the page, remove it.

Applied to diagrams:

- Every node represents a distinct idea. Two nodes that always travel together are one node.
- Every connection carries information. If the relationship is obvious from layout, remove the line.
- Accent is **editorial, not a flag.** 1–2 focal nodes per diagram. Using it on 5 nodes erases the signal.
- The diagram isn't done when everything is added. It's done when nothing can be removed.

**Target density: 4/10.** Enough to be technically complete. Not so dense it needs a guide. Above 9 nodes, it's probably two diagrams.

This applies even more at 32 types than it did at 14 — more available types is not license to reach for a fancier one when a table or a sentence would do. §2 still governs.

---

## 2. When to Use

Use for any of the 32 diagram types (§3) when a reader will learn more from a visual than from prose, a table, or a bulleted list.

**Don't use for:**

- Quick unicode diagrams → plain text.
- Lists of things → table or bullets.
- Simple before/after → table.
- One-shape "diagrams" → just write the sentence.

Before drawing, ask: *Would the reader learn more from this than from a well-written paragraph?* If no, don't draw.

---

## 3. Diagram Types

### Selection guide

**Systems & flow**

| If you're showing… | Use | Reference |
|---|---|---|
| Components + connections in a system | **Architecture** | [type-architecture.md](references/type-architecture.md) |
| End-to-end data stack on a container cluster | **High-Level** | [type-high-level.md](references/type-high-level.md) |
| Legacy IT landscape grouped by phase/department — the *before* state in modernization proposals | **IT current-state** | [type-it-state.md](references/type-it-state.md) |
| Role-scoped data flow: who does what at each pipeline step | **Data flow** | [type-data-flow.md](references/type-data-flow.md) |
| Integration topology of a data platform — sources → core → consumers | **DP integration** | [type-dp-integration.md](references/type-dp-integration.md) |
| Multi-tier data storage with quality levels and access policies | **Medallion** | [type-medallion.md](references/type-medallion.md) |
| Undirected peer/partner topology — "connected to," not "sends data to" | **Network / mesh** ★new | [type-network.md](references/type-network.md) |
| Multi-actor sequential process with data handoffs | **Process** | [type-process.md](references/type-process.md) |

**Logic & sequence**

| If you're showing… | Use | Reference |
|---|---|---|
| Decision logic with branches | **Flowchart** | [type-flowchart.md](references/type-flowchart.md) |
| Time-ordered messages between actors | **Sequence** | [type-sequence.md](references/type-sequence.md) |
| States + transitions + guards | **State machine** | [type-state.md](references/type-state.md) |
| Reinforcing cycle / flywheel with a shared hub | **Loop** | [type-loop.md](references/type-loop.md) |
| Tasks and phases on a timeline | **Gantt** | [type-gantt.md](references/type-gantt.md) |

**Data & relationships**

| If you're showing… | Use | Reference |
|---|---|---|
| Entities + fields + relationships | **ER / data model** | [type-er.md](references/type-er.md) |
| Human/agent/team ownership, reporting, routing | **Org chart** | [type-org-chart.md](references/type-org-chart.md) |
| Parent → children relationships | **Tree** | [type-tree.md](references/type-tree.md) |
| Hierarchy through containment / scope | **Nested** | [type-nested.md](references/type-nested.md) |

**Time**

| If you're showing… | Use | Reference |
|---|---|---|
| Events positioned in time | **Timeline** | [type-timeline.md](references/type-timeline.md) |
| Sequencing + confidence across coarse horizons, not exact dates | **Roadmap** ★new | [type-roadmap.md](references/type-roadmap.md) |

**Cross-functional**

| If you're showing… | Use | Reference |
|---|---|---|
| Cross-functional process with handoffs | **Swimlane** | [type-swimlane.md](references/type-swimlane.md) |

**Positioning & strategy**

| If you're showing… | Use | Reference |
|---|---|---|
| Two-axis positioning / prioritization of *items* | **Quadrant** | [type-quadrant.md](references/type-quadrant.md) |
| Four named scenarios across two drivers (BCG/McKinsey-style) | **Consultant matrix** | [type-consultant-matrix.md](references/type-consultant-matrix.md) |
| Multiple entities scored across 3–5 quantitative criteria | **Radar / Spider** | [type-radar.md](references/type-radar.md) |
| Every cell graded, not just the axes — named risks in a likelihood×impact field | **Risk matrix** ★new | [type-risk-matrix.md](references/type-risk-matrix.md) |
| Rows of capabilities × columns of options, with a focal recommendation | **Capability matrix** ★new | [type-capability-matrix.md](references/type-capability-matrix.md) |

**Hierarchy**

| If you're showing… | Use | Reference |
|---|---|---|
| Stacked abstraction levels | **Layer stack** | [type-layers.md](references/type-layers.md) |
| Ranked hierarchy or conversion drop-off | **Pyramid / funnel** | [type-pyramid.md](references/type-pyramid.md) |
| Overlap between sets | **Venn** | [type-venn.md](references/type-venn.md) |

**Charts**

| If you're showing… | Use | Reference |
|---|---|---|
| Quantitative comparison across categories | **Bar chart** | [type-bar.md](references/type-bar.md) |
| Continuous trends over time | **Line chart** | [type-line.md](references/type-line.md) |
| Distribution and correlation between two variables | **Scatter plot** | [type-scatter.md](references/type-scatter.md) |

**Security / access**

| If you're showing… | Use | Reference |
|---|---|---|
| Per-role / per-component access permissions matrix | **DP security matrix** | [type-dp-security-matrix.md](references/type-dp-security-matrix.md) |

★new = an original type not found in earlier diagram-generation skills.

### Rules of thumb

- If a 3-column table communicates the same thing, pick the table.
- If you're combining two types, pick the dominant axis — don't hybridize grammars.
- Quadrant vs. consultant matrix vs. risk matrix: position-only → Quadrant; four named scenarios → Consultant matrix; every cell graded by severity → Risk matrix.
- Architecture vs. network: directed/layered/rectangular → Architecture; undirected/organic/circular → Network.
- Timeline vs. roadmap: exact dates → Timeline; coarse horizons + confidence → Roadmap.
- If you're past the complexity budget (§7), split into an overview + detail.

**Always load the relevant `references/type-*.md` before drawing** — it contains layout conventions, anti-patterns, and example files for that type.

---

## 4. Universal Anti-patterns

These mark "AI slop" diagrams of any type:

| Anti-pattern | Why it fails |
|---|---|
| Dark mode + cyan/purple glow | Looks "technical" without design decisions |
| A single mono font as blanket "dev" styling | Mono is for *technical* content — ports, commands, URLs. Names go in the sans family. |
| Identical boxes for every node | Erases hierarchy |
| Legend floating inside the diagram area | Collides with nodes |
| Arrow labels with no masking rect | Bleeds through the line |
| Vertical `writing-mode` text on arrows | Unreadable |
| 3 equal-width summary cards as default | Generic grid — vary widths |
| Shadow on any element | Shadows are out. Borders are in. |
| `rounded-2xl` on boxes | Max radius 6–10px or none |
| Accent on every "important" node | Accent is 1–2 editorial highlights, not a signaling system |
| Red/yellow/green rainbow severity coding | Breaks the one-accent rule — grade with opacity of the single accent instead (see Risk matrix) |
| Diagonal / slanted connectors between off-axis nodes | Rounded right-angle (orthogonal) elbows are mandatory — see §6 Mandatory connector rules (Network is the one documented exception) |
| Arrow label sitting on or touching its connector | Label must have a 6–10px gap above the line so the connector stays visible |
| Two connectors overlapping or running on the same path | Each connection must be independently traceable — bridge crossings, offset parallels |
| Two connectors sharing a single attach point on a box | Fan attach points along the edge (≥12px apart) so every arrow is clearly distinct — see §6 rule 4 |
| Connector routed behind a non-endpoint box without need | Reroute around intervening boxes; the dashed-transit exception (§6 rule 5) only applies when an unavoidable intervening box sits on the direct path |

Type-specific anti-patterns live in each `references/type-*.md`.

---

## 5. Design System

**The design system is skinnable.** All colors, typography, and tokens live in a single source of truth — [`references/style-guide.md`](references/style-guide.md). This file describes semantic roles (`paper`, `ink`, `muted`, `accent`, `link`, …). The default skin is a cool editorial palette (white-smoke paper, jet-black ink, atomic-tangerine accent, blue-slate muted, silver hairlines); to apply your own brand, run `node scripts/brand-scan.js <url> --write && node scripts/apply-brand.js` or follow [`references/onboarding.md`](references/onboarding.md) for the skill/folder/manual flows.

> When specs below or in type references mention "ink", "accent", "muted", etc., look up the current hex value in `style-guide.md`.

### Semantic roles (at a glance)

| Role | Purpose |
|---|---|
| `paper`, `paper-2` | Page bg and container bg |
| `ink` | Primary text / stroke |
| `muted`, `soft` | Secondary text, default arrows, sublabels |
| `rule`, `rule-solid` | Hairline borders |
| `accent`, `accent-tint` | 1–2 focal elements per diagram |
| `link` | HTTP/API calls, external arrows |
| `series-1`…`series-5` | Radar's non-focal series only — never backfill to other types |

**Focal rule:** `accent` goes on 1–2 elements max. Everything else is `ink` / `muted` / `soft`. If you're tempted to accent 4 things, you haven't decided what's focal yet.

### Node type → treatment

| Type | Fill | Stroke |
|---|---|---|
| **Focal** (1–2 max) | `accent-tint` | `accent` |
| **Backend / API / Step** | white | `ink` |
| **Store / State** | `ink @ 0.05` | `muted` |
| **External / Cloud** | `ink @ 0.03` | `ink @ 0.30` |
| **Input / User** | `muted @ 0.10` | `soft` |
| **Optional / Async** | `ink @ 0.02` | `ink @ 0.20` dashed `4,3` |
| **Security / Boundary** | `accent @ 0.05` | `accent @ 0.50` dashed `4,4` |

### Typography (summary — full spec in style-guide.md)

- **Title** — serif family, 1.75rem, 400 — H1 only
- **Node name** — sans family, 12px, 600 — human-readable labels
- **Sublabel** — mono family, 9px — ports, URLs, field types
- **Eyebrow / tag** — mono family, 7–8px, uppercase, tracked — type tags, axis labels
- **Arrow label** — mono family, 8px — annotation on arrows
- **Editorial aside** — serif *italic*, 14px — callouts only

**Mono is for technical content.** Names are the sans family. Page title is the serif family. Italic serif is reserved for annotation callouts.

```html
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

If you've run `brand-scan.js` and it detected your site's own fonts, swap the families in the `<style>` block's `--font-*` variables and drop this Google Fonts link for a fully offline file — every example still renders on the system fallback stack if a family isn't installed locally.

---

## 6. Core SVG Primitives

Universal building blocks. Type-specialized primitives (lifeline, activation bar, region) live in the relevant `references/type-*.md`. Optional primitives:

- Editorial callouts → [primitive-annotation.md](references/primitive-annotation.md)
- Hand-drawn variant → [primitive-sketchy.md](references/primitive-sketchy.md). SVG turbulence filter, good for essays, not technical docs.
- Terminal / CLI-window variant → [primitive-terminal.md](references/primitive-terminal.md). Fixed charcoal-black skin, not brand-tokenized — skip for onboarded/brand-matched output.
- Icon set (55 monochrome IT/cloud icons) → [primitive-icons.md](references/primitive-icons.md). Browse the gallery at [`assets/icons.html`](assets/icons.html).

### Background

**Default: clean paper, no dot pattern.** Single `<rect>` filled with `paper`. Don't wrap the diagram in a secondary container background — the diagram sits directly on the page.

```svg
<rect width="100%" height="100%" fill="#f5f5f5"/>
```

**Optional: dotted paper variant.** When a long-form editorial diagram benefits from textured ground (essays, hero diagrams on a dedicated page), opt in by adding the `dots` pattern and a second rect:

```svg
<defs>
  <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
    <circle cx="1" cy="1" r="0.9" fill="rgba(45,49,66,0.10)"/>
  </pattern>
</defs>
<rect width="100%" height="100%" fill="#f5f5f5"/>
<rect width="100%" height="100%" fill="url(#dots)" opacity="0.6"/>
```

Don't use the dot pattern when the diagram sits inside a product page, slide, or card — the texture compounds with surrounding chrome and reads as noise.

### Arrow markers (define all three, always)

```svg
<marker id="arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
  <polygon points="0 0, 8 3, 0 6" fill="#4f5d75"/>
</marker>
<marker id="arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
  <polygon points="0 0, 8 3, 0 6" fill="#eb6c36"/>
</marker>
<marker id="arrow-link" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
  <polygon points="0 0, 8 3, 0 6" fill="#2e5aa8"/>
</marker>
```

| Arrow | Stroke | When |
|---|---|---|
| Default | muted `#4f5d75` | Internal, generic |
| Accent | `#eb6c36` | Primary / highlighted / headline |
| Link-blue | `#2e5aa8` | HTTP/API calls, external systems |
| Dashed | `stroke-dasharray="5,4"` + any color | Optional, passive, return, async |

**Draw arrows before boxes** so z-order puts lines behind nodes.

### Mandatory connector rules

These five rules are **non-negotiable** for every type except the one documented exception below. Run the pre-output checklist (§9) to verify before producing any diagram.

1. **Rounded right-angle (orthogonal) connectors are mandatory.** Never use diagonal `<line>` or straight slanted paths between nodes that don't share an x or y axis. Every bend must be a quarter-arc with `r=8` (or `r=6` minimum for tight layouts). See `references/type-architecture.md` for the elbow-path formula. Reserve plain straight `<line>` only for connections whose endpoints share the same x or y coordinate. Diagonal connectors are an automatic fail. **Documented exception:** [Network / mesh](references/type-network.md) uses undirected, straight, non-orthogonal edges by design — see that type's reference for why.

2. **Label-to-connector margin: 6–10px gap, always.** A label must never sit *on* its arrow — the connector must remain visible. Place the label centered above (or beside, for vertical segments) the line with a **minimum 6px gap** between the bottom of the label's mask rect and the connector stroke. The opaque mask rect prevents the arrow from bleeding through, but the *visible* gap between mask edge and line preserves the reader's ability to trace the connection. If the label is large enough that 6px feels cramped, push it to 8–10px. Never let the mask rect touch or overlap the stroke.

3. **No overlapping connectors.** Two connectors must never share the same stroke path, run parallel on top of each other, or be drawn on top of each other for any segment. When two orthogonal arrows must cross at a single point, apply the **bridge / hop** primitive (see `references/type-architecture.md` § Crossing arrows). When two arrows naturally want to overlap, offset their routing by ≥12px so each line is independently traceable. If you find yourself stacking connectors, redesign the layout — it means two nodes are too close, or the diagram is over budget (split into overview + detail).

4. **Shared edge → fan the attach points.** When two or more connectors enter or exit the *same edge* of a box, each must have its own distinct attach point along that edge — **no two connectors may share a single point on a box**. Spread the attach points evenly along the edge with **≥12px** between adjacent points (8px minimum for very small boxes). Routing rules:
   - For N connectors on an edge of length L, attach point `k` (1..N) sits at offset `L * k / (N + 1)` from the edge's leading corner.
   - When the connectors fan out to destinations on different sides, route each one orthogonally from its own attach point — no merging strokes near the box.
   - When two parallel connectors run in the same direction, keep them ≥12px apart along their entire length, not just at the attach point. Each arrow must remain independently traceable end-to-end.

   No connector may hide another. If you can't tell two arrows apart at a glance, the layout has failed.

5. **A connector must not pass behind a box that isn't its source or destination — except when the box is geometrically unavoidable on a direct orthogonal path.** Reroute around intervening boxes by default. The only legitimate exception is when a cross-cutting node (e.g., a footer bar, a horizontal layer band) physically sits between the connector's source and destination on the only straight path between them. In that exception:
   - The stroke must be **dashed** (e.g., `stroke-dasharray="4,3"`) to signal "transit, not interaction."
   - The label sits at the **visible end** of the connector (typically near the source) so it doesn't fall behind the intervening box.
   - No marker (arrowhead) may land on the intervening box's edge — the marker resolves at the true destination only.

   When in doubt, reroute. The exception exists for the narrow case where rerouting is geometrically impossible, not as a shortcut to avoid layout work.

### Node box — full pattern

```svg
<!-- 1. Opaque paper mask — prevents arrows bleeding through transparent fills -->
<rect x="X" y="Y" width="W" height="H" rx="6" fill="#f5f5f5"/>
<!-- 2. Styled box -->
<rect x="X" y="Y" width="W" height="H" rx="6" fill="FILL" stroke="STROKE" stroke-width="1"/>
<!-- 3. Rectangular type tag (rx=2, NOT a pill) -->
<rect x="X+8" y="Y+6" width="28" height="12" rx="2" fill="transparent" stroke="STROKE@0.40" stroke-width="0.8"/>
<text x="X+22" y="Y+15" fill="STROKE@0.8" font-size="7" font-family="'Geist Mono', monospace"
      text-anchor="middle" letter-spacing="0.08em">API</text>
<!-- 4. Node name (sans family — human-readable) -->
<text x="CX" y="CY+2" fill="#2d3142" font-size="12" font-weight="600"
      font-family="'Geist', sans-serif" text-anchor="middle">Node Name</text>
<!-- 5. Technical sublabel (mono family) -->
<text x="CX" y="CY+18" fill="#4f5d75" font-size="9"
      font-family="'Geist Mono', monospace" text-anchor="middle">tech:port</text>
```

### Arrow labels — always mask, always with margin

Every arrow label needs an opaque rect behind it. Without one it bleeds through the line. **And the label must sit with a visible gap above the connector — never on top of it.**

```svg
<!-- Mask sits 14px above the arrow (8px text height + 6px gap). Stroke is at ARROW_Y. -->
<rect x="MID_X-18" y="ARROW_Y-20" width="36" height="12" rx="2" fill="#f5f5f5"/>
<text x="MID_X" y="ARROW_Y-11" fill="#7a8399" font-size="8"
      font-family="'Geist Mono', monospace" text-anchor="middle" letter-spacing="0.06em">WRITE</text>
```

Rules:

- ≤14 characters, all-caps, centered on segment midpoint.
- **Mandatory 6–10px gap** between the bottom of the mask rect and the arrow stroke. The connector must remain visible — a label that hides its own arrow is a hard fail.
- Never `writing-mode` vertical.
- For vertical segments, place the label to the side (not on the line) with the same 6–10px horizontal gap.

### Legend — horizontal strip at the bottom

**Never put the legend inside the diagram area.** Place as a horizontal strip after all nodes, with a hairline separator:

```svg
<line x1="30" y1="LEGEND_Y-8" x2="VIEWBOX_W-30" y2="LEGEND_Y-8"
      stroke="rgba(45,49,66,0.10)" stroke-width="0.8"/>
<text x="30" y="LEGEND_Y+8" fill="#4f5d75" font-size="8" font-family="'Geist Mono', monospace"
      letter-spacing="0.14em">LEGEND</text>
<!-- Items — horizontal row, ~160px apart -->
```

Expand SVG `viewBox` height by ~60px.

---

## 7. Layout & Spacing

### 4px grid

**All values — font sizes, padding, node dimensions, gaps, x/y coords — divisible by 4.** Non-negotiable.

| Category | Allowed values |
|---|---|
| Font sizes | 8, 12, 16, 20, 24, 28, 32, 40 |
| Node width / height | 80, 96, 112, 120, 128, 140, 144, 160, 180, 200, 240, 320 |
| x / y coordinates | multiples of 4 |
| Gap between nodes | 20, 24, 32, 40, 48 |
| Padding inside boxes | 8, 12, 16 |
| Border radius | 4, 6, 8 |

Exempt: stroke widths (0.8, 1, 1.2), opacity values, and the 22×22 dot-pattern.

Quick check: if a coordinate ends in 1, 2, 3, 5, 6, 7, 9 — fix it.

### Complexity budget (per diagram)

| Limit | Rule |
|---|---|
| Max nodes | 9 |
| Max arrows / transitions | 12 |
| Max accent elements | 2 |
| Max lifelines (sequence) | 5 |
| Max combined fragments (sequence) | 1 (default); 2 only if each is single-region `opt`/`loop` |
| Max `alt` regions (sequence) | 2 |
| Max fragment nesting (sequence) | 1 |
| Max lanes (swimlane) | 5 |
| Max items (quadrant) | 12 |
| Max cells (consultant matrix) | 4 (fixed) |
| Max grid cells (risk matrix) | 16 (4×4 default); named items limited to 5–7 |
| Max option columns (capability matrix) | 4; max 8–9 capability rows |
| Max entities (ER) | 8 |
| Max nesting levels (nested) | 6 |
| Max tree depth | 4 |
| Max org chart depth | 4 |
| Max org chart nodes | 12 |
| Max layers (layer stack) | 6 |
| Max circles (venn) | 3 |
| Max tiers (pyramid) | 6 |
| Max radar axes | 5 |
| Max radar series | 5 (1 focal max) |
| Max bars (bar chart) | 8 |
| Max series (line chart) | 5 |
| Max tasks (Gantt) | 12 |
| Max points (scatter plot) | 30 |
| Max nodes (network) | 9; max 12 edges |
| Max cards per band (roadmap) | 4 |
| Max annotation callouts | 2 |

If you exceed, split into two diagrams (overview + detail).

### Page layout

1. **Header** — eyebrow (mono family), title (serif family), optional subtitle (sans, muted).
2. **Diagram container** — default: **clean, borderless**, no background — the SVG sits directly on the page paper. Optional *framed* variant (for card-heavy layouts or hero placements): `paper-2` bg + 1px `rule` border + 8px radius + `1.5rem` padding + `overflow-x: auto`.
3. **Summary cards** — 2–3 col grid with *varied* widths (e.g., `1.1fr 1fr 0.9fr`).
4. **Footer** — colophon in mono family, muted, hairline top border.

---

## 8. Summary Card Pattern

Don't use 3 identical generic cards. Vary the treatment:

```html
<div class="card">
  <p class="eyebrow">SECTION LABEL</p>
  <div class="card-header">
    <span class="card-dot accent"></span>
    <h3>Card Title</h3>
  </div>
  <ul><li>Item</li></ul>
</div>
```

Rules:

- `background: #ffffff` (not paper — slight lift without shadow)
- `border: 1px solid rgba(45,49,66,0.12)`
- `border-radius: 6px`, `padding: 1.25rem`
- **No `box-shadow`**
- Card dots: 7px, `border-radius: 50%` — ink / muted / accent / link / soft variants

---

## 9. Pre-Output Checklist (Taste Gate)

Run before producing any diagram.

**Type fit:**

- [ ] Right type for what I'm showing? (§3 selection guide)
- [ ] Would a table / paragraph do the same job? (If yes — don't draw.)
- [ ] Loaded the matching `references/type-*.md`?

**Remove test:**

- [ ] Can I remove any node? (Would a reader still understand?)
- [ ] Can I merge any two nodes? (Do they always travel together?)
- [ ] Can I remove any arrow? (Is the relationship obvious from layout?)
- [ ] Can I remove any label? (Does color or shape already signal it?)

**Signal:**

- [ ] Accent used on ≤2 elements? If more, which actually deserve focal status?
- [ ] Legend covers every type used — and nothing extra?
- [ ] Within the type's complexity budget (§7)?

**Technical:**

- [ ] Arrows drawn before boxes?
- [ ] **Every connector between off-axis nodes uses a rounded right-angle elbow (`r=8`)? No diagonal `<line>` slants?** (Network's undirected edges are the one documented exception.)
- [ ] **Every arrow label has a visible 6–10px gap above its connector? (Mask rect not touching the stroke.)**
- [ ] **No two connectors overlap, share a stroke path, or run on top of each other? Crossings use the bridge/hop primitive?**
- [ ] **When several connectors enter or exit the same edge of a box, each has its own attach point (≥12px apart)? No connector hides another?**
- [ ] **No connector passes behind a non-endpoint box, except the unavoidable-intervening-box case (§6 rule 5) — and in that case, the stroke is dashed and the label sits at the visible end?**
- [ ] Every arrow label has an opaque `fill="paper"` rect behind it?
- [ ] Legend is a horizontal bottom strip, not floating?
- [ ] No vertical `writing-mode` text?
- [ ] `viewBox` expanded for the legend strip (~60px)?
- [ ] Every font size, coord, width, height, gap divisible by 4?
- [ ] Run `node scripts/lint.js <the-file>` before calling it done — it checks the palette/font/shadow rules mechanically so you don't have to eyeball them.

**Typography:**

- [ ] Human-readable names in the sans family, not mono?
- [ ] Technical sublabels (ports, commands, URLs) in the mono family?
- [ ] Page title in the serif family?
- [ ] Annotation callouts (if any) in *italic* serif? (see [primitive-annotation.md](references/primitive-annotation.md))

---

## 10. Templates & Variants

Every diagram ships in three variants (see `assets/`):

| Variant | File pattern | When to use |
|---|---|---|
| **Minimal light** (default) | `template.html`, `example-<type>.html` | Screenshot-ready. Diagram + title. Warm paper. |
| **Minimal dark** | `template-dark.html`, `example-<type>-dark.html` | Dark mode sites, slides, high-contrast posts. |
| **Full editorial** | `template-full.html`, `example-<type>-full.html` | Long-form posts where the diagram is the hero. |

**Sketchy variant** (optional, applied to any of the above) — see [primitive-sketchy.md](references/primitive-sketchy.md). SVG turbulence filter wobbles strokes for a hand-drawn feel. Good for essays, not for technical docs.

**Terminal variant** (optional, replaces any of the above) — see [primitive-terminal.md](references/primitive-terminal.md). `template-terminal.html`, `example-<type>-terminal.html`. Charcoal-black CLI-window chrome, monospace type, one red-orange accent. Good for dev-tool / CLI-product posts; not brand-tokenized, so skip it for onboarded/brand-matched output.

### To create a new diagram (existing type)

1. Copy the variant closest to what you want (`template.html` for minimal, `template-full.html` for cards).
2. Load the matching `references/type-<name>.md` for layout conventions.
3. Replace the eyebrow, h1, and SVG body.
4. Run the §9 taste gate, then `node scripts/lint.js` the file.
5. Save the file, and open it directly in a browser — no build step.

### To add a brand-new type

```bash
node scripts/new-type.js <slug> "<Label>" "<one-line best-for description>"
```

Scaffolds `references/type-<slug>.md` plus the three example files from the house templates, and rebuilds the gallery. Then fill in the actual layout conventions and draw the real diagram — the scaffold gives you page chrome and arrow markers, not content. Add a row to §3's selection guide once it's real.

### Browse everything at once

Open `assets/index.html` for a tabbed gallery of every type × 3 variants. It's generated by `scripts/build-gallery.js` — rerun that script any time you add a new `example-<type>*.html` file and the gallery picks it up automatically.

---

## 11. Output

Always produce a single self-contained `.html` file:

- Embedded CSS (no external except the optional Google Fonts link — safe to remove for a fully offline file; every family stack has system fallbacks)
- Inline SVG (no external images)
- No JavaScript required to view the diagram itself (the gallery's tiny inline script is the only exception, and it's only for browsing, not for any individual diagram file)

Renders correctly in any modern browser, offline, with zero build step.

### Exporting to PNG / SVG

When the user asks to export, save, rasterize, or convert a generated diagram to `.png` or `.svg`, load [`references/export.md`](references/export.md) and follow the procedure there. Both formats deliver the diagram only (the `<svg>` node) — editorial wrappers like cards and headers are dropped by design. Export is **manual** — never produce export files unprompted.

---

## 12. Tooling

Five scripts live in `scripts/`, all dependency-free Node — no `npm install` needed anywhere in this skill.

| Script | What it does | When to run it |
|---|---|---|
| `brand-scan.js <url> [--write]` | Fetches a live site, extracts a real color palette + font stack from actual CSS, runs WCAG contrast math, auto-corrects failing tokens, diffs (or writes) `style-guide.md`. | Onboarding — §0. |
| `apply-brand.js [--dry-run\|--reset]` | Re-skins every file in `assets/` to match whatever's currently in `style-guide.md`. Tracks state so reruns are idempotent no-ops until the style guide changes again. | Immediately after `brand-scan.js --write`, or after hand-editing `style-guide.md`. |
| `build-gallery.js` | Scans `assets/` for `example-<type>*.html` files and regenerates `assets/index.html`. | After adding or renaming any example file. |
| `new-type.js <slug> "<Label>" "<desc>"` | Scaffolds a new type's reference doc + 3 example files, then rebuilds the gallery. | Adding a 33rd type. |
| `lint.js [<file> ...]` | Checks files against the current palette (no off-token hex/rgba), forbidden fonts, `box-shadow`, external resources, missing `<svg>`/`viewBox`. Exit code 1 on failure — safe to wire into CI. | Before treating any hand-drawn diagram as finished; always safe to run on the whole `assets/` folder. |

Typical end-to-end onboarding flow:

```bash
node scripts/brand-scan.js https://yoursite.com --write
node scripts/apply-brand.js
node scripts/lint.js
open assets/index.html
```
