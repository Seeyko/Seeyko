// Hero: the site's theme switcher, alive. On page load a lone Blip splits into
// a swarm of cursors that draws the paper (default) theme, then fuses back.
// After that the four themes cycle; Cathode zaps his screen and the scene follows.
import { FONT, FACE, esc, r1, blip, sprite, cathode, svgDoc, BLINK_CSS } from './lib/svg.mjs';
import { builder } from './lib/build.mjs';
import * as T3 from './lib/three.mjs';

const ALL = ['default', 'terminal', 'blueprint', 'retro90s']; // the site's switcher order; paper first
const SEGS = [5.0, 4.4, 4.4, 4.4]; // seconds on screen, per theme
const D = 3.3;      // the theme cycle starts this long after page load (paper is being drawn until then)
const INTRO = 5.6;  // length of the one-shot build
const ZIN = 0.30, ZMID = 0.16; // a scene collapses ZIN before the boundary, the next one is fully open on it

export function hero(cfg, { variant = 'dark', narrow = false } = {}) {
  const order = ALL;
  const TT = SEGS.reduce((a, b) => a + b, 0);
  const START = SEGS.map((_, i) => SEGS.slice(0, i).reduce((a, b) => a + b, 0));
  const L = narrow
    ? { n: true, W: 480, H: 430, tx: 30, ty: 104, name: 36, ox: 356, oy: 284, os: 76, bx: 26, by: 290, kx: 166, ky: 316 }
    : { n: false, W: 900, H: 380, tx: 62, ty: 150, name: 52, ox: 676, oy: 176, os: 112, bx: 462, by: 238, kx: 800, ky: 264 };
  const { W, H } = L;
  const pct = (s) => +((Math.min(TT, Math.max(0, s)) / TT) * 100).toFixed(3) + '%';
  const CYC = `${TT}s linear ${D}s infinite backwards`;
  let css = '';
  let uid = 0;
  let off = 0; // start of the scene being written, in cycle time
  // scene-synced helpers (time in seconds since the scene appeared)
  const show = (t) => { const c = 'r' + uid++; css += `.${c}{animation:${c} ${TT}s step-end ${D}s infinite backwards}@keyframes ${c}{0%{opacity:0}${pct(off + t)}{opacity:1}100%{opacity:1}}`; return c; };
  const draw = (t0, t1) => { const c = 'd' + uid++; css += `.${c}{stroke-dasharray:1;stroke-dashoffset:0;animation:${c} ${CYC}}@keyframes ${c}{0%{stroke-dashoffset:1}${pct(off + t0)}{stroke-dashoffset:1}${pct(off + t1)}{stroke-dashoffset:0}100%{stroke-dashoffset:0}}`; return c; };
  const typed = (str, t0, dt = 0.09) => [...str].map((ch, i) => `<tspan class="${show(t0 + i * dt)}">${esc(ch)}</tspan>`).join('');
  const B = builder({ end: INTRO, id: 'h', scale: L.n ? 1.5 : 2 });

  const C = cfg.me;
  const specs = C.specs; // [[label, value], ...]
  const url = (t) => `${C.site}/?theme=${t}`;
  const pips = (theme, x, y, on, off, sz = 7) => ALL.map((t, i) => `<rect x="${x + i * (sz + 5)}" y="${y}" width="${sz}" height="${sz}" ${t === theme ? `fill="${on}"` : `fill="none" stroke="${off}"`}/>`).join('');
  const defs = [];

  // ------------------------------------------------------------ terminal
  const terminal = () => {
    const g = '#33ff00', dim = '#25b000', amber = '#ffb000';
    defs.push(`<radialGradient id="tv" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#0f1f0c"/><stop offset=".6" stop-color="#0a0a0a"/><stop offset="1" stop-color="#030303"/></radialGradient>`,
      `<pattern id="scan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".38"/></pattern>`,
      `<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
      `<radialGradient id="tg"><stop offset="0" stop-color="${g}" stop-opacity=".22"/><stop offset="1" stop-color="${g}" stop-opacity="0"/></radialGradient>`);
    const mesh = T3.torus(14, 7);
    const K = T3.keys(mesh, { cx: L.ox, cy: L.oy, s: L.os, D: 3.4, N: 24, rot: (t) => T3.compose(T3.Rx(0.95), T3.Rz(0.35), T3.Ry(t * T3.TAU)) });
    const fs = L.n ? 12 : 13.5, y0 = L.ty + (L.n ? 62 : 74), lh = L.n ? 19 : 22;
    const rows = specs.map(([k, v], i) => `<text class="${show(1.0 + i * 0.28)}" x="${L.tx}" y="${y0 + i * lh}" font-size="${fs}"><tspan fill="${dim}">&gt; ${esc(k)}</tspan><tspan x="${L.tx + fs * 0.6 * 16}" fill="${g}" font-weight="700">${esc(v)}</tspan>${i === specs.length - 1 ? `<tspan class="cur" fill="${g}"> ▮</tspan>` : ''}</text>`).join('');
    css += `.cur{animation:cur 1.06s step-end infinite}@keyframes cur{0%{opacity:1}50%{opacity:0}100%{opacity:0}}@keyframes flick{0%,100%{opacity:1}48%{opacity:1}50%{opacity:.86}52%{opacity:1}}.flick{animation:flick 3.1s linear infinite}`;
    return `<rect width="${W}" height="${H}" fill="url(#tv)"/>
<g font-family="${FONT.mono}" class="flick">
<text x="${L.tx}" y="${L.ty - (L.n ? 50 : 62)}" font-size="${fs}"><tspan fill="${amber}">tom@andrieu</tspan><tspan fill="${dim}">:~$ </tspan><tspan fill="#d8ffcc">${typed('whoami', 0.25)}</tspan></text>
<g class="${show(0.95)}"><text x="${L.tx}" y="${L.ty}" font-size="${L.name}" font-weight="700" fill="${g}" letter-spacing="2" filter="url(#glow)">${esc(C.name.toUpperCase())}</text>
<text x="${L.tx}" y="${L.ty + (L.n ? 26 : 32)}" font-size="${L.n ? 13.5 : 16}" fill="#d8ffcc">${esc(C.title)}</text></g>
${rows}
<g filter="url(#glow)">${T3.wire(mesh, K, { dur: 11, stroke: g, width: 1.25, far: 0.14 })}</g>
<ellipse cx="${L.bx + 48}" cy="${L.by + 88}" rx="64" ry="20" fill="url(#tg)"/>
${blip('terminal', L.bx, L.by, 4)}
<rect x="0" y="${H - 26}" width="${W}" height="26" fill="#0d1a0b"/><rect x="0" y="${H - 26}" width="${W}" height="1" fill="#1f521f"/>
<text x="${L.tx}" y="${H - 9}" font-size="11.5" fill="${dim}">${esc(url('terminal'))}</text>
${pips('terminal', W - L.tx - 43, H - 17, g, '#1f521f')}
</g>
<rect width="${W}" height="${H}" fill="url(#scan)"/>`;
  };

  // ----------------------------------------------------------- blueprint
  const blueprint = () => {
    const cy = '#00ffff', red = '#ff6b6b', yel = '#ffd700';
    defs.push(`<pattern id="bg1" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width=".6"/></pattern>`,
      `<pattern id="bg2" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width=".8"/></pattern>`);
    const mesh = T3.cursorPrism();
    const K = T3.keys(mesh, { cx: L.ox, cy: L.oy - 4, s: L.os * 0.86, D: 4.2, N: 24, rot: T3.spinY(0.3, 0) });
    const nameW = L.name * 0.6 * C.name.length + 3 * (C.name.length - 1) * (L.n ? 0.6 : 1);
    const fs = L.n ? 11.5 : 12.5, y0 = L.ty + (L.n ? 78 : 92), lh = L.n ? 19 : 21;
    const dimY = L.ty + 16;
    const r = L.os * 0.98, ox = L.ox, oy = L.oy - 4;
    const rows = specs.map(([k, v], i) => `<text x="${L.tx}" y="${y0 + i * lh}" font-size="${fs}"><tspan fill="${cy}" fill-opacity=".8">${esc(k.toUpperCase())}</tspan><tspan x="${r1(L.tx + 15 * fs * 0.6)}" fill="#fff">${esc(v)}</tspan></text>`).join('');
    const lastY = y0 + (specs.length - 1) * lh, vx = L.tx + 15 * fs * 0.6, vw = specs[specs.length - 1][1].length * fs * 0.6;
    return `<rect width="${W}" height="${H}" fill="#003366"/><rect width="${W}" height="${H}" fill="url(#bg1)"/><rect width="${W}" height="${H}" fill="url(#bg2)"/>
<rect x="12" y="12" width="${W - 24}" height="${H - 24}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>
<g font-family="${FONT.mono}">
<text x="${L.tx}" y="${L.ty - (L.n ? 46 : 58)}" font-size="${fs - 1}" fill="${cy}" letter-spacing="2">FIG. 1 · ${esc(C.hello)}</text>
<text x="${L.tx}" y="${L.ty}" font-size="${L.name - 4}" font-weight="700" fill="#fff" textLength="${r1(nameW)}" lengthAdjust="spacing">${esc(C.name.toUpperCase())}</text>
<g stroke="${yel}" stroke-width="1" fill="none"><path class="${draw(0.4, 1.3)}" pathLength="1" d="M${L.tx} ${dimY}H${L.tx + nameW}"/><path d="M${L.tx} ${dimY - 6}v12M${L.tx + nameW} ${dimY - 6}v12M${L.tx + 7} ${dimY - 3}l-7 3 7 3M${L.tx + nameW - 7} ${dimY - 3}l7 3-7 3"/></g>
<text class="${show(1.2)}" x="${L.tx + nameW / 2}" y="${dimY + 17}" font-size="${fs - 1}" fill="${yel}" text-anchor="middle">${esc(specs[1][1])}</text>
<text x="${L.tx}" y="${L.ty + (L.n ? 54 : 62)}" font-size="${L.n ? 12 : 14.5}" fill="#fff" fill-opacity=".92">${esc(C.title)}</text>
${rows}
<path class="${draw(1.6, 2.5)}" pathLength="1" d="M${r1(vx - 9)} ${lastY - 3}c-3 -14 ${r1(vw + 22)} -17 ${r1(vw + 20)} -1c-1 14 ${r1(-vw - 14)} 15 ${r1(-vw - 21)} 3c-1 -6 4 -11 12 -12" fill="none" stroke="${red}" stroke-width="1.7" stroke-linecap="round"/>
<g stroke="${cy}" stroke-opacity=".5" stroke-width=".8" stroke-dasharray="14 4 2 4" fill="none"><path d="M${ox - r - 22} ${oy}H${ox + r + 22}M${ox} ${oy - r - 26}V${oy + r + 26}"/></g>
${T3.hiddenLine(mesh, K, { dur: 12, stroke: '#fff', width: 1.6, dash: '5 4', hidden: 0.55 })}
<g stroke="${yel}" stroke-width="1" fill="none"><path class="${draw(0.8, 1.8)}" pathLength="1" d="M${r1(ox + r + 12)} ${r1(oy - r * 0.86)}V${r1(oy + r * 0.86)}"/><path d="M${r1(ox + r + 6)} ${r1(oy - r * 0.86)}h12M${r1(ox + r + 6)} ${r1(oy + r * 0.86)}h12"/></g>
<text x="${r1(ox + r + 20)}" y="${oy + 4}" font-size="${fs - 1}" fill="${yel}">24</text>
${L.n ? '' : `<text x="${ox}" y="${r1(oy + r + 22)}" font-size="${fs - 1.5}" fill="${cy}" fill-opacity=".8" text-anchor="middle">BLIP · 24×24 GRID</text>`}
${blip('blueprint', L.bx, L.by, 4)}
<path d="M${L.bx - 6} ${L.by + 92.5}h108" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>
<g><rect x="${W - 12 - (L.n ? 250 : 292)}" y="${H - 12 - 30}" width="${L.n ? 250 : 292}" height="30" fill="#002244" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>
<text x="${W - 22}" y="${H - 23}" font-size="11" fill="#fff" text-anchor="end">${esc(url('blueprint'))}</text></g>
${pips('blueprint', L.tx, H - 32, cy, 'rgba(255,255,255,.5)')}
</g>`;
  };

  // ------------------------------------------------------------ retro90s
  const retro = () => {
    const bev = (x, y, w, h, up = true) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c0c0c0"/><path d="M${x} ${y + h}V${y}H${x + w}" fill="none" stroke="${up ? '#fff' : '#404040'}" stroke-width="2"/><path d="M${x + w} ${y}V${y + h}H${x}" fill="none" stroke="${up ? '#404040' : '#fff'}" stroke-width="2"/>`;
    const win = (x, y, w, h, title, inner) => `${bev(x, y, w, h)}<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="20" fill="url(#nav)"/><text x="${x + 10}" y="${y + 18.5}" font-family="${FONT.win}" font-size="12" font-weight="700" fill="#fff">${esc(title)}</text>${[0, 1, 2].map((i) => `${bev(x + w - 22 - i * 18, y + 6, 16, 16)}<text x="${x + w - 14 - i * 18}" y="${y + 18}" font-size="11" font-weight="700" text-anchor="middle" font-family="${FONT.win}">${['×', '□', '_'][i]}</text>`).join('')}${inner}`;
    defs.push(`<linearGradient id="nav"><stop offset="0" stop-color="#000080"/><stop offset="1" stop-color="#1084d0"/></linearGradient>`,
      `<pattern id="haz" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="24" height="24" fill="#ffd700"/><rect width="12" height="24" fill="#111"/></pattern>`,
      '');
    const mesh = T3.cube();
    const wx = L.tx - 30, wy = L.n ? 16 : 40, ww = L.n ? W - 2 * wx : 432, wh = L.n ? 232 : 256;
    const px = wx + 10, py = wy + 30, pw = ww - 20, ph = wh - 40;
    const bw = L.n ? 196 : 236, bh = L.n ? 172 : 252, bx3 = L.ox - bw / 2, by3 = L.n ? H - 38 - bh : 44;
    const ccx = bx3 + bw / 2, ccy = by3 + 28 + (bh - 36) / 2;
    const K = T3.keys(mesh, { cx: ccx, cy: ccy, s: L.os * (L.n ? 0.6 : 0.7), D: 3.6, N: 36, rot: T3.tumble(0.4) });
    const cols = ['#ff00ff', '#00ffff', '#ffff00'];
    const fcol = mesh.F.map((f) => cols[f.n.findIndex((c) => Math.abs(c) > 0.9)]);
    const mtext = specs.map(([k, v]) => `${k.toUpperCase()}: ${v}`).join('  ★  ') + '  ★  ';
    const mqy = py + ph - (L.n ? 58 : 74);
    const nameY = py + (L.n ? 56 : 78);
    css += `.mq{animation:mq 16s linear infinite}@keyframes mq{from{transform:translateX(0)}to{transform:translateX(-${L.n ? 520 : 560}px)}}.hz{animation:hz 1s linear infinite}@keyframes hz{to{transform:translateX(33.94px)}}.rb{animation:rb 2.4s step-end infinite}@keyframes rb{0%{fill:#ff00ff}25%{fill:#0000ff}50%{fill:#008080}75%{fill:#ff0000}}`;
    return `<rect width="${W}" height="${H}" fill="#008080"/>
<g font-family="${FONT.win}">
${win(wx, wy, ww, wh, url('retro90s'), `
<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#fff"/><path d="M${px} ${py + ph}V${py}H${px + pw}" fill="none" stroke="#808080" stroke-width="2"/>
<text x="${px + pw / 2}" y="${nameY - (L.n ? 34 : 46)}" font-family="${FONT.fun}" font-size="${L.n ? 12 : 14}" fill="#008000" text-anchor="middle" font-weight="700">~ ${esc(C.hello)} ~</text>
<text x="${px + pw / 2 + 3}" y="${nameY + 3}" font-family="${FONT.page}" font-size="${L.name}" font-weight="700" fill="#000080" text-anchor="middle">${esc(C.name)}</text>
<text class="rb" x="${px + pw / 2}" y="${nameY}" font-family="${FONT.page}" font-size="${L.name}" font-weight="700" fill="#ff00ff" text-anchor="middle">${esc(C.name)}</text>
<text x="${px + pw / 2}" y="${nameY + (L.n ? 26 : 32)}" font-family="${FONT.fun}" font-size="${L.n ? 13 : 16}" fill="#000080" text-anchor="middle">${esc(C.title)}</text>
<svg x="${px + 10}" y="${mqy}" width="${pw - 20}" height="22" overflow="hidden"><rect width="${pw}" height="22" fill="#000"/><g class="mq"><text y="16" font-family="${FONT.mono}" font-size="13" font-weight="700" fill="#ffff00" textLength="${L.n ? 520 : 560}" lengthAdjust="spacing">${esc(mtext)}</text><text x="${L.n ? 520 : 560}" y="16" font-family="${FONT.mono}" font-size="13" font-weight="700" fill="#ffff00" textLength="${L.n ? 520 : 560}" lengthAdjust="spacing">${esc(mtext)}</text></g></svg>
<svg x="${px + 10}" y="${mqy + 32}" width="${pw - 20}" height="${L.n ? 14 : 22}" overflow="hidden"><g class="hz"><rect x="-40" width="${pw + 60}" height="24" fill="url(#haz)"/></g></svg>`)}
${win(bx3, by3, bw, bh, '3D', `<rect x="${bx3 + 6}" y="${by3 + 28}" width="${bw - 12}" height="${bh - 36}" fill="#000"/>${T3.solid(mesh, K, { dur: 9, stroke: '#000', width: 2, shade: (fi, l) => T3.mix('#000000', fcol[fi], 0.55 + 0.45 * l) })}`)}
${bev(-2, H - 30, W + 4, 34)}
${bev(4, H - 26, 72, 22)}<g transform="translate(10,${H - 22})"><rect width="6" height="6" fill="#ff0000"/><rect x="7" width="6" height="6" fill="#00aa00"/><rect y="7" width="6" height="6" fill="#0000ff"/><rect x="7" y="7" width="6" height="6" fill="#ffd700"/></g><text x="29" y="${H - 11}" font-size="12" font-weight="700">Start</text>
${bev(W - 83, H - 26, 77, 22, false)}${pips('retro90s', W - 68, H - 19, '#ff00ff', '#404040', 8)}
${blip('retro90s', L.bx, L.n ? L.by - 4 : L.by + 16, 4)}
</g>`;
  };

  // ------------------------------------------------------------- default
  // The home theme, and the one the swarm draws when the page loads.
  let cathIntro = (m) => m;
  const paper = () => {
    const ink = '#2c2825', teal = '#3d7a73', clay = '#b95c3a', n = L.n;
    defs.push(`<radialGradient id="psh"><stop offset="0" stop-color="#2c2825" stop-opacity=".22"/><stop offset="1" stop-color="#2c2825" stop-opacity="0"/></radialGradient>`,
      `<pattern id="pdot" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1" fill="${ink}" fill-opacity=".13"/></pattern>`);
    const mesh = T3.icosahedron();
    const K = T3.keys(mesh, { cx: L.ox, cy: L.oy - 8, s: L.os * 0.92, D: 4.2, N: 24, rot: (t) => T3.compose(T3.Rx(0.42), T3.Rz(0.18), T3.Ry(t * T3.TAU)) });
    const line = specs.map(([, v]) => v[0] + v.slice(1).toLowerCase()).join(' · ');
    css += `.flt{animation:flt 5s ease-in-out infinite}@keyframes flt{0%,100%{transform:translateY(-4px)}50%{transform:translateY(5px)}}` +
      `.fsh{transform-box:fill-box;transform-origin:center;animation:fsh 5s ease-in-out infinite}@keyframes fsh{0%,100%{transform:scale(.9);opacity:.75}50%{transform:scale(1.04);opacity:1}}` +
      `.sun{animation:sun 9s ease-in-out infinite}@keyframes sun{0%,100%{transform:translateY(2px)}50%{transform:translateY(-3px)}}` +
      `.stm{animation:stm 1.2s step-end infinite}.stm2{animation-name:stm2}@keyframes stm{0%{opacity:1}50%{opacity:0}}@keyframes stm2{0%{opacity:0}50%{opacity:1}}` +
      // the accent bar is pulled out each time the theme comes back (and by a cursor the first time)
      `.pbar{transform-box:fill-box;transform-origin:0 50%;animation:pbar ${CYC}}@keyframes pbar{0%,${pct(0.3)}{transform:scaleX(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}${pct(0.8)},100%{transform:scaleX(1)}}`;

    // ---- the swarm
    const cs = n ? 1.5 : 2;                       // cursor scale
    const cx0 = W / 2, cy0 = n ? 214 : 190;       // where the lone Blip waits
    const fuse = [L.bx + 48, L.by + 52];          // where he ends up standing
    const SPLIT = 1.05, FUSE = 4.42, BANG = 4.9;
    let ci = 0;
    const all = [];
    const mk = (sprite, opt = {}) => { // spat out of Blip along a golden-angle spiral
      const a = ci * 2.39996 + 0.5, r = (n ? 50 : 76) + ci * (n ? 8 : 12), d = ci * 0.022;
      ci++;
      const c = B.cursor(sprite, { fadeIn: 0.08, fadeOut: 0.03, ...opt });
      c.at(SPLIT + d, cx0, cy0, 'io', 0.4).at(SPLIT + 0.36 + d, cx0 + Math.cos(a) * r * (n ? 1.1 : 1.5), cy0 + Math.sin(a) * r * (n ? 1 : 0.72), 'out');
      all.push(c);
      return c;
    };
    const mini = { scale: n ? 1.25 : 1.5 };
    const I1 = mk('ibeam', { tint: { fill: ink, ink: '#fff' } }), AR = mk('arrow-win'), BR = mk('brush', { tint: { accent: clay } }), I2 = mk('caret-block', { tint: { fill: teal, ink: '#fff' } });
    const PE = mk('pencil', { tint: { fill: '#ffb000' } }), BT = mk('blip-terminal', mini), HA = mk('hand-point'), R9 = mk('blip-retro90s', mini);
    const BU = mk('bucket', { tint: { accent: teal } }), BB = mk('blip-blueprint', mini), ZO = mk('zoom');

    const yK = L.ty - (n ? 46 : 60), fsN = L.name + 6, fsT = n ? 15 : 19, yT = L.ty + (n ? 28 : 36), yBar = L.ty + (n ? 44 : 56);
    const fsS = n ? 12.5 : 14, yS = L.ty + (n ? 70 : 86), u = url('default');
    const dots = B.pour(BU, `<rect width="${W}" height="${H}" fill="url(#pdot)"/>`, cx0 + (n ? 60 : 150), cy0 - (n ? 120 : 110), Math.hypot(W, H), 1.42, 1.3);
    const kicker = B.type(I1, `<text x="${L.tx}" y="${yK}" font-size="${n ? 12 : 13}" font-weight="600" fill="${teal}" letter-spacing="3">${esc(C.hello)}</text>`, [L.tx - 2, yK - 13, 52, 18], 1.5, 0.15);
    const name = B.type(I1, `<text x="${L.tx - 2}" y="${L.ty}" font-size="${fsN}" font-weight="700" fill="${ink}" letter-spacing="-1.5">${esc(C.name)}</text>`, [L.tx - 6, L.ty - fsN * 0.84, fsN * 0.54 * C.name.length + 18, fsN * 1.14], 1.8, 0.62);
    const title = B.type(I2, `<text x="${L.tx}" y="${yT}" font-size="${fsT}" fill="#5c5650">${esc(C.title)}</text>`, [L.tx - 2, yT - fsT, fsT * 0.5 * C.title.length + 14, fsT * 1.45], 2.32, 0.6);
    BB.go(D + 0.3, L.tx, yBar + 1.5).at(D + 0.8, L.tx + 44, yBar + 1.5, 'out');
    const info = B.type(I1, `<text x="${L.tx}" y="${yS}" font-size="${fsS}" fill="#756d64">${esc(line)}</text>`, [L.tx - 2, yS - fsS, fsS * 0.52 * line.length + 12, fsS * 1.5], 3.02, 0.36);
    const sx = L.ox + L.os * 0.62, sy = L.oy - L.os * 0.7, sr = L.os * 0.42;
    const sun = B.pour(BR, `<circle class="sun" cx="${r1(sx)}" cy="${r1(sy)}" r="${r1(sr)}" fill="${clay}" opacity=".92"/>`, sx - sr * 0.3, sy, sr * 1.5, 1.58, 0.42);
    const obox = [L.ox - L.os * 1.24, L.oy - 8 - L.os * 1.2, L.os * 2.48, L.os * 2.56];
    const solid = B.select(AR, `<ellipse class="fsh" cx="${L.ox}" cy="${r1(L.oy + L.os * 1.08)}" rx="${r1(L.os * 0.62)}" ry="${r1(L.os * 0.09)}" fill="url(#psh)"/>
<g class="flt">${T3.solid(mesh, K, { dur: 14, stroke: ink, width: 1.1, shade: (fi, l) => T3.mix('#2f6b64', '#fbfaf7', Math.pow(l, 0.75)) })}</g>`, obox, 1.98, 0.66, ink);
    ZO.go(2.85, L.ox - L.os * 0.3, L.oy - L.os * 0.2).at(3.5, L.ox + L.os * 0.25, L.oy + L.os * 0.15, 'io');
    const gl = n ? 124 : 170, gy = L.by + 92.5;
    PE.go(1.52, L.bx - 14, gy).at(1.98, L.bx - 14 + gl, gy, 'lin');
    const ground = `<path class="${B.draw(1.52, 0.46)}" pathLength="1" d="M${L.bx - 14} ${gy}h${gl}" stroke="${ink}" stroke-width="1.5"/>`;
    const cfx = L.bx + 78, cfy = L.by + 56;
    const coffee = B.click(HA, `<g transform="translate(${cfx},${cfy}) scale(4)" shape-rendering="crispEdges"><g fill="#8a877f"><path class="stm" d="M3 0h1v1h-1zM5 1h1v1h-1zM3 2h1v1h-1z"/><path class="stm stm2" d="M5 0h1v1h-1zM3 1h1v1h-1zM5 2h1v1h-1z"/></g></g>${sprite('prop-coffee', cfx, cfy, 4)}`, cfx + 16, cfy + 26, 2.5);
    const link = B.type(BT, `<text x="${L.tx}" y="${H - 22}" font-size="12" fill="#756d64" font-family="${FONT.mono}">${esc(u)}</text>`, [L.tx - 2, H - 35, 7.3 * u.length + 10, 19], 2.7, 0.45);
    const px = W - L.tx - 43, py = H - 31;
    const dotsNav = B.click(R9, pips('default', px, py, teal, '#b5aea5'), px + 21, py + 3, 3.05);
    cathIntro = (m) => B.click(HA, m, L.kx + 33, L.ky + 40, 3.5);

    // the conductor: Blip alone, then smaller as he spits the others out
    const LD = B.cursor('blip-default', { scale: cs, fadeIn: 0.22, fadeOut: 0.03, blink: true });
    const lead = (t, s, ease, x = cx0, y = cy0) => LD.at(t, x - 6 * cs * s, y - 11 * cs * s, ease, s);
    lead(0.3, 2.6, 'io'); lead(0.84, 2.6, 'lin'); lead(1.03, 2.95, 'out'); lead(1.42, 1, 'out', cx0, cy0 - (n ? 4 : 10));
    lead(FUSE - 0.3, 1, 'lin', cx0, cy0 - (n ? 4 : 10)); lead(FUSE + 0.12, 1.3, 'io', fuse[0], fuse[1] - 6); lead(BANG, 1.6, 'lin', fuse[0], fuse[1] - 2);
    all.forEach((c, k) => { // they gather in a ring round him, then pour in
      const a = (k / all.length) * T3.TAU + 0.4, R = n ? 62 : 92;
      c.wait(Math.max(c.last().t + 0.15, FUSE - 0.25 + k * 0.012)); c.at(FUSE + 0.22, fuse[0] + Math.cos(a) * R, fuse[1] - 8 + Math.sin(a) * R * 0.62, 'io'); c.at(BANG - 0.02, fuse[0], fuse[1], 'in', 0.45);
    });
    B.burst(fuse[0], fuse[1], BANG, teal, n ? 54 : 70);
    const me = B.pop(blip('default', L.bx, L.by, 4), fuse[0], fuse[1], BANG - 0.05, 0.36);

    return `<rect width="${W}" height="${H}" fill="#f8f7f4"/>${dots}
${sun}
${kicker}${name}${title}
<rect class="pbar" x="${L.tx}" y="${yBar}" width="44" height="3" fill="${teal}"/>
${info}
${solid}
${ground}
${me}
${coffee}
${link}
${dotsNav}`;
  };

  const make = { terminal, blueprint, retro90s: retro, default: paper };
  const cyMid = H / 2;
  const bounds = START.map((s, i) => s + SEGS[i]); // when each scene has handed over to the next
  const hid = 'opacity:0;visibility:hidden', vis = 'opacity:1;visibility:visible', flat = 'transform:scaleY(.004)', full = 'transform:scaleY(1)';
  css += `.sc{${hid};transform-origin:${W / 2}px ${cyMid}px}.s0{${vis}}`;
  let body = `<g clip-path="url(#frame)"><rect width="${W}" height="${H}" fill="#050505"/>`;
  order.forEach((t, i) => {
    off = START[i];
    const S = START[i], E = bounds[i];
    const leave = `${pct(E - ZIN)}{${vis};${full}}${pct(E - ZMID - 0.01)}{${vis};${flat}}${pct(E - ZMID)}{${hid};${flat}}`;
    const kf = i === 0
      ? `0%{${vis};${full}}${leave}${pct(TT - ZMID - 0.01)}{${hid};${flat}}${pct(TT - ZMID)}{${vis};${flat}}100%{${vis};${full}}`
      : `0%{${hid};${flat}}${pct(S - ZMID - 0.01)}{${hid};${flat}}${pct(S - ZMID)}{${vis};${flat}}${pct(S)}{${vis};${full}}${leave}100%{${hid};${flat}}`;
    css += `.s${i}{animation:s${i} ${CYC}}@keyframes s${i}{${kf}}`;
    body += `<g class="sc s${i}">${make[t]()}</g>`;
  });
  // the white line of a CRT changing channel
  css += `.zap{transform-origin:${W / 2}px ${cyMid}px;opacity:0;animation:zap ${CYC}}@keyframes zap{0%{opacity:0;transform:scaleX(.15)}` +
    bounds.map((b) => `${pct(b - ZIN)}{opacity:0;transform:scaleX(1)}${pct(b - ZMID - 0.03)}{opacity:1;transform:scaleX(1)}${pct(b - ZMID + 0.02)}{opacity:1;transform:scaleX(1)}${pct(b - 0.01)}{opacity:0;transform:scaleX(.15)}`).join('') + `}`;
  body += `<rect class="zap" x="0" y="${cyMid - 1.5}" width="${W}" height="3" fill="#fff"/>`;

  // Cathode holds the remote: his screen zaps first (0.5 s, in steps), the scene follows.
  const face = order.map((t) => FACE[t]);
  const each = (f) => bounds.map((b, i) => f(b, i)).join('');
  css += `.cf{animation:cf ${TT}s step-end ${D}s infinite backwards}@keyframes cf{0%{fill:${face[0]}}${each((b, i) => `${pct(b - 0.55)}{fill:${face[(i + 1) % face.length]}}`)}}` +
    `.cz{animation:cz ${TT}s step-end ${D}s infinite backwards}@keyframes cz{0%{transform:scaleY(1)}${each((b) => `${pct(b - 0.8)}{transform:scaleY(.5)}${pct(b - 0.68)}{transform:scaleY(.1)}${pct(b - 0.43)}{transform:scaleY(.5)}${pct(b - 0.3)}{transform:scaleY(1)}`)}}` +
    `.cz .zfl{animation:czf ${TT}s step-end ${D}s infinite backwards}@keyframes czf{0%{opacity:0}${each((b) => `${pct(b - 0.68)}{opacity:1}${pct(b - 0.43)}{opacity:0}`)}}` +
    `.ch{animation:ch ${TT}s step-end ${D}s infinite backwards}@keyframes ch{0%{transform:translateY(0)}${each((b) => `${pct(b - 0.92)}{transform:translateY(-4px)}${pct(b - 0.8)}{transform:translateY(0)}${pct(b - 0.3)}{transform:translateY(-2px)}${pct(b - 0.2)}{transform:translateY(0)}`)}}`;
  const ks = 3;
  body += cathIntro(`<ellipse cx="${L.kx + 33}" cy="${L.ky + 22 * ks + 1}" rx="26" ry="3.5" fill="#000" opacity=".2"/><g class="ch">${cathode(L.kx, L.ky, ks, { faceClass: 'cf', screen: 'cz' })}</g>`);
  const fin = B.finish();
  body += `</g>${fin.over}<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="13.5" fill="none" stroke="${variant === 'dark' ? '#30363d' : '#d0d7de'}"/>`;
  css = BLINK_CSS + css + fin.css + `@media (prefers-reduced-motion:reduce){.s0{opacity:1;visibility:visible;transform:none}}`;
  defs.push(`<clipPath id="frame"><rect width="${W}" height="${H}" rx="14"/></clipPath>`, fin.defs);
  const label = `${C.name}. ${C.title}. ${specs.map(([, v]) => v).join(', ')}.`;
  return svgDoc({ w: W, h: H, label, css, defs: defs.join(''), body });
}
