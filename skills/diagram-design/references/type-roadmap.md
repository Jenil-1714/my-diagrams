# Roadmap (Now / Next / Later)

**Original type.** Best for: product/content roadmaps, quarterly planning posts, "what we're shipping" updates. Distinct from **Timeline** (events fixed to a date axis) and **Swimlane** (parallel processes with handoffs) — a roadmap groups initiatives into coarse, deliberately-fuzzy horizons instead of precise dates. Use this when the point is *sequencing and confidence*, not exact scheduling.

## Layout conventions

- Three (occasionally four) vertical bands: `NOW`, `NEXT`, `LATER` — optionally a fourth `SOMEDAY` band for exploratory items. Each band is a full-height column with an eyebrow header and a hairline top rule; no vertical divider lines between bands (the gap does the separating).
- Bands are **not** equal-confidence — `NOW` items should read as committed, `LATER` items as directional. Communicate this through card treatment, not color: `NOW` cards get a solid `ink` border; `LATER` cards get a `muted @ 0.5` dashed border. Never fade the text itself illegible-thin — confidence is a border/stroke signal, not an opacity trick that hurts readability.
- Cards stack vertically inside a band, fixed height, consistent gap (16px). Each card: title (node-name family, 12px, 600), one-line category tag (mono, 7px, uppercase, tracked, top-left), status dot (r=4) top-right.
- Status dot colors: `accent` = committed/shipping this horizon (limit to 1–2 across the whole board — this is the focal rule applied to roadmaps), `ink` = in progress, `muted` = planned/not started.
- 2–4 cards per band. Beyond 4, the board is over budget — cut to the initiatives that actually matter this cycle, or split into a team-scoped roadmap per band.
- Legend strip at the bottom explains the three dot states — same horizontal-strip convention as every other type.

## Anti-patterns

- Percent-complete progress bars on cards — that's a status report, not a roadmap; this type communicates sequencing and confidence, not completion percentage.
- More than one accent (committed) dot per band — erases the "this is the headline" signal.
- Swimlane-style horizontal rows crossing all three bands — that's forcing swimlane grammar onto roadmap grammar; if you need per-team rows *and* horizons, that's two diagrams (a roadmap per team, or a swimlane with quarter columns instead of Now/Next/Later).
- Exact dates on cards ("Mar 14") — if you have exact dates, use **Timeline** instead; a roadmap's entire value is that the horizons are deliberately imprecise.

## Examples

- `assets/example-roadmap.html` — minimal light
- `assets/example-roadmap-dark.html` — minimal dark
- `assets/example-roadmap-full.html` — full editorial
