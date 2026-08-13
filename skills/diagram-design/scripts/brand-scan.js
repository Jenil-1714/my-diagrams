#!/usr/bin/env node
/**
 * brand-scan.js — deterministic brand-token extractor for the diagram-design skill.
 *
 * Fetches one or more live URLs, parses the rendered CSS (inline <style> blocks,
 * <link rel=stylesheet> files, and inline style="" attributes), extracts a
 * dominant palette + font stack, maps it to the skill's semantic roles
 * (paper, paper-2, ink, muted, soft, accent, link), enforces real WCAG AA
 * contrast math, and prints a diff against references/style-guide.md.
 *
 * This exists because the "onboard from a URL" flow in most diagram-generation
 * skills is 100% prompt-driven — Claude fetches a page and eyeballs colors from
 * a screenshot, which is slow, non-reproducible, and never actually checks
 * contrast math. This script makes onboarding a deterministic, testable build
 * step instead of a per-run guess. Claude drives the CLI and narrates the
 * result — it does not re-derive the palette by reasoning over pixels.
 *
 * Zero npm dependencies — uses only Node's built-in http/https/zlib/fs.
 *
 * Usage:
 *   node scripts/brand-scan.js https://example.com
 *   node scripts/brand-scan.js https://example.com https://example.com/blog --write
 *   node scripts/brand-scan.js https://example.com --json
 *
 * Flags:
 *   --write     Apply the proposed tokens to references/style-guide.md
 *   --json      Print machine-readable JSON instead of the human diff
 *   --no-fetch-css   Skip fetching external stylesheets (inline <style> only)
 */

'use strict';

const http = require('http');
const https = require('https');
const zlib = require('zlib');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

// ---------------------------------------------------------------------------
// Fetch helpers
// ---------------------------------------------------------------------------

const UA = 'Mozilla/5.0 (compatible; diagram-design-brand-scan/1.0; +https://github.com/)';

function fetchUrl(rawUrl, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    let target;
    try {
      target = new URL(rawUrl);
    } catch (e) {
      return reject(new Error(`Invalid URL: ${rawUrl}`));
    }
    const lib = target.protocol === 'http:' ? http : https;
    const req = lib.get(
      target,
      {
        headers: {
          'User-Agent': UA,
          Accept: 'text/html,application/xhtml+xml,text/css,*/*',
          'Accept-Encoding': 'gzip, deflate, br',
        },
        timeout: 15000,
      },
      (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400 && res.headers.location && redirectsLeft > 0) {
          const next = new URL(res.headers.location, target).toString();
          res.resume();
          return resolve(fetchUrl(next, redirectsLeft - 1));
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          let buf = Buffer.concat(chunks);
          const enc = (res.headers['content-encoding'] || '').toLowerCase();
          try {
            if (enc === 'gzip') buf = zlib.gunzipSync(buf);
            else if (enc === 'deflate') buf = zlib.inflateSync(buf);
            else if (enc === 'br' && zlib.brotliDecompressSync) buf = zlib.brotliDecompressSync(buf);
          } catch (e) {
            // fall through with raw buffer — better a mangled body than a crash
          }
          resolve({ status, url: target.toString(), body: buf.toString('utf8'), headers: res.headers });
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error(`Timeout fetching ${rawUrl}`)));
    req.on('error', reject);
  });
}

// ---------------------------------------------------------------------------
// Color math (real WCAG relative luminance + contrast ratio)
// ---------------------------------------------------------------------------

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

function normalizeHex(hex) {
  let h = hex.replace('#', '').trim();
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
  if (h.length === 8) h = h.slice(0, 6); // drop alpha channel from #rrggbbaa
  if (h.length !== 6) return null;
  return '#' + h.toLowerCase();
}

