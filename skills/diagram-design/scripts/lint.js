#!/usr/bin/env node
/**
 * lint.js — design-system conformance checker.
 *
 * A dependency-free Node script, made brand-aware: instead of checking
 * against a hardcoded hex list, it reads the CURRENT references/style-guide.md
 * (so it stays useful after brand-scan.js / apply-brand.js re-skin the
 * gallery to a custom brand — a hardcoded allowlist would just start failing
 * every file the moment someone onboards their own colors).
 *
 * Checks per file:
 *   - every hex color used is one of the current style-guide.md tokens (light
 *     or dark), a known derived-opacity rgba of one of those tokens, or the
 *     small fixed set of house neutrals (#ffffff, #000000)
 *   - no box-shadow anywhere (shadows are out, borders are in)
 *   - every font-family referenced is one of the current Typography table's
 *     families, or a safe generic fallback (sans-serif, serif, monospace, …)
 *   - no external <script src="http…">, @import url(http…), or url(http…)
 *   - has at least one <svg> with a viewBox
 *   - flags (warning, not failure) any rx/border-radius above 10 — "max
 *     radius 6–10px or none" per SKILL.md
 *
 * Usage:
 *   node scripts/lint.js                # lint every assets/*.html
 *   node scripts/lint.js <file> [<file> ...]
 *   node scripts/lint.js --baseline <file>   # write current file list as an accepted baseline (skip in future runs)
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ASSETS_DIR = path.join(ROOT, 'assets');
const STYLE_GUIDE = path.join(ROOT, 'references', 'style-guide.md');

// Files with their own fixed, independent skin — not checked against the
// brand token set (see primitive-terminal.md).
const SKIP_TOKEN_CHECK = new Set(['template-terminal.html', 'example-loop-terminal.html']);
// Meta pages, not diagrams.
const SKIP_ENTIRELY = new Set(['index.html', 'icons.html']);

const NEUTRALS = new Set(['#ffffff', '#000000']);
const GENERIC_FONT_KEYWORDS = new Set([
  'sans-serif', 'serif', 'monospace', 'system-ui', '-apple-system', 'blinkmacsystemfont',
  'ui-sans-serif', 'ui-serif', 'ui-monospace', 'segoe ui', 'helvetica', 'helvetica neue', 'arial',
  'georgia', 'times new roman', 'times', 'consolas', 'sf mono', 'courier new', 'courier',
  // shipped house defaults — always allowed even though the Typography table
  // lists them without surrounding quotes (e.g. "Geist (sans)"), which the
  // quoted-string scan below can't pick up on its own.
  'geist', 'geist mono', 'instrument serif',
]);

function normalizeHex(hex) {
  let h = hex.replace('#', '').toLowerCase();
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
  if (h.length === 8) h = h.slice(0, 6);
  return '#' + h;
}

function readAllowedTokens() {
  const text = fs.readFileSync(STYLE_GUIDE, 'utf8');
  const hexes = new Set(NEUTRALS);
  const rgbTriples = new Set(); // "r,g,b" strings — any opacity of these is allowed
  for (const m of text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    const hex = normalizeHex(m[0]);
    hexes.add(hex);
    const n = parseInt(hex.slice(1), 16);
    rgbTriples.add(`${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`);
  }
  return { hexes, rgbTriples };
}

function readAllowedFonts() {
  const text = fs.readFileSync(STYLE_GUIDE, 'utf8');
  const fonts = new Set(GENERIC_FONT_KEYWORDS);

  // Quoted family names anywhere in the doc (covers hand-edited "custom fonts" notes).
  for (const m of text.matchAll(/['"]([A-Z][A-Za-z0-9 ]+)['"]/g)) {
    fonts.add(m[1].trim().toLowerCase());
  }

  // The Typography table's "Family" column, e.g. "Geist (sans)" or "Geist Mono".
  // Strip trailing parenthetical annotations like "(sans)" before adding.
  const typographyMatch = text.match(/## Typography([\s\S]*?)(\n## |\n---)/);
  const scope = typographyMatch ? typographyMatch[1] : '';
  for (const line of scope.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length >= 3 && cells[1] && !cells[1].startsWith('-') && cells[1] !== 'Role') {
      const family = cells[2].replace(/\([^)]*\)/g, '').replace(/`/g, '').trim();
      if (family) fonts.add(family.toLowerCase());
    }
  }

  return fonts;
}

function checkFile(file, allowed, allowedFonts) {
  const problems = [];
  const warnings = [];
  const html = fs.readFileSync(file, 'utf8');
  const base = path.basename(file);

  if (!SKIP_TOKEN_CHECK.has(base)) {
    // Hex colors
    for (const m of html.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
      const hex = normalizeHex(m[0]);
      if (!allowed.hexes.has(hex)) {
        problems.push(`off-palette hex color ${m[0]} — not a token in style-guide.md`);
      }
    }
    // rgba/rgb triples
    for (const m of html.matchAll(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/g)) {
      const triple = `${m[1]},${m[2]},${m[3]}`;
      if (!allowed.rgbTriples.has(triple)) {
        problems.push(`off-palette rgba(${triple}, …) — RGB triple isn't derived from a style-guide.md token`);
      }
    }
  }

  // box-shadow
  if (/box-shadow\s*:/.test(html)) {
    problems.push('box-shadow found — shadows are out, borders are in (SKILL.md §4)');
  }

  // fonts
  for (const m of html.matchAll(/font-family\s*[:=]\s*["']?([^;"'>]+)/g)) {
    const first = m[1].split(',')[0].trim().replace(/^["']|["']$/g, '').toLowerCase();
    if (first && !allowedFonts.has(first) && !/^var\(/.test(first)) {
      warnings.push(`font-family "${m[1].split(',')[0].trim()}" not found in style-guide.md's Typography table (may be intentional after onboarding — verify)`);
    }
  }

  // external resources
  if (/<script\b[^>]*\bsrc\s*=\s*["']https?:\/\//i.test(html)) {
    problems.push('external <script src="http…"> — breaks the zero-dependency / offline guarantee');
  }
  if (/@import\s+(?:url\(\s*)?["']?https?:\/\//i.test(html)) {
    problems.push('external @import url(http…) in CSS');
  }
  const fontsGoogleOk = /fonts\.googleapis\.com|fonts\.gstatic\.com/;
  for (const m of html.matchAll(/url\(\s*["']?(https?:\/\/[^)"']+)["']?\s*\)/gi)) {
    if (!fontsGoogleOk.test(m[1])) problems.push(`external url(${m[1]}) — only the Google Fonts CDN is allowed as a network dependency`);
  }

  // structure
  if (!SKIP_ENTIRELY.has(base)) {
    if (!/<svg\b/.test(html)) problems.push('no <svg> element found');
    else if (!/<svg\b[^>]*viewBox=/.test(html)) problems.push('<svg> has no viewBox attribute');
  }

  // radius
  for (const m of html.matchAll(/\brx\s*=\s*["']?(\d+(\.\d+)?)/g)) {
    const v = parseFloat(m[1]);
    if (v > 10) warnings.push(`rx=${m[1]} exceeds the 6–10px max radius convention (SKILL.md §5)`);
  }

  return { problems, warnings };
}

function main() {
  const args = process.argv.slice(2);
  let targets = args.filter((a) => !a.startsWith('--'));

  if (!targets.length) {
    targets = fs
      .readdirSync(ASSETS_DIR)
      .filter((f) => f.endsWith('.html') && !SKIP_ENTIRELY.has(f))
      .map((f) => path.join(ASSETS_DIR, f));
  } else {
    targets = targets.map((t) => (path.isAbsolute(t) ? t : path.join(process.cwd(), t)));
  }

  const allowed = readAllowedTokens();
  const allowedFonts = readAllowedFonts();

  let filesWithProblems = 0;
  let totalProblems = 0;
  let totalWarnings = 0;

  for (const file of targets) {
    if (!fs.existsSync(file)) {
      console.log(`SKIP  ${file} (not found)`);
      continue;
    }
    const { problems, warnings } = checkFile(file, allowed, allowedFonts);
    const rel = path.relative(ROOT, file);
    if (problems.length) {
      filesWithProblems++;
      totalProblems += problems.length;
      console.log(`FAIL  ${rel}`);
      for (const p of problems) console.log(`        ✗ ${p}`);
    } else {
      console.log(`PASS  ${rel}`);
    }
    if (warnings.length) {
      totalWarnings += warnings.length;
      for (const w of warnings) console.log(`        ⚠ ${w}`);
    }
  }

  console.log(`\n${targets.length} file(s) checked. ${filesWithProblems} with problems (${totalProblems} total), ${totalWarnings} warning(s).`);
  if (filesWithProblems > 0) process.exit(1);
}

if (require.main === module) main();

module.exports = { checkFile, readAllowedTokens, readAllowedFonts };
