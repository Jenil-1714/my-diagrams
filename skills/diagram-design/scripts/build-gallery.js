#!/usr/bin/env node
/**
 * build-gallery.js — regenerates assets/index.html by scanning assets/ for
 * example-<type>.html / -dark.html / -full.html files.
 *
 * The reference this skill was adapted from ships a hand-maintained gallery —
 * every new diagram type means manually adding a <button> tab and hoping
 * nobody forgets. This script makes the gallery a build artifact instead:
 * drop new example-<type>*.html files in assets/, rerun this script, and the
 * gallery is never stale. Safe to run any time; it only touches index.html.
 *
 * Usage: node scripts/build-gallery.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ASSETS_DIR = path.join(__dirname, '..', 'assets');
const OUT_FILE = path.join(ASSETS_DIR, 'index.html');

// Preferred display order + friendly labels for the types this package ships.
// Anything found on disk that isn't listed here still renders — it gets a
// title-cased fallback label and is appended after the known set.
const KNOWN_LABELS = {
  'architecture': 'Architecture',
  'flowchart': 'Flowchart',
  'sequence': 'Sequence',
  'state': 'State machine',
  'er': 'ER / data model',
  'timeline': 'Timeline',
  'swimlane': 'Swimlane',
  'quadrant': 'Quadrant',
  'nested': 'Nested',
  'tree': 'Tree',
  'layers': 'Layer stack',
  'venn': 'Venn',
  'pyramid': 'Pyramid',
  'consultant-matrix': 'Consultant matrix',
};
const PREFERRED_ORDER = Object.keys(KNOWN_LABELS);

function titleCase(slug) {
  return slug
    .split('-')
    .map((w) => (w.length ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

function discoverTypes() {
  const files = fs.readdirSync(ASSETS_DIR).filter((f) => f.startsWith('example-') && f.endsWith('.html'));
  const byType = new Map(); // type -> { light, dark, full }

  for (const file of files) {
    const stem = file.slice('example-'.length, -'.html'.length);
    let type, variant;
    if (stem.endsWith('-dark')) {
      type = stem.slice(0, -'-dark'.length);
      variant = 'dark';
    } else if (stem.endsWith('-full')) {
      type = stem.slice(0, -'-full'.length);
      variant = 'full';
    } else {
      type = stem;
      variant = 'light';
    }
    if (!byType.has(type)) byType.set(type, {});
    byType.get(type)[variant] = file;
  }

  const known = PREFERRED_ORDER.filter((t) => byType.has(t));
  const unknown = [...byType.keys()].filter((t) => !PREFERRED_ORDER.includes(t)).sort();
  const ordered = [...known, ...unknown];

  return ordered.map((type, i) => ({
    type,
    label: KNOWN_LABELS[type] || titleCase(type),
    index: i + 1,
    variants: byType.get(type),
  }));
}

function renderTypeTab(entry) {
  const num = String(entry.index).padStart(2, '0');
  return `        <button class="tab${entry.index === 1 ? ' active' : ''}" data-type="${entry.type}">
          <span class="eyebrow">${num}</span>${entry.label}
        </button>`;
}

function render(entries) {
  const firstType = entries[0] ? entries[0].type : 'architecture';
  const typeTabs = entries.map(renderTypeTab).join('\n');
  const totalTypes = entries.length;
  const missingNote = entries
    .filter((e) => !(e.variants.light && e.variants.dark && e.variants.full))
    .map((e) => e.type);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Diagram Design · Gallery</title>
    <link
      href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500;600&display=swap"
      rel="stylesheet"
    />
    <style>
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
      :root {
        --paper: #f5f5f5;
        --paper-2: #ececec;
        --ink: #2d3142;
        --muted: #4f5d75;
        --soft: #7a8399;
        --rule: rgba(45,49,66,0.12);
        --rule-strong: rgba(45,49,66,0.25);
        --accent: #eb6c36;
        --sans: 'Geist', system-ui, sans-serif;
        --serif: 'Instrument Serif', serif;
        --mono: 'Geist Mono', ui-monospace, monospace;
      }
      html, body { height: 100%; }
      body {
        font-family: var(--sans);
        background: var(--paper);
        color: var(--ink);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .topbar { padding: 1rem 1.25rem 0.625rem; border-bottom: 1px solid var(--rule); flex: 0 0 auto; }
      .title-row { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 0.75rem; gap: 1rem; flex-wrap: wrap; }
      .title-row h1 { font-family: var(--serif); font-size: 1.5rem; font-weight: 400; letter-spacing: -0.01em; line-height: 1; }
      .title-row .meta { font-family: var(--mono); font-size: 0.66rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--muted); margin-left: 0.5rem; }
      .title-row .open-raw {
        font-family: var(--mono); font-size: 0.66rem; letter-spacing: 0.06em; color: var(--muted);
        text-decoration: none; padding: 0.3rem 0.625rem; border: 1px solid var(--rule); border-radius: 4px;
        transition: color 0.15s, border-color 0.15s;
      }
      .open-raw:hover { color: var(--accent); border-color: var(--accent); }
      .tabs { display: flex; flex-wrap: wrap; gap: 0.375rem; margin-bottom: 0.5rem; }
      .tabs.variants { margin-bottom: 0; padding-top: 0.5rem; border-top: 1px solid var(--rule); }
      .tab {
        font-family: var(--sans); font-size: 0.8125rem; font-weight: 500; padding: 0.375rem 0.75rem;
        background: transparent; color: var(--muted); border: 1px solid var(--rule); border-radius: 4px;
        cursor: pointer; transition: all 0.12s; letter-spacing: -0.005em;
      }
      .tab:hover { color: var(--ink); border-color: var(--rule-strong); }
      .tab.active { background: var(--ink); color: var(--paper); border-color: var(--ink); }
      .tab .eyebrow { display: inline-block; margin-right: 0.25rem; font-family: var(--mono); font-size: 0.56rem; letter-spacing: 0.12em; text-transform: uppercase; color: inherit; opacity: 0.5; }
      main { flex: 1 1 auto; position: relative; background: var(--paper-2); overflow: hidden; }
      iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; background: var(--paper); display: block; }
      .empty-note { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: var(--mono); font-size: 0.8rem; color: var(--soft); text-align: center; padding: 2rem; }
    </style>
  </head>
  <body>
    <header class="topbar">
      <div class="title-row">
        <h1>Diagram Design<span class="meta">· gallery · ${totalTypes} types</span></h1>
        <div style="display:flex; gap:0.5rem;">
          <a class="open-raw" id="open-raw" href="#" target="_blank" rel="noopener">open in new tab ↗</a>
        </div>
      </div>

      <div class="tabs" id="type-tabs" role="tablist" aria-label="Diagram type">
${typeTabs}
      </div>

      <div class="tabs variants" id="variant-tabs" role="tablist" aria-label="Variant">
        <button class="tab active" data-variant="">Minimal light</button>
        <button class="tab" data-variant="-dark">Minimal dark</button>
        <button class="tab" data-variant="-full">Full editorial</button>
      </div>
    </header>

    <main>
      <iframe id="preview" src="example-${firstType}.html" title="Preview"></iframe>
    </main>

    <script>
      const state = { type: '${firstType}', variant: '' };
      const iframe = document.getElementById('preview');
      const openRaw = document.getElementById('open-raw');

      function update() {
        const src = \`example-\${state.type}\${state.variant}.html\`;
        iframe.src = src;
        openRaw.href = src;
      }

      function bindTabs(containerId, key) {
        const container = document.getElementById(containerId);
        container.addEventListener('click', (e) => {
          const btn = e.target.closest('.tab');
          if (!btn) return;
          container.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
          btn.classList.add('active');
          state[key] = btn.dataset[key];
          update();
        });
      }

      bindTabs('type-tabs', 'type');
      bindTabs('variant-tabs', 'variant');
      update();
    </script>
  </body>
</html>
`;
}

function main() {
  const entries = discoverTypes();
  if (!entries.length) {
    console.error('No example-*.html files found in assets/ — nothing to build.');
    process.exit(1);
  }
  const html = render(entries);
  fs.writeFileSync(OUT_FILE, html, 'utf8');
  console.log(`Built ${OUT_FILE} — ${entries.length} type(s):`);
  for (const e of entries) {
    const have = ['light', 'dark', 'full'].filter((v) => e.variants[v]);
    const missing = ['light', 'dark', 'full'].filter((v) => !e.variants[v]);
    console.log(`  ${String(e.index).padStart(2, '0')}. ${e.label.padEnd(20)} ${have.length}/3 variants${missing.length ? '  (missing: ' + missing.join(', ') + ')' : ''}`);
  }
}

if (require.main === module) main();

module.exports = { discoverTypes, render };
