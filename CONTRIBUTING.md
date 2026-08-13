# Contributing

Thanks for considering a contribution to `diagram-design`. This is a Claude Code / Cowork skill: a folder of reference docs, HTML/SVG example files, and a small set of dependency-free Node scripts. There's no build step and no npm dependencies — that's a deliberate constraint, not an oversight.

## Ground rules

- **Zero dependencies stays zero dependencies.** Every script in `skills/diagram-design/scripts/` must run on plain Node with no `npm install`. Don't add packages.
- **Every diagram is self-contained HTML + inline SVG.** No external stylesheets, no CDN scripts, no build pipeline. Files must open directly in a browser.
- **Follow the design system.** Read `skills/diagram-design/SKILL.md` §5–§9 before touching any example file — semantic color tokens, the 4px grid, the mandatory-connector rules, and the pre-output checklist are not optional.
- **Run the linter before opening a PR:**
  ```bash
  node skills/diagram-design/scripts/lint.js
  ```
  It exits non-zero on any conformance violation (off-palette color, forbidden font, `box-shadow`, external resource, missing `viewBox`). CI runs this on every PR — a failing lint blocks merge.

## Adding a new diagram type

Use the scaffolder rather than hand-creating files:

```bash
node skills/diagram-design/scripts/new-type.js <slug> "<Label>" "<one-line description>"
```

This generates `references/type-<slug>.md` and three example files (light/dark/full) from the house templates, and rebuilds the gallery. Then:

1. Fill in the generated `type-<slug>.md` with real layout conventions and anti-patterns — don't leave placeholder text.
2. Replace the placeholder geometry in the three example files with a real, representative diagram.
3. Add the type to the selection guide table in `SKILL.md` §3, in the category it best fits.
4. Run `node skills/diagram-design/scripts/lint.js` and fix anything it flags.
5. Run `node skills/diagram-design/scripts/build-gallery.js` and open `assets/index.html` to confirm the new tab renders correctly in all three variants.

## Reporting bugs / requesting types

Use the issue templates under `.github/ISSUE_TEMPLATE/`. For a new diagram type request, include a real-world example of what it needs to communicate — "a grid like X" is more useful than "something like a matrix."

## Pull requests

- Keep PRs scoped to one type or one script change — easier to review, easier to revert if something's off.
- Include before/after screenshots for any visual change to an existing example file.
- Describe *why* in the PR body, not just *what* — especially for design-system changes, since those ripple across every file.
