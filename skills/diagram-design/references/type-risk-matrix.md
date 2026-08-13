# Risk / heat-map matrix

**Original type.** Best for: risk registers, security posture reviews, "what could go wrong" sections. Distinct from **Quadrant** (positions items on two continuous axes, no grading) and **Consultant matrix** (four named scenarios, not a graded field) — a risk matrix grades *every cell*, not just the axes, and plots specific named risks inside the graded field.

## The signature move

Conventional risk matrices go red/yellow/green — a rainbow that breaks this skill's one-accent rule. This type stays on-brand instead: severity is communicated by **opacity of the single accent color**, from nearly invisible (low likelihood × low impact) to fully saturated (high × high). No second hue, ever. This reads as more sophisticated than stoplight colors and it's the whole reason this type exists as a first-class citizen instead of "just make a quadrant with more cells."

## Layout conventions

- Default grid: **4×4** (Likelihood × Impact, four bands each: e.g. Rare/Unlikely/Likely/Almost Certain and Minor/Moderate/Major/Severe). 5×5 is acceptable for a genuinely more granular register but pushes close to the complexity ceiling — prefer 4×4 unless the source data demands finer bands.
- Cell fill: `accent` at graduated opacity. Formula: `opacity = 0.04 + (severity - 1) / (maxSeverity - 1) * 0.36`, where `severity = likelihoodLevel × impactLevel`. This keeps the lowest cell nearly bare paper and the highest cell clearly the hottest, with a smooth diagonal gradient between.
- Cell strokes: hairline `rule` on every cell, no per-cell stroke color changes — the fill opacity alone carries the grading. Adding stroke color on top of fill opacity double-encodes severity and reads as noisy.
- Impact axis runs bottom-to-top (low at the bottom, matching the physical "higher = worse" intuition); Likelihood runs left-to-right. Axis band labels sit outside the grid — mono, 8px, tracked, uppercase, `muted`. No arrow glyphs on axis titles (same Jobs-minimal rule as Quadrant).
- Named risk items are dots (`r=4`, `ink` stroke) placed inside their scored cell, with a two-line label (name + optional score) beside the dot. **Limit to 5–7 named risks** — the grid is the backdrop, not every cell needs an occupant.
- Exactly one focal risk (the worst-scored item worth calling out) gets the accent treatment: larger dot (`r=6`), `accent` stroke, filled center. Everything else is a plain `ink`-stroke dot. Same 1–2-focal rule as every other type.
- Legend at the bottom: a 4–5-step gradient swatch strip labeled "Low → Critical", plus the focal-dot key.

## Anti-patterns

- Red/yellow/green (or any rainbow) cell fills — breaks the one-accent rule; use opacity grading instead.
- Coloring the dots by severity in addition to the cell — redundant encoding; the cell position already carries the score, the dot only needs to carry "is this the one to read first."
- More than 7 named items — a crowded risk matrix reads as a wall of dots. Trim to the risks that changed since the last review, or split into "new this quarter" + "ongoing."
- Rotating axis text vertically — same universal anti-pattern as every other type; keep axis band labels horizontal.

## Examples

- `assets/example-risk-matrix.html` — minimal light
- `assets/example-risk-matrix-dark.html` — minimal dark
- `assets/example-risk-matrix-full.html` — full editorial
