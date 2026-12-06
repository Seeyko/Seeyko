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
/** Blip's silhouette as one open path (for a dashed construction outline), same placement as blip(). */
export function blipOutline(x, y, scale, theme = 'default') {
  const { px } = grid('blip-' + theme), has = (i, j) => px.has(`${i},${j}`);
  const runs = (edges) => { // edges: "line,pos" -> merged runs along pos
    const by = new Map();
    for (const [l, p] of edges) { if (!by.has(l)) by.set(l, []); by.get(l).push(p); }
    const out = [];
    for (const [l, ps] of by) { ps.sort((a, b) => a - b); let a = ps[0], n = 1; for (let i = 1; i <= ps.length; i++) { if (ps[i] === a + n) n++; else { out.push([l, a, n]); a = ps[i]; n = 1; } } }
    return out;
  };
  const hz = [], vt = [];
  for (const k of px.keys()) {
    const [i, j] = k.split(',').map(Number);
    if (!has(i, j - 1)) hz.push([j, i]); if (!has(i, j + 1)) hz.push([j + 1, i]);
    if (!has(i - 1, j)) vt.push([i, j]); if (!has(i + 1, j)) vt.push([i + 1, j]);
  }
  const X = (v) => r1(x + v * scale), Y = (v) => r1(y + v * scale);
  return runs(hz).map(([j, i, n]) => `M${X(i)} ${Y(j)}h${r1(n * scale)}`).join('') + runs(vt).map(([i, j, n]) => `M${X(i)} ${Y(j)}v${r1(n * scale)}`).join('');
}
export const BLINK_CSS = `.bk{opacity:0;animation:bk 1.06s step-end infinite}@keyframes bk{0%{opacity:0}88%{opacity:1}100%{opacity:1}}`;

/** Blip on his board (brand pose): 96x96 box. */
export function blipSkate(x, y, scale) {
  const g = grid('blip-skate');
  return `<g transform="translate(${x},${y}) scale(${scale})"><g transform="rotate(-6 48 70)"><g transform="translate(16,4) scale(2.7)" shape-rendering="crispEdges">${pxPaths(g.px)}</g><path d="M14 68 Q20 78 30 78 L66 78 Q76 78 82 68" stroke="#ffb000" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="34" cy="89" r="6" fill="#ff3333"/><circle cx="62" cy="89" r="6" fill="#ff3333"/></g></g>`;
}

/** Any other pixel sprite of brand/. */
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

// ---------------------------------------------------------------- Cathode
export const FACE = { default: '#7fd8cc', terminal: '#33ff00', blueprint: '#00ffff', retro90s: '#ff00ff' };
const FACE_PX = 'M8 10h1v2h-1zM13 10h1v2h-1zM8 13h1v1h-1zM13 13h1v1h-1zM9 14h4v1h-4z';
const SNOW = ['M7 9h1v1h-1zM10 9h2v1h-2zM13 10h1v1h-1zM8 11h2v1h-2zM12 12h2v1h-2zM7 13h1v1h-1zM10 13h1v1h-1zM9 14h1v1h-1zM13 14h1v1h-1zM11 11h1v1h-1z',
  'M8 9h2v1h-2zM13 9h1v1h-1zM7 10h1v1h-1zM11 10h1v1h-1zM10 12h2v1h-2zM14 11h1v1h-1zM8 13h1v1h-1zM12 13h2v1h-2zM7 14h1v1h-1zM10 14h1v1h-1z'];
/**
 * Cathode, the CRT on legs (24x24 grid, feet end on row 22). His screen-face
 * takes the theme colour. `face` is a colour, or a class that animates `fill`.
 * `screen`: class put on the screen group (for the channel zap), `snow`: idle static.
 */
export function cathode(x, y, scale, { face = FACE.default, faceClass = '', screen = '', snow = false, flip = false } = {}) {
  const g = grid('cathode');
  const body = new Map(g.px);
  for (const [k, c] of body) if (c === '#33ff00') body.set(k, k.split(',')[1] % 2 ? '#181815' : '#0d0d0c');
  const t = flip ? `translate(${x + 24 * scale},${y}) scale(${-scale},${scale})` : `translate(${x},${y}) scale(${scale})`;
  const sn = snow ? `<g class="snw"><rect x="7" y="9" width="8" height="6" fill="#181815"/><path fill="#e8e8e8" d="${SNOW[0]}"/><path class="snw2" fill="#9a9a9a" d="${SNOW[1]}"/></g>` : '';
  return `<g transform="${t}" shape-rendering="crispEdges">${pxPaths(body)}<g${screen ? ` class="${screen}"` : ''} style="transform-origin:11px 12px"><g${faceClass ? ` class="${faceClass}"` : ''} fill="${face}"><rect x="7" y="9" width="8" height="6" fill-opacity=".2"/><path d="${FACE_PX}"/></g>${sn}<rect class="zfl" x="7" y="9" width="8" height="6" fill="#fff" opacity="0"/></g></g>`;
}
/** Idle static on Cathode's screen: 3 % of a 9 s cycle. */
export const SNOW_CSS = `.snw{opacity:0;animation:snw 9s step-end infinite}@keyframes snw{0%{opacity:0}95%{opacity:1}98%{opacity:0}}.snw2{animation:snw2 .12s step-end infinite}@keyframes snw2{0%{opacity:1}50%{opacity:0}}`;
