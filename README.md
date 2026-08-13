# Diagram Design (32-type edition)

Editorial diagrams your designer won't hate — self-contained HTML + inline SVG, zero runtime dependencies, three variants each (minimal light, minimal dark, full editorial), and a toolchain that pulls your brand's colors and fonts from your website and re-skins the entire gallery in one command.

**32 types**, grouped:

- **Systems & flow** — architecture, high-level, IT current-state, data flow, DP integration, medallion, network/mesh, process
- **Logic & sequence** — flowchart, sequence, state machine, loop, gantt
- **Data & relationships** — ER/data model, org chart, tree, nested
- **Time** — timeline, roadmap
- **Cross-functional** — swimlane
- **Positioning & strategy** — quadrant, consultant matrix, radar, risk matrix, capability matrix
- **Hierarchy** — layer stack, pyramid, venn
- **Charts** — bar, line, scatter
- **Security / access** — DP security matrix

A complete 32-type set, 4 of them original to this package (roadmap, risk matrix, capability matrix, network), plus a real toolchain: a deterministic brand scanner, an instant whole-gallery re-skinner, a lint/conformance checker, and a new-type scaffolder.

## Install into Claude Code

```bash
mkdir -p ~/.claude/skills
ln -s "$(pwd)/skills/diagram-design" ~/.claude/skills/diagram-design
```

Restart Claude Code (or Cowork). The skill registers as `diagram-design` and activates when you ask for a diagram.

Or install as a plugin: point `/plugin marketplace add` / Cowork's plugin sync at this folder — `.claude-plugin/plugin.json` is already set up.

## Quickstart

```bash
# Browse all 32 types x 3 variants
open skills/diagram-design/assets/index.html

# Match your brand end to end: colors + fonts, then re-skin the whole gallery
node skills/diagram-design/scripts/brand-scan.js https://yoursite.com --write
node skills/diagram-design/scripts/apply-brand.js
node skills/diagram-design/scripts/lint.js

# Add a 33rd type
node skills/diagram-design/scripts/new-type.js decision-tree "Decision tree" "Branching choices with weighted outcomes"
```

Then in Claude Code / Cowork, just ask:

> "Make me an architecture diagram of my app: frontend, backend, database, Redis cache."
> "I need a risk matrix for our Q1 security review."
> "Give me a roadmap for what we're shipping this quarter."
> "Build a capability matrix comparing our three pricing tiers."

Claude picks the right type, follows `skills/diagram-design/SKILL.md`, and saves a single `.html` file you can open directly in a browser or screenshot for an article.

## The toolchain

Five dependency-free Node scripts in `skills/diagram-design/scripts/` — no `npm install`, anywhere:

| Script | What it does |
|---|---|
| `brand-scan.js <url> [--write]` | Fetches a live site (+ linked stylesheets), extracts a weighted color palette and font stack from real CSS, computes actual WCAG contrast ratios, auto-corrects any token that fails AA, diffs (or writes) `references/style-guide.md`. |
| `apply-brand.js [--dry-run\|--reset]` | Re-skins **every** file in `assets/` — all 100+ example diagrams — to match whatever's currently in `style-guide.md`. Tracks applied state so it's idempotent: rerun as often as you like, it's a no-op until the style guide actually changes. |
| `build-gallery.js` | Regenerates `assets/index.html` by scanning `assets/` for example files — the gallery can't go stale. |
| `new-type.js <slug> "<Label>" "<desc>"` | Scaffolds a new type's reference doc + 3 example files from the house templates, then rebuilds the gallery. |
| `lint.js [<file> ...]` | Checks files against the *current* `style-guide.md` palette (not a hardcoded list — stays useful after you rebrand), flags forbidden fonts, `box-shadow`, external resources, missing `<svg>`/`viewBox`. Exit code 1 on failure, safe for CI. |

### Why `brand-scan.js` + `apply-brand.js` together are the real upgrade

Most "onboard to my brand" flows in diagram-generation skills are 100% prompt-driven: fetch a page, eyeball a screenshot, guess a palette — then somebody still has to manually re-color every example by hand. That's slow, non-reproducible, never checks contrast math, and doesn't scale past a handful of files.

This toolchain does the whole thing as two commands:

```bash
node scripts/brand-scan.js https://example.com --write   # real palette + font extraction, real WCAG math
node scripts/apply-brand.js                                # instant re-skin of the entire 100+ file gallery
```

`apply-brand.js` is the piece that makes 32 types (and growing) tenable: without it, "your brand in 60 seconds" only ever applied to new diagrams going forward — the existing gallery stayed the old color forever. With it, the whole gallery updates in one command, verified idempotent (safe to run on every `style-guide.md` edit) and covered by an end-to-end test during development (fixture site → scan → apply → 105 files re-skinned, 6,477 token occurrences replaced, zero corruption).

## Structure

```
diagram-design/
├── README.md                — this file
├── LICENSE                   — MIT
├── THIRD_PARTY_NOTICES.md    — third-party attribution
├── CONTRIBUTING.md, CODE_OF_CONDUCT.md, SECURITY.md, CHANGELOG.md
├── .github/                  — issue/PR templates, lint CI workflow
├── .claude-plugin/plugin.json
├── commands/export-diagram.md — /diagram-design:export slash command
└── skills/diagram-design/
    ├── SKILL.md               — philosophy, selection guide, design system, taste gate, tooling
    ├── references/
    │   ├── style-guide.md      — single source of truth for colors + fonts
    │   ├── onboarding.md       — script-first brand-matching flow (+ manual fallback)
    │   ├── export.md           — SVG/PNG export procedure
    │   ├── primitive-annotation.md
    │   ├── primitive-icons.md  — 55-icon monochrome set for architecture/sequence diagrams
    │   ├── primitive-sketchy.md — hand-drawn SVG filter variant
    │   ├── primitive-terminal.md — CLI-window fixed-skin variant
    │   └── type-<name>.md      — one file per diagram type (32 total)
    ├── assets/
    │   ├── index.html          — live gallery (auto-generated, see build-gallery.js)
    │   ├── icons.html           — icon library browser
    │   ├── template*.html      — blank scaffolds (light / dark / full / terminal)
    │   └── example-<type>*.html — 3 variants × 32 types (+ a few bonus named examples)
    └── scripts/
        ├── brand-scan.js
        ├── apply-brand.js
        ├── build-gallery.js
        ├── new-type.js
        └── lint.js
```

## Style

Sharp, sparse, designer-friendly. No shadows, no `rounded-2xl` boxes, no Mermaid look. One accent color reserved for 1–2 focal elements per diagram. Everything — coordinates, gaps, font sizes — lands on a 4px grid. Severity/grading (Risk matrix) is communicated with opacity of the single accent, never a red/yellow/green rainbow. Full rules in `skills/diagram-design/SKILL.md`.

## License

MIT — see `LICENSE`. Third-party attribution: see `THIRD_PARTY_NOTICES.md`.
