#!/usr/bin/env node
/**
 * new-type.js — scaffold a brand-new diagram type in under a second.
 *
 * Extending the skill manually means "drop a new type-<name>.md and wire it
 * into the selection guide" — a manual, easy-to-get-wrong process (four files
 * to create, a gallery tab to remember to add). This script does the
 * file-creation part of that mechanically: it generates
 * references/type-<slug>.md from a filled-in template, three example files
 * (light/dark/full) from the house templates, and regenerates the gallery —
 * so adding a 33rd type is one command instead of manual file surgery.
 *
 * It intentionally does NOT touch SKILL.md's selection-guide table — that's
 * a judgment call (where does this type fit relative to the others?) that's
 * worth a human or Claude actually making, not a script guessing at.
 *
 * Usage:
 *   node scripts/new-type.js <slug> "<Label>" ["<one-line 'best for' description>"]
 *
 * Example:
 *   node scripts/new-type.js decision-tree "Decision tree" "Branching choices with weighted outcomes"
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const REFS_DIR = path.join(ROOT, 'references');
const ASSETS_DIR = path.join(ROOT, 'assets');

function fail(msg) {
  console.error(`Error: ${msg}`);
  process.exit(1);
}

function main() {
  const [slugArg, labelArg, descArg] = process.argv.slice(2);

  if (!slugArg) {
    fail('missing <slug>. Usage: node scripts/new-type.js <slug> "<Label>" ["<best-for description>"]');
  }
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(slugArg)) {
    fail(`"${slugArg}" isn't kebab-case (lowercase letters, digits, hyphens only, e.g. "decision-tree").`);
  }

  const slug = slugArg;
  const label = labelArg || slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
  const description = descArg || '(describe what this type is best for — replace this line)';

  const refPath = path.join(REFS_DIR, `type-${slug}.md`);
  const lightPath = path.join(ASSETS_DIR, `example-${slug}.html`);
  const darkPath = path.join(ASSETS_DIR, `example-${slug}-dark.html`);
  const fullPath = path.join(ASSETS_DIR, `example-${slug}-full.html`);

  for (const p of [refPath, lightPath, darkPath, fullPath]) {
    if (fs.existsSync(p)) fail(`${path.relative(ROOT, p)} already exists — pick a different slug or remove it first.`);
  }

  // --- reference doc ---
  const refTemplate = `# ${label}

**New type.** Best for: ${description}

## Layout conventions

- (Replace this section — describe the grammar: what's a node, what's a connector, how items are arranged, what sizes/spacing conventions apply.)
- (Every value — coordinates, widths, gaps, font sizes — still lands on the 4px grid. No exceptions.)
- (State the focal rule explicitly for this type: which 1–2 elements, if any, get \`accent\`.)

## Anti-patterns

- (What does a low-effort / AI-slop version of this type look like? List the specific failure modes to avoid, the way every other type-*.md does.)

## Examples

- \`assets/example-${slug}.html\` — minimal light
- \`assets/example-${slug}-dark.html\` — minimal dark
- \`assets/example-${slug}-full.html\` — full editorial
`;
  fs.writeFileSync(refPath, refTemplate, 'utf8');

  // --- example files, seeded from the house templates ---
  const titleCase = label;
  const eyebrow = `${label} · Diagram Design`;

  function seedFrom(templateName, outPath, extraTitleSuffix) {
    const src = fs.readFileSync(path.join(ASSETS_DIR, templateName), 'utf8');
    let out = src
      .replace(/<title>[^<]*<\/title>/, `<title>${titleCase}${extraTitleSuffix} · Diagram Design</title>`)
      .replace(/\[Type\] · Diagram Design/, eyebrow)
      .replace(/\[Diagram title\]/, titleCase);
    // Leave a breadcrumb comment so it's obvious this is a fresh scaffold, not a finished diagram.
    out = out.replace(
      '<!-- Draw arrows first, then nodes. Replace with your content. -->',
      `<!-- SCAFFOLDED by new-type.js — replace with real content.\n           Load references/type-${slug}.md before drawing. Run the SKILL.md §9 taste gate before shipping. -->`
    );
    fs.writeFileSync(outPath, out, 'utf8');
  }

  // template.html and template-dark.html exist; there's no bare "template-full-blank" so
  // reuse template-full.html's shell and blank its SVG body between the two known markers.
  seedFrom('template.html', lightPath, '');
  seedFrom('template-dark.html', darkPath, ' (dark)');

  const fullSrc = fs.readFileSync(path.join(ASSETS_DIR, 'template-full.html'), 'utf8');
  let fullOut = fullSrc
    .replace(/<title>[^<]*<\/title>/, `<title>${titleCase} · Full editorial<\/title>`);
  fs.writeFileSync(fullPath, fullOut, 'utf8');

  console.log(`Scaffolded "${label}" (slug: ${slug}):`);
  console.log(`  ${path.relative(ROOT, refPath)}`);
  console.log(`  ${path.relative(ROOT, lightPath)}`);
  console.log(`  ${path.relative(ROOT, darkPath)}`);
  console.log(`  ${path.relative(ROOT, fullPath)}`);

  // Regenerate the gallery so the new (empty) type shows up immediately.
  try {
    execFileSync(process.execPath, [path.join(__dirname, 'build-gallery.js')], { stdio: 'inherit' });
  } catch (e) {
    console.error('Scaffolding succeeded but the gallery rebuild failed — run scripts/build-gallery.js manually.');
  }

  console.log('\nNext steps:');
  console.log(`  1. Fill in references/type-${slug}.md (layout conventions, anti-patterns).`);
  console.log(`  2. Draw the actual diagram in the three example-${slug}*.html files — the templates only give you the page chrome, arrow markers, and background rect.`);
  console.log(`  3. Add a row for "${label}" to the selection guide table in SKILL.md §3, and a budget line in §7 if this type has its own complexity limits.`);
  console.log(`  4. Run the SKILL.md §9 taste gate before treating any of the three files as finished.`);
  console.log(`  5. If you've run brand-scan.js before, run scripts/apply-brand.js so the new files pick up the current palette (they're seeded from the templates, which already carry the shipped defaults, but this keeps everything in sync).`);
}

if (require.main === module) main();