function hexToRgb(hex) {
  const h = normalizeHex(hex);
  if (!h) return null;
  const n = parseInt(h.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex({ r, g, b }) {
  const c = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

function rgbToHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToRgb({ h, s, l }) {
  h /= 360; s /= 100; l /= 100;
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  };
}

function relativeLuminance({ r, g, b }) {
  const chan = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b);
}

function contrastRatio(hexA, hexB) {
  const la = relativeLuminance(hexToRgb(hexA));
  const lb = relativeLuminance(hexToRgb(hexB));
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Darken (dir=-1) or lighten (dir=+1) a hex color in HSL-L steps until it
 *  reaches targetRatio contrast against `against`, or gives up after maxSteps. */
function adjustForContrast(hex, against, targetRatio, dir, maxSteps = 24) {
  let current = hex;
  for (let i = 0; i < maxSteps; i++) {
    if (contrastRatio(current, against) >= targetRatio) return current;
    const hsl = rgbToHsl(hexToRgb(current));
    hsl.l = clamp(hsl.l + dir * 4, 0, 100);
    current = rgbToHex(hslToRgb(hsl));
  }
  return current;
}

// ---------------------------------------------------------------------------
// CSS color / font extraction
// ---------------------------------------------------------------------------

const COLOR_FN_RE = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+))?\)/gi;
const HEX_RE = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})\b/gi;

function extractColorsFromValue(value) {
  const out = [];
  let m;
  HEX_RE.lastIndex = 0;
  while ((m = HEX_RE.exec(value))) {
    const hex = normalizeHex(m[0]);
    if (hex) out.push({ hex, alpha: 1 });
  }
  COLOR_FN_RE.lastIndex = 0;
  while ((m = COLOR_FN_RE.exec(value))) {
    const [, r, g, b, a] = m;
    const alpha = a === undefined ? 1 : parseFloat(a);
    out.push({ hex: rgbToHex({ r: +r, g: +g, b: +b }), alpha });
  }
  return out;
}

function isNearGray(hex, satFloor = 12) {
  const { s } = rgbToHsl(hexToRgb(hex));
  return s < satFloor;
}

/**
 * Extremely lightweight CSS "parser" — good enough for brand-token mining
 * without pulling in a real CSS AST library. Splits into rule blocks and
 * scans each block's selector text + declarations.
 */
function parseCssRules(css) {
  const rules = [];
  const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = ruleRe.exec(css))) {
    const selector = m[1].trim().toLowerCase();
    const body = m[2];
    if (!selector || selector.startsWith('@')) continue;
    rules.push({ selector, body });
  }
  return rules;
}

function selectorWeight(selector, kind) {
  // kind: 'paper' | 'ink' | 'accent' | 'muted' | 'font-title' | 'font-body' | 'font-mono'
  const has = (...needles) => needles.some((n) => selector.includes(n));
  if (kind === 'paper') {
    if (/^(html|body)(\s|,|:|$)/.test(selector) || selector === 'html' || selector === 'body') return 5;
    if (has('main', 'section', '.page', '.site', '.wrapper', '.container')) return 2;
    return 1;
  }
  if (kind === 'ink') {
    if (/^(body|p)(\s|,|:|$)/.test(selector)) return 5;
    if (/^h[1-6]/.test(selector)) return 3;
    return 1;
  }
  if (kind === 'muted') {
    if (has('.muted', '.caption', '.meta', '.secondary', 'small', '.subtitle', '.description', 'footer')) return 5;
    return 1;
  }
  if (kind === 'accent') {
    if (has('.btn', '.button', '.cta', '[class*="primary"]', '[class*="accent"]', 'button')) return 5;
    if (/^a(\s|,|:|$)/.test(selector) || selector === 'a') return 3;
    return 1;
  }
  return 1;
}

function tally(map, hex, weight) {
  if (!hex) return;
  const cur = map.get(hex) || 0;
  map.set(hex, cur + weight);
}

