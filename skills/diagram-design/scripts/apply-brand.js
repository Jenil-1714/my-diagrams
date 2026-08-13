#!/usr/bin/env node
/**
 * apply-brand.js — re-skins every shipped example/template file to match
 * whatever is currently in references/style-guide.md.
 *
 * The problem this solves: the 96+ example files in assets/ are hand-authored
 * SVG with literal hex colors (that's what makes them open-anywhere,
 * zero-dependency files — no CSS variables to resolve, no build step). That's
 * great for portability and terrible for re-skinning: after brand-scan.js
 * writes new tokens to style-guide.md, the gallery still shows the OLD colors
 * until every file is touched by hand.
 *
 * This script closes that gap. It tracks the palette that's currently "baked
 * into" the asset files (in scripts/.brand-state.json, defaulting to the
 * shipped tokens on first run), diffs it against the live style-guide.md,
 * and does a safe, targeted find/replace across every asset file — literal
 * hex tokens AND the rgba(r,g,b, ...) triples derived from them (rule,
 * accent-tint, store-treatment, etc.), regardless of what opacity each usage
 * picked. Idempotent: running it twice with no style-guide.md change is a
 * no-op the second time.
 *
 * Usage:
 *   node scripts/apply-brand.js              # apply style-guide.md tokens to all assets
 *   node scripts/apply-brand.js --dry-run     # show what would change, write nothing
 *   node scripts/apply-brand.js --reset       # forget tracked state, re-derive from shipped defaults
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ASSETS_DIR = path.join(ROOT, 'assets');
const STYLE_GUIDE = path.join(ROOT, 'references', 'style-guide.md');
const STATE_FILE = path.join(__dirname, '.brand-state.json');

// Files with their own fixed, opt-in skin — never touched by brand re-skinning
// (see references/primitive-terminal.md and references/style-guide.md's note
// that the terminal register is a second, independent palette).
const EXCLUDE_FILES = new Set(['template-terminal.html', 'example-loop-terminal.html', 'icons.html', 'index.html']);

const ROLES = ['paper', 'paper-2', 'ink', 'muted', 'soft', 'accent', 'link'];

const SHIPPED_DEFAULTS = {
  light: { paper: '#f5f5f5', 'paper-2': '#ececec', ink: '#2d3142', muted: '#4f5d75', soft: '#7a8399', accent: '#eb6c36', link: '#2e5aa8' },
  dark: { paper: '#2d3142', 'paper-2': '#393e53', ink: '#f5f5f5', muted: '#bfc0c0', soft: '#8e98ac', accent: '#f08a59', link: '#6a95d8' },
};

function normalizeHex(hex) {
  let h = hex.replace('#', '').trim().toLowerCase();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return '#' + h;
}

function hexToRgb(hex) {
  const h = normalizeHex(hex).slice(1);
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

// ---------------------------------------------------------------------------
// Read current tokens out of style-guide.md's Semantic roles table
// ---------------------------------------------------------------------------

function readCurrentTokens() {
  const text = fs.readFileSync(STYLE_GUIDE, 'utf8');
  const lines = text.split('\n');
  const headerIdx = lines.findIndex((l) => l.trim().startsWith('| Role | Purpose | Default (light) | Default (dark) |'));
  if (headerIdx === -1) throw new Error('Could not find the Semantic roles table in style-guide.md.');
  let i = headerIdx + 2; // skip header + separator
  const light = {};
  const dark = {};
  while (i < lines.length && lines[i].trim().startsWith('|')) {
    const cells = lines[i].split('|').map((c) => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
    if (cells.length >= 4) {
      const role = cells[0].replace(/`/g, '').trim();
      if (ROLES.includes(role)) {
        const lightHex = (cells[2].match(/#[0-9a-fA-F]{3,8}/) || [])[0];
        const darkHex = (cells[3].match(/#[0-9a-fA-F]{3,8}/) || [])[0];
        if (lightHex) light[role] = normalizeHex(lightHex);
        if (darkHex) dark[role] = normalizeHex(darkHex);
      }
    }
    i++;
  }
  return { light, dark };
}

// ---------------------------------------------------------------------------
// State (what's currently baked into the asset files)
// ---------------------------------------------------------------------------

function readState() {
  if (fs.existsSync(STATE_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    } catch (e) {
      console.error(`Warning: ${STATE_FILE} is corrupt, falling back to shipped defaults.`);
    }
  }
  return JSON.parse(JSON.stringify(SHIPPED_DEFAULTS));
}

function writeState(tokens) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(tokens, null, 2) + '\n', 'utf8');
}

// ---------------------------------------------------------------------------
// Build the find/replace plan
// ---------------------------------------------------------------------------

function buildReplacements(oldTokens, newTokens) {
  // Returns an array of { find: RegExp, replace: string } applied in order.
  // Order matters: do rgba-triple swaps for every role BEFORE plain hex swaps,
  // since a plain hex swap could otherwise corrupt a still-unprocessed rgba
  // triple that happens to share digits with a hex code.
  const replacements = [];

  for (const role of ROLES) {
    const oldHex = oldTokens[role];
    const newHex = newTokens[role];
    if (!oldHex || !newHex || oldHex === newHex) continue;
    const oldRgb = hexToRgb(oldHex);
    const newRgb = hexToRgb(newHex);
    // rgba(r,g,b, ...) triple, tolerant of whitespace, any opacity value
    const rgbaPattern = new RegExp(
      `rgba\\(\\s*${oldRgb.r}\\s*,\\s*${oldRgb.g}\\s*,\\s*${oldRgb.b}\\s*,`,
      'gi'
    );
    replacements.push({ find: rgbaPattern, replace: `rgba(${newRgb.r},${newRgb.g},${newRgb.b},` });
  }

  for (const role of ROLES) {
    const oldHex = oldTokens[role];
    const newHex = newTokens[role];
    if (!oldHex || !newHex || oldHex === newHex) continue;
    // Plain hex, case-insensitive, not preceded/followed by another hex digit
    const hexBody = oldHex.slice(1);
    const hexPattern = new RegExp(`#${hexBody}\\b`, 'gi');
    replacements.push({ find: hexPattern, replace: newHex });
  }

  return replacements;
}

function applyReplacements(content, replacements) {
  let out = content;
  let changes = 0;
  for (const { find, replace } of replacements) {
    const matches = out.match(find);
    if (matches) changes += matches.length;
    out = out.replace(find, replace);
  }
  return { out, changes };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const reset = args.includes('--reset');

  const current = readCurrentTokens();
  const state = reset ? JSON.parse(JSON.stringify(SHIPPED_DEFAULTS)) : readState();

  const lightReplacements = buildReplacements(state.light, current.light);
  const darkReplacements = buildReplacements(state.dark, current.dark);

  if (!lightReplacements.length && !darkReplacements.length) {
    console.log('No token changes detected between tracked state and references/style-guide.md — nothing to do.');
    console.log('(If you edited style-guide.md by hand and expect a re-skin, check that the hex values actually differ from scripts/.brand-state.json, or pass --reset to re-derive from the shipped defaults.)');
    return;
  }

  const files = fs.readdirSync(ASSETS_DIR).filter((f) => f.endsWith('.html') && !EXCLUDE_FILES.has(f));

  let filesChanged = 0;
  let totalReplacements = 0;

  for (const file of files) {
    const isDark = file.includes('-dark');
    const replacements = isDark ? darkReplacements : lightReplacements;
    if (!replacements.length) continue;

    const fullPath = path.join(ASSETS_DIR, file);
    const content = fs.readFileSync(fullPath, 'utf8');
    const { out, changes } = applyReplacements(content, replacements);

    if (changes > 0) {
      filesChanged++;
      totalReplacements += changes;
      if (!dryRun) fs.writeFileSync(fullPath, out, 'utf8');
      console.log(`  ${dryRun ? '[dry-run] would update' : 'updated'} ${file} (${changes} token occurrence${changes === 1 ? '' : 's'})`);
    }
  }

  console.log(`\n${filesChanged} file(s), ${totalReplacements} token occurrence(s) ${dryRun ? 'would be' : 'were'} re-skinned.`);

  if (!dryRun) {
    writeState(current);
    console.log(`State recorded to ${path.relative(ROOT, STATE_FILE)} — rerunning without further style-guide.md changes is now a no-op.`);
  } else {
    console.log('Dry run — nothing written. Rerun without --dry-run to apply.');
  }
}

if (require.main === module) main();

module.exports = { readCurrentTokens, buildReplacements, applyReplacements, hexToRgb, normalizeHex };
