// Small SVG helpers + pixel sprite loader. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const r1 = (n) => (Math.round(n * 10) / 10).toString();
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const FONT = {
  mono: "ui-monospace,'SF Mono',SFMono-Regular,Menlo,Consolas,'Liberation Mono','DejaVu Sans Mono',monospace",
  sans: "-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,Roboto,'Helvetica Neue',Arial,sans-serif",
  win: "Tahoma,'MS Sans Serif',Verdana,'Segoe UI',Geneva,sans-serif",
  fun: "'Comic Sans MS','Comic Sans','Chalkboard SE','Comic Neue',cursive,sans-serif",
  page: "'Times New Roman',Times,serif",
  hand: "'Architects Daughter','Segoe Print','Bradley Hand','Comic Sans MS','Chalkboard SE',cursive",
};

/** Greedy word wrap on a character budget. */
export function wrap(text, max) {
  const out = [];
  let line = '';
  for (const w of text.split(/\s+/)) {
    if (line && (line + ' ' + w).length > max) { out.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) out.push(line);
  return out;
}

export function lines(arr, x, y, lh, attrs = '') {
  return arr.map((l, i) => `<text x="${x}" y="${y + i * lh}" ${attrs}>${esc(l)}</text>`).join('');
}

// ---------------------------------------------------------------- sprites
const cache = new Map();
function grid(name) {
  if (cache.has(name)) return cache.get(name);
  const src = fs.readFileSync(path.join(ROOT, 'brand', name + '.svg'), 'utf8');
  const vb = src.match(/viewBox="0 0 (\d+) (\d+)"/);
  const px = new Map();
  for (const m of src.matchAll(/<rect(?: class="[^"]*")? x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"(?: fill="(#[0-9a-fA-F]+)")?\/>/g)) {
    const [, x, y, w, h, c] = m;
    if (!c) continue;
    for (let j = 0; j < +h; j++) for (let i = 0; i < +w; i++) px.set(`${+x + i},${+y + j}`, c.toLowerCase());
  }
  const g = { px, src, w: +vb[1], h: +vb[2] };
  cache.set(name, g);
  return g;
}

/** Merge a pixel map into one <path> per colour (horizontal runs). */
function pxPaths(px) {
  const by = new Map();
  const keys = [...px.keys()].map((k) => k.split(',').map(Number)).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  let run = null;
  const flush = () => {
    if (!run) return;
    if (!by.has(run.c)) by.set(run.c, '');
    by.set(run.c, by.get(run.c) + `M${run.x} ${run.y}h${run.w}v1h-${run.w}z`);
    run = null;
  };
  for (const [x, y] of keys) {
    const c = px.get(`${x},${y}`);
    if (run && run.c === c && run.y === y && run.x + run.w === x) run.w++;
    else { flush(); run = { c, x, y, w: 1 }; }
  }
  flush();
  return [...by].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('');
}

const INK = '#12120f';
/**
 * Blip, on his 24x24 grid, with the blink ritual: the face switches off for
 * one frame every 1.06 s and he is a plain cursor again.
 */
export function blip(theme, x, y, scale, { blink = true, flip = false } = {}) {
  const g = grid('blip-' + theme);
  const face = new Map();
  for (let yy = 11; yy <= 16; yy++) {
    const base = g.px.get(`8,${yy % 2 ? 17 : 18}`);
    for (let xx = 8; xx <= 14; xx++) {
      const c = g.px.get(`${xx},${yy}`);
      if (c !== base) face.set(`${xx},${yy}`, base);
    }
  }
  const t = flip ? `translate(${x + 24 * scale},${y}) scale(${-scale},${scale})` : `translate(${x},${y}) scale(${scale})`;
  return `<g transform="${t}" shape-rendering="crispEdges">${pxPaths(g.px)}${blink ? `<g class="bk">${pxPaths(face)}</g>` : ''}</g>`;
}
export const BLINK_CSS = `.bk{opacity:0;animation:bk 1.06s step-end infinite}@keyframes bk{0%{opacity:0}88%{opacity:1}100%{opacity:1}}`;

/** Blip on his board (brand pose): 96x96 box. */
export function blipSkate(x, y, scale) {
  const g = grid('blip-skate');
  return `<g transform="translate(${x},${y}) scale(${scale})"><g transform="rotate(-6 48 70)"><g transform="translate(16,4) scale(2.7)" shape-rendering="crispEdges">${pxPaths(g.px)}</g><path d="M14 68 Q20 78 30 78 L66 78 Q76 78 82 68" stroke="#ffb000" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="34" cy="89" r="6" fill="#ff3333"/><circle cx="62" cy="89" r="6" fill="#ff3333"/></g></g>`;
}

/** Any other pixel sprite (cathode, coffee). */
export function sprite(name, x, y, scale) {
  const g = grid(name);
  return `<g transform="translate(${x},${y}) scale(${scale})" shape-rendering="crispEdges">${pxPaths(g.px)}</g>`;
}

/** A file of brand/ as a data: URI (the SVGs cannot load anything external). */
export function dataUri(rel, mime = 'image/jpeg') {
  return `data:${mime};base64,${fs.readFileSync(path.join(ROOT, 'brand', rel)).toString('base64')}`;
}

/** Heartbit: pixel heart with the blinking green bit. 70x60 box. */
export function heartbit(x, y, scale) {
  const rows = [[1, 2, 4, 5], [0, 1, 2, 3, 4, 6], [0, 1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5], [2, 3, 4], [3]];
  let d = '';
  rows.forEach((r, j) => r.forEach((i) => { d += `M${i} ${j}h1v1h-1z`; }));
  return `<g transform="translate(${x},${y}) scale(${scale})" shape-rendering="crispEdges"><path fill="#ff3333" d="${d}"/><rect class="bit" x="5" y="1" width="1" height="1" fill="#33ff00"/></g>`;
}
export const BIT_CSS = `.bit{animation:bit 1.06s step-end infinite}@keyframes bit{0%{opacity:1}50%{opacity:0}100%{opacity:0}}`;

export const REDUCED = `@media (prefers-reduced-motion:reduce){*{animation:none!important}.mo{display:none}.st{display:inline}}`;
export const BASE_CSS = `.st{display:none}`;

export function svgDoc({ w, h, label, css = '', defs = '', body, font = FONT.sans }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" font-family="${font}"><title>${esc(label)}</title><style>${BASE_CSS}${css}${REDUCED}</style><defs>${defs}</defs>${body}</svg>\n`;
}