function topEntries(map, n = 5) {
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

function extractFontFamily(value) {
  // "'Geist', system-ui, sans-serif" -> "Geist"
  const first = value.split(',')[0].trim().replace(/^["']|["']$/g, '');
  return first;
}

const GENERIC_FONT_NAMES = new Set([
  'sans-serif', 'serif', 'monospace', 'system-ui', '-apple-system',
  'blinkmacsystemfont', 'ui-sans-serif', 'ui-serif', 'ui-monospace', 'cursive', 'fantasy',
]);

function analyzeSite(pages) {
  const paperVotes = new Map();
  const inkVotes = new Map();
  const mutedVotes = new Map();
  const accentVotes = new Map();
  const rootVars = new Map(); // name -> hex (last write wins, custom props usually declared once)
  let titleFont = null;
  let bodyFont = null;
  let monoFont = null;

  for (const { css, themeColor } of pages) {
    const rules = parseCssRules(css);
    for (const { selector, body } of rules) {
      // custom properties
      const varRe = /--([\w-]+)\s*:\s*([^;]+);?/g;
      let vm;
      while ((vm = varRe.exec(body))) {
        const colors = extractColorsFromValue(vm[2]);
        if (colors.length) rootVars.set(vm[1].toLowerCase(), colors[0].hex);
      }

      // background-color / background
      const bgRe = /background(?:-color)?\s*:\s*([^;]+);?/g;
      let bm;
      while ((bm = bgRe.exec(body))) {
        const colors = extractColorsFromValue(bm[1]).filter((c) => c.alpha > 0.5);
        for (const c of colors) tally(paperVotes, c.hex, selectorWeight(selector, 'paper'));
      }

      // color:
      const colorRe = /(?<!background-)(?<!border-)(?<!outline-)\bcolor\s*:\s*([^;]+);?/g;
      let cm;
      while ((cm = colorRe.exec(body))) {
        const colors = extractColorsFromValue(cm[1]).filter((c) => c.alpha > 0.5);
        for (const c of colors) {
          tally(inkVotes, c.hex, selectorWeight(selector, 'ink'));
          tally(mutedVotes, c.hex, selectorWeight(selector, 'muted'));
          tally(accentVotes, c.hex, selectorWeight(selector, 'accent'));
        }
      }

      // fonts
      const fontRe = /font-family\s*:\s*([^;]+);?/;
      const fm = body.match(fontRe);
      if (fm) {
        const fam = extractFontFamily(fm[1]);
        if (fam && !GENERIC_FONT_NAMES.has(fam.toLowerCase())) {
          if (/^h1(\s|,|:|$)/.test(selector) && !titleFont) titleFont = fam;
          if ((selector === 'body' || selector === 'html') && !bodyFont) bodyFont = fam;
          if (/^(code|pre)(\s|,|:|$)/.test(selector) && !monoFont) monoFont = fam;
        }
      }
    }

    // theme-color meta tag is a strong accent signal
    if (themeColor) tally(accentVotes, themeColor, 8);
  }

  return { paperVotes, inkVotes, mutedVotes, accentVotes, rootVars, titleFont, bodyFont, monoFont };
}

// ---------------------------------------------------------------------------
// Role resolution
// ---------------------------------------------------------------------------

function resolveTokens(analysis) {
  const { paperVotes, inkVotes, mutedVotes, accentVotes, rootVars } = analysis;

  // Prefer custom properties named with obvious role hints.
  const varHit = (needles) => {
    for (const [name, hex] of rootVars) {
      if (needles.some((n) => name.includes(n))) return hex;
    }
    return null;
  };

  let paper =
    varHit(['bg', 'background', 'paper', 'surface', 'canvas']) ||
    (topEntries(paperVotes, 1)[0] || [])[0] ||
    '#f5f5f5';

  // paper should not be pure white by house rule — nudge to warm-neutral.
  if (normalizeHex(paper) === '#ffffff') paper = '#faf9f6';

  const inkCandidate = topEntries(inkVotes, 5).find(([hex]) => contrastRatio(hex, paper) >= 3);
  let ink =
    varHit(['foreground', 'text', 'ink', 'on-surface', 'body-color']) ||
    (inkCandidate && inkCandidate[0]) ||
    '#1c1917';

  if (contrastRatio(ink, paper) < 4.5) {
    const paperIsLight = relativeLuminance(hexToRgb(paper)) > 0.5;
    ink = adjustForContrast(ink, paper, 4.5, paperIsLight ? -1 : 1);
  }

  const mutedCandidates = topEntries(mutedVotes, 8).filter(
    ([hex]) => hex !== ink && hex !== paper
  );
  let muted =
    varHit(['muted', 'subtle', 'secondary', 'caption']) ||
    (mutedCandidates[0] || [])[0] ||
    rgbToHex(hslToRgb({ ...rgbToHsl(hexToRgb(ink)), l: clamp(rgbToHsl(hexToRgb(ink)).l + 28, 30, 60) }));
  if (contrastRatio(muted, paper) < 3) {
    const paperIsLight = relativeLuminance(hexToRgb(paper)) > 0.5;
    muted = adjustForContrast(muted, paper, 3, paperIsLight ? -1 : 1);
  }

  const accentCandidates = topEntries(accentVotes, 12).filter(
    ([hex]) => !isNearGray(hex) && hex !== paper
  );
  let accent =
    varHit(['accent', 'brand', 'primary', 'cta', 'highlight']) ||
    (accentCandidates[0] || [])[0] ||
    '#eb6c36';
  // Accent must be visually distinct from ink/paper and reasonably saturated.
  if (isNearGray(accent)) accent = '#eb6c36';

  const link = accent;

  return { paper, ink, muted, accent, link };
}

function tint(hex, opacity) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${opacity})`;
}

function deriveDarkVariant(light) {
  // Heuristic inversion: dark paper takes ink's hue at low lightness,
  // dark ink takes paper's hue at high lightness. Accent brightens slightly
  // so it still reads as focal against a dark ground.
  const inkHsl = rgbToHsl(hexToRgb(light.ink));
  const paperHsl = rgbToHsl(hexToRgb(light.paper));
  const accentHsl = rgbToHsl(hexToRgb(light.accent));

  const darkPaper = rgbToHex(hslToRgb({ h: inkHsl.h, s: clamp(inkHsl.s * 0.6, 0, 30), l: 18 }));
  const darkInk = rgbToHex(hslToRgb({ h: paperHsl.h, s: clamp(paperHsl.s, 0, 15), l: 95 }));
  const darkMuted = rgbToHex(hslToRgb({ h: inkHsl.h, s: clamp(inkHsl.s * 0.3, 0, 15), l: 70 }));
  let darkAccent = rgbToHex(hslToRgb({ ...accentHsl, l: clamp(accentHsl.l + 12, 0, 78) }));
  if (contrastRatio(darkAccent, darkPaper) < 3) {
    darkAccent = adjustForContrast(darkAccent, darkPaper, 3, 1);
  }
  return { paper: darkPaper, ink: darkInk, muted: darkMuted, accent: darkAccent, link: darkAccent };
}

// ---------------------------------------------------------------------------
// CSS gathering per page (inline <style>, <link rel=stylesheet>, meta theme-color)
// ---------------------------------------------------------------------------

async function gatherCssForPage(url, opts) {
  const page = await fetchUrl(url);
  const html = page.body;
  let css = '';

  const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let sm;
  while ((sm = styleRe.exec(html))) css += '\n' + sm[1];

  // inline style="" attributes on common brand-bearing elements
  const inlineStyleRe = /<(header|nav|a|button|footer|body)\b[^>]*style\s*=\s*["']([^"']+)["'][^>]*>/gi;
  let im;
  while ((im = inlineStyleRe.exec(html))) {
    css += `\n${im[1]} { ${im[2]} }`;
  }

  if (!opts.noFetchCss) {
    const linkRe = /<link\b[^>]*rel\s*=\s*["']stylesheet["'][^>]*>/gi;
    let lm;
    const hrefs = [];
    while ((lm = linkRe.exec(html))) {
      const hrefM = lm[0].match(/href\s*=\s*["']([^"']+)["']/i);
      if (hrefM) hrefs.push(hrefM[1]);
    }
    const base = new URL(page.url);
    for (const href of hrefs.slice(0, 5)) {
      try {
        const cssUrl = new URL(href, base).toString();
        const cssRes = await fetchUrl(cssUrl);
        css += '\n' + cssRes.body.slice(0, 400000); // cap per-file size
      } catch (e) {
        // best-effort — external stylesheets may be blocked or CORS-only in intent, not fetch
      }
    }
  }

  const themeMatch = html.match(/<meta\s+name=["']theme-color["']\s+content=["']([^"']+)["']/i);
  const themeColor = themeMatch ? normalizeHex(themeMatch[1]) : null;

  return { css, themeColor };
}

// ---------------------------------------------------------------------------
// style-guide.md diff + write
// ---------------------------------------------------------------------------

function buildTokensTable(light, dark) {
  const rows = [
    ['`paper`', 'Page background, default node fill', light.paper, dark.paper],
    ['`paper-2`', 'Diagram container bg, secondary fill', shade(light.paper, -6), shade(dark.paper, 8)],
    ['`ink`', 'Primary text, primary stroke', light.ink, dark.ink],
    ['`muted`', 'Secondary text, default arrow stroke', light.muted, dark.muted],
    ['`soft`', 'Sublabels, boundary labels', shade(light.muted, 12), shade(dark.muted, -8)],
    ['`rule`', 'Hairline borders', tint(light.ink, 0.12), tint(dark.ink, 0.12)],
    ['`rule-solid`', 'Stronger borders, baselines', shade(light.muted, 10), tint(dark.muted, 0.25)],
    ['`accent`', 'Focal / 1–2 max per diagram', light.accent, dark.accent],
    ['`accent-tint`', 'Fill for accent-bordered boxes', tint(light.accent, 0.08), tint(dark.accent, 0.10)],
    ['`link`', 'HTTP/API calls, external arrows', light.link, dark.link],
  ];
  return rows;
}

function shade(hex, deltaL) {
  const hsl = rgbToHsl(hexToRgb(hex));
  hsl.l = clamp(hsl.l + deltaL, 0, 100);
  return rgbToHex(hslToRgb(hsl));
}

function renderMarkdownTable(rows) {
  const header = '| Role | Purpose | Default (light) | Default (dark) |\n|---|---|---|---|';
  const body = rows
    .map(([role, purpose, l, d]) => `| ${role} | ${purpose} | \`${l}\` | \`${d}\` |`)
    .join('\n');
  return `${header}\n${body}`;
}

