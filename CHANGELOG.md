# Changelog

All notable changes to this project are documented here.

## 2.0.0 — 2026-08-13

- Full 32-type set: 28 established diagram types plus 4 original types — Roadmap, Risk matrix, Capability matrix, and Network/mesh.
- New tooling:
  - `scripts/apply-brand.js` — instant whole-gallery re-skin. Re-colors every example file to match the current `style-guide.md` in one command, tracked via `scripts/.brand-state.json` for safe, idempotent reruns.
  - `scripts/new-type.js` — scaffolds a new diagram type's reference doc and three example variants from house templates, then rebuilds the gallery.
  - `scripts/lint.js` — design-system conformance checker. Validates every example file against the *current* palette (not a hardcoded list), flags forbidden fonts, `box-shadow`, external resources, and missing `viewBox`. Exit code 1 on failure — CI-safe.
- `references/style-guide.md` restores the multi-series palette needed by the Radar chart type.
- `references/onboarding.md` leads with the `brand-scan.js` → `apply-brand.js` script path, with the manual/agentic flow kept as an explicit fallback for JS-rendered or bot-gated sites.
- Fixed several pre-existing off-palette color values across a handful of dark-variant example files (surfaced by the new linter).

## 1.0.0

- Initial release: 14 curated diagram types, self-contained HTML + inline SVG, light/dark/full-editorial variants, and `scripts/brand-scan.js` — a zero-dependency Node CLI that extracts a WCAG-checked color/font palette from a live website and writes it to `style-guide.md`.