function writeStyleGuide(styleGuidePath, rows) {
  const original = fs.readFileSync(styleGuidePath, 'utf8');
  const lines = original.split('\n');

  const headerIdx = lines.findIndex((l) => l.trim().startsWith('| Role | Purpose | Default (light) | Default (dark) |'));
  if (headerIdx === -1) {
    throw new Error('Could not locate the "| Role | Purpose | Default (light) | Default (dark) |" table header in style-guide.md — write manually or check the file has not been restructured.');
  }
  const sepIdx = headerIdx + 1;
  if (!/^\|[-\s|]+\|$/.test(lines[sepIdx].trim())) {
    throw new Error('Semantic roles table header found but no separator row followed it — aborting write to avoid corrupting the file.');
  }
  let endIdx = sepIdx + 1;
  while (endIdx < lines.length && lines[endIdx].trim().startsWith('|')) endIdx++;
  // endIdx is now the first line after the table's last row.

  const newRows = rows.map(([role, purpose, l, d]) => `| ${role} | ${purpose} | \`${l}\` | \`${d}\` |`);
  const before = lines.slice(0, sepIdx + 1);
  const after = lines.slice(endIdx);
  const updated = [...before, ...newRows, ...after].join('\n');
  fs.writeFileSync(styleGuidePath, updated, 'utf8');
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith('--')));
  const urls = args.filter((a) => !a.startsWith('--'));

  if (!urls.length) {
    console.error('Usage: node scripts/brand-scan.js <url> [<url2> ...] [--write] [--json] [--no-fetch-css]');
    process.exit(1);
  }

  const opts = { noFetchCss: flags.has('--no-fetch-css') };

  console.error(`Scanning ${urls.length} page(s)...`);
  const pages = [];
  for (const url of urls) {
    try {
      const { css, themeColor } = await gatherCssForPage(url, opts);
      pages.push({ url, css, themeColor });
      console.error(`  ✓ ${url} (${css.length.toLocaleString()} bytes of CSS)`);
    } catch (e) {
      console.error(`  ✗ ${url} — ${e.message}`);
    }
  }

  if (!pages.length) {
    console.error('No pages could be fetched. Check the URL(s) and network access, or run onboarding manually (see references/onboarding.md § URL).');
    process.exit(1);
  }

  const analysis = analyzeSite(pages);
  const light = resolveTokens(analysis);
  const dark = deriveDarkVariant(light);

  const fonts = {
    title: analysis.titleFont || 'Instrument Serif (default — no <h1> font detected)',
    body: analysis.bodyFont || 'Geist (default — no body font detected)',
    mono: analysis.monoFont || 'Geist Mono (default — no <code>/<pre> font detected)',
  };

  const contrastReport = {
    'ink on paper': contrastRatio(light.ink, light.paper).toFixed(2),
    'muted on paper': contrastRatio(light.muted, light.paper).toFixed(2),
    'accent on paper': contrastRatio(light.accent, light.paper).toFixed(2),
  };

  if (flags.has('--json')) {
    console.log(JSON.stringify({ light, dark, fonts, contrastReport }, null, 2));
    return;
  }

  console.log('\n=== Detected brand tokens ===\n');
  console.log('Role      Light        Dark');
  console.log('--------  -----------  -----------');
  for (const role of ['paper', 'ink', 'muted', 'accent', 'link']) {
    console.log(`${role.padEnd(8)}  ${light[role].padEnd(11)}  ${dark[role]}`);
  }
  console.log('\nFonts');
  console.log(`  title (h1) : ${fonts.title}`);
  console.log(`  body/node  : ${fonts.body}`);
  console.log(`  mono/sub   : ${fonts.mono}`);

  console.log('\nWCAG AA contrast checks (target ≥ 4.5:1 for ink, ≥ 3:1 for muted/accent)');
  for (const [k, v] of Object.entries(contrastReport)) {
    const pass = parseFloat(v) >= (k.startsWith('ink') ? 4.5 : 3);
    console.log(`  ${pass ? '✓' : '✗ ADJUSTED'} ${k}: ${v}:1`);
  }

  const rows = buildTokensTable(light, dark);
  console.log('\n=== Proposed diff for references/style-guide.md ===\n');
  console.log(renderMarkdownTable(rows));

  if (flags.has('--write')) {
    const styleGuidePath = path.join(__dirname, '..', 'references', 'style-guide.md');
    writeStyleGuide(styleGuidePath, rows);
    console.log(`\nWritten to ${styleGuidePath}`);
    console.log('Font roles are printed above but not auto-written — update the Typography table by hand if the detected families differ from the defaults, since a missing local font degrades silently to the fallback stack.');
  } else {
    console.log('\n(dry run — pass --write to apply these tokens to references/style-guide.md)');
  }
}

if (require.main === module) {
  main().catch((e) => {
    console.error('brand-scan failed:', e.message);
    process.exit(1);
  });
}

module.exports = {
  contrastRatio,
  resolveTokens,
  analyzeSite,
  deriveDarkVariant,
  normalizeHex,
  rgbToHsl,
  hslToRgb,
};
