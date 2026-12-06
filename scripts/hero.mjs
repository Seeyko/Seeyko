// Hero: the site's theme switcher, alive. Five scenes, one per theme, each
// with its Blip reskin and its own projected 3D object. Scenes swap with
// Cathode's "channel zap" (squeeze to a line, flash, re-expand).
import { FONT, esc, r1, blip, sprite, svgDoc, BLINK_CSS } from './lib/svg.mjs';
import * as T3 from './lib/three.mjs';

const SEG = 4.4; // seconds per theme
const ORDER = { dark: ['terminal', 'blueprint', 'retro90s', 'fps', 'default'], light: ['default', 'blueprint', 'retro90s', 'fps', 'terminal'] };
const ALL = ['default', 'terminal', 'blueprint', 'retro90s', 'fps'];

export function hero(cfg, { variant = 'dark', narrow = false } = {}) {
  const order = ORDER[variant];
  const TT = SEG * order.length;
  const L = narrow
    ? { n: true, W: 480, H: 430, tx: 30, ty: 104, name: 36, ox: 348, oy: 284, os: 80, bx: 34, by: 290 }
    : { n: false, W: 900, H: 380, tx: 62, ty: 150, name: 52, ox: 700, oy: 176, os: 116, bx: 474, by: 238 };
  const { W, H } = L;
  const pct = (s) => ((s / TT) * 100).toFixed(2) + '%';
  let css = '';
  let uid = 0;
  // scene-synced helpers (time in seconds since the scene appeared)
  const show = (t) => { const c = 'r' + uid++; css += `.${c}{opacity:0;animation:${c} ${TT}s step-end infinite}@keyframes ${c}{0%{opacity:0}${pct(t)}{opacity:1}100%{opacity:1}}`; return c; };
  const draw = (t0, t1) => { const c = 'd' + uid++; css += `.${c}{stroke-dasharray:1;stroke-dashoffset:0;animation:${c} ${TT}s linear infinite}@keyframes ${c}{0%{stroke-dashoffset:1}${pct(t0)}{stroke-dashoffset:1}${pct(t1)}{stroke-dashoffset:0}100%{stroke-dashoffset:0}}`; return c; };
  const typed = (str, t0, dt = 0.09) => [...str].map((ch, i) => `<tspan class="rv ${show(t0 + i * dt)}">${esc(ch)}</tspan>`).join('');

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
    const rows = specs.map(([k, v], i) => `<text class="rv ${show(1.0 + i * 0.28)}" x="${L.tx}" y="${y0 + i * lh}" font-size="${fs}"><tspan fill="${dim}">&gt; ${esc(k)}</tspan><tspan x="${L.tx + fs * 0.6 * 16}" fill="${g}" font-weight="700">${esc(v)}</tspan>${i === specs.length - 1 ? `<tspan class="cur" fill="${g}"> ▮</tspan>` : ''}</text>`).join('');
    css += `.cur{animation:cur 1.06s step-end infinite}@keyframes cur{0%{opacity:1}50%{opacity:0}100%{opacity:0}}@keyframes flick{0%,100%{opacity:1}48%{opacity:1}50%{opacity:.86}52%{opacity:1}}.flick{animation:flick 3.1s linear infinite}`;
    return `<rect width="${W}" height="${H}" fill="url(#tv)"/>
<g font-family="${FONT.mono}" class="flick">
<text x="${L.tx}" y="${L.ty - (L.n ? 50 : 62)}" font-size="${fs}"><tspan fill="${amber}">tom@andrieu</tspan><tspan fill="${dim}">:~$ </tspan><tspan fill="#d8ffcc">${typed('whoami', 0.25)}</tspan></text>
<g class="rv ${show(0.95)}"><text x="${L.tx}" y="${L.ty}" font-size="${L.name}" font-weight="700" fill="${g}" letter-spacing="2" filter="url(#glow)">${esc(C.name.toUpperCase())}</text>
<text x="${L.tx}" y="${L.ty + (L.n ? 26 : 32)}" font-size="${L.n ? 13.5 : 16}" fill="#d8ffcc">${esc(C.title)}</text></g>
${rows}
<g filter="url(#glow)">${T3.wire(mesh, K, { dur: 11, stroke: g, width: 1.25, far: 0.14 })}</g>
<ellipse cx="${L.bx + 48}" cy="${L.by + 88}" rx="64" ry="20" fill="url(#tg)"/>
${blip('terminal', L.bx, L.by, 4)}
<rect x="0" y="${H - 26}" width="${W}" height="26" fill="#0d1a0b"/><rect x="0" y="${H - 26}" width="${W}" height="1" fill="#1f521f"/>
<text x="${L.tx}" y="${H - 9}" font-size="11.5" fill="${dim}">${esc(url('terminal'))}</text>
${pips('terminal', W - L.tx - 55, H - 17, g, '#1f521f')}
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
<text class="rv ${show(1.2)}" x="${L.tx + nameW / 2}" y="${dimY + 17}" font-size="${fs - 1}" fill="${yel}" text-anchor="middle">${esc(specs[1][1])}</text>
<text x="${L.tx}" y="${L.ty + (L.n ? 54 : 62)}" font-size="${L.n ? 12 : 14.5}" fill="#fff" fill-opacity=".92">${esc(C.title)}</text>
${rows}
<path class="${draw(1.6, 2.5)}" pathLength="1" d="M${r1(vx - 9)} ${lastY - 3}c-3 -14 ${r1(vw + 22)} -17 ${r1(vw + 20)} -1c-1 14 ${r1(-vw - 14)} 15 ${r1(-vw - 21)} 3c-1 -6 4 -11 12 -12" fill="none" stroke="${red}" stroke-width="1.7" stroke-linecap="round"/>
<g stroke="${cy}" stroke-opacity=".5" stroke-width=".8" stroke-dasharray="14 4 2 4" fill="none"><path d="M${ox - r - 22} ${oy}H${ox + r + 22}M${ox} ${oy - r - 26}V${oy + r + 26}"/></g>
${T3.hiddenLine(mesh, K, { dur: 12, stroke: '#fff', width: 1.6, dash: '5 4', hidden: 0.55 })}
<g stroke="${yel}" stroke-width="1" fill="none"><path class="${draw(0.8, 1.8)}" pathLength="1" d="M${r1(ox + r + 12)} ${r1(oy - r * 0.86)}V${r1(oy + r * 0.86)}"/><path d="M${r1(ox + r + 6)} ${r1(oy - r * 0.86)}h12M${r1(ox + r + 6)} ${r1(oy + r * 0.86)}h12"/></g>
<text x="${r1(ox + r + 20)}" y="${oy + 4}" font-size="${fs - 1}" fill="${yel}">24</text>
${L.n ? '' : `<text x="${ox}" y="${r1(oy + r + 22)}" font-size="${fs - 1.5}" fill="${cy}" fill-opacity=".8" text-anchor="middle">BLIP · GRILLE 24×24</text>`}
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
    const mtext = specs.map(([k, v]) => `${k.toUpperCase()} : ${v}`).join('  ★  ') + '  ★  ';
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
${bev(4, H - 26, 94, 22)}<g transform="translate(10,${H - 22})"><rect width="6" height="6" fill="#ff0000"/><rect x="7" width="6" height="6" fill="#00aa00"/><rect y="7" width="6" height="6" fill="#0000ff"/><rect x="7" y="7" width="6" height="6" fill="#ffd700"/></g><text x="29" y="${H - 11}" font-size="12" font-weight="700">Démarrer</text>
${bev(W - 96, H - 26, 90, 22, false)}${pips('retro90s', W - 88, H - 19, '#ff00ff', '#404040', 8)}
${blip('retro90s', L.bx, L.n ? L.by - 4 : L.by + 16, 4)}
</g>`;
  };

  // ----------------------------------------------------------------- fps
  const fps = () => {
    const cream = '#f4efe5', amber = '#e8a33d', gold = '#ffc965';
    defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d7fb6"/><stop offset=".6" stop-color="#a6c8f0"/><stop offset="1" stop-color="#efdcb5"/></linearGradient>`,
      `<linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3c48e"/><stop offset="1" stop-color="#c79a5c"/></linearGradient>`,
      `<radialGradient id="shd"><stop offset="0" stop-color="#2a1c0e" stop-opacity=".45"/><stop offset="1" stop-color="#2a1c0e" stop-opacity="0"/></radialGradient>`);
    const hz = Math.round(H * 0.66);
    const mesh = T3.diamond();
    const oy = L.n ? L.oy + 14 : L.oy - 22;
    const os = L.n ? L.os * 0.7 : L.os;
    const K = T3.keys(mesh, { cx: L.ox, cy: oy, s: os * 0.74, D: 4, N: 24, rot: T3.spinY(0.16, 0) });
    const pw = L.n ? W - 2 * (L.tx - 14) : 430, pxx = L.tx - 22, pyy = L.n ? 22 : 36, phh = L.n ? 196 : 262;
    const fs = L.n ? 13 : 15, y0 = L.ty + (L.n ? 62 : 82), lh = L.n ? 21 : 25;
    const rows = specs.map(([k, v], i) => `<g><rect class="sel sel${i}" x="${pxx}" y="${y0 + i * lh - lh * 0.68}" width="${pw}" height="${lh}" fill="${amber}" fill-opacity=".2"/><rect class="sel sel${i}" x="${pxx}" y="${y0 + i * lh - lh * 0.68}" width="3" height="${lh}" fill="${gold}"/><text x="${L.tx}" y="${y0 + i * lh}" font-size="${fs}" letter-spacing="1.5"><tspan fill="#c8bfae">${esc(k.toUpperCase())}</tspan></text><text x="${pxx + pw - 22}" y="${y0 + i * lh}" font-size="${fs}" letter-spacing="1.5" fill="${cream}" font-weight="700" text-anchor="end">${esc(v)}</text></g>`).join('');
    css += `.sel{opacity:0;animation:sel 3.3s step-end infinite}.sel1{animation-name:sel1}.sel2{animation-name:sel2}@keyframes sel{0%{opacity:1}33.3%{opacity:0}}@keyframes sel1{0%{opacity:0}33.3%{opacity:1}66.6%{opacity:0}}@keyframes sel2{0%{opacity:0}66.6%{opacity:1}}`;
    css += `.bob{animation:bob 3.2s ease-in-out infinite}@keyframes bob{0%,100%{transform:translateY(-5px)}50%{transform:translateY(7px)}}.shw{transform-box:fill-box;transform-origin:center;animation:shw 3.2s ease-in-out infinite}@keyframes shw{0%,100%{transform:scale(.8);opacity:.7}50%{transform:scale(1.05);opacity:1}}`;
    const lock = 'lk' + uid++;
    css += `.${lock}{transform-box:fill-box;transform-origin:center;animation:${lock} ${TT}s cubic-bezier(.2,.8,.2,1) infinite}@keyframes ${lock}{0%{transform:scale(1.9) rotate(45deg);opacity:0}${pct(0.25)}{transform:scale(1.9) rotate(45deg);opacity:0}${pct(1.1)}{transform:scale(1) rotate(0deg);opacity:1}100%{transform:scale(1) rotate(0deg);opacity:1}}`;
    const b = os * 0.98, c = 16;
    const corner = (sx, sy) => `M${L.ox + sx * b} ${oy + sy * (b - c)}V${oy + sy * b}H${L.ox + sx * (b - c)}`;
    const bld = (x, w, h, f) => `<rect x="${x}" y="${hz - h}" width="${w}" height="${h + 2}" fill="${f}"/>`;
    return `<rect width="${W}" height="${H}" fill="url(#sky)"/>
<circle cx="${W * 0.82}" cy="${hz - 150}" r="34" fill="#fff6dc" opacity=".55"/><circle cx="${W * 0.82}" cy="${hz - 150}" r="60" fill="#fff6dc" opacity=".16"/>
${bld(W * 0.36, 70, 46, '#c9a878')}${bld(W * 0.42, 54, 74, '#b99362')}${bld(W * 0.52, 96, 36, '#cfb083')}${bld(W * 0.88, 80, 58, '#b99362')}${bld(W * 0.94, 70, 88, '#c9a878')}${bld(-10, 90, 62, '#b99362')}
<path d="M${W * 0.42 + 18} ${hz - 74}a9 9 0 0 1 18 0v20h-18z" fill="#6b4f31"/><rect x="${W * 0.94 + 14}" y="${hz - 70}" width="12" height="16" fill="#6b4f31"/><rect x="${W * 0.88 + 16}" y="${hz - 44}" width="12" height="14" fill="#6b4f31"/>
<rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#sand)"/>
<path d="M0 ${hz + 34}Q${W * 0.3} ${hz + 14} ${W * 0.6} ${hz + 40}T${W} ${hz + 30}V${H}H0z" fill="#b98d55" opacity=".35"/>
<g font-family="${FONT.cond}">
<rect x="${pxx}" y="${pyy}" width="${pw}" height="${phh}" fill="#11100e" fill-opacity=".84"/><rect x="${pxx}" y="${pyy}" width="${pw}" height="3" fill="${amber}"/>
<text x="${L.tx}" y="${L.ty - (L.n ? 48 : 62)}" font-size="${L.n ? 12 : 13}" fill="${gold}" letter-spacing="3" font-weight="700">${esc(C.hello)}</text>
<text x="${L.tx}" y="${L.ty}" font-size="${L.name - 2}" font-weight="700" fill="${cream}" letter-spacing="1">${esc(C.name.toUpperCase())}</text>
<text x="${L.tx}" y="${L.ty + (L.n ? 24 : 30)}" font-size="${L.n ? 12 : 14}" fill="#c8bfae" letter-spacing="1.6">${esc(C.title.toUpperCase())}</text>
${rows}
<ellipse class="shw" cx="${L.ox}" cy="${oy + os * 1.12}" rx="${os * 0.5}" ry="${os * 0.1}" fill="url(#shd)"/>
<g class="bob">${T3.solid(mesh, K, { dur: 7, stroke: '#2a1c0e', width: 1.4, shade: (fi, l) => T3.mix('#8a4a16', '#ffd98a', Math.pow(l, 0.8)) })}</g>
<g class="${lock}" fill="none" stroke="${cream}" stroke-width="2"><path d="${corner(-1, -1)}${corner(1, -1)}${corner(1, 1)}${corner(-1, 1)}"/></g>
<g stroke="#a3d660" stroke-width="2"><path d="M${L.ox - 26} ${oy}h14M${L.ox + 12} ${oy}h14M${L.ox} ${oy - 26}v14M${L.ox} ${oy + 12}v14"/></g>
${blip('fps', L.n ? L.bx : L.bx + 52, L.by, 4)}
<rect x="0" y="${H - 28}" width="${W}" height="28" fill="#11100e" fill-opacity=".84"/>
<text x="${L.tx}" y="${H - 9}" font-size="13.5" fill="#c8bfae" letter-spacing="1.6">${esc(url('fps').toUpperCase())}</text>
${pips('fps', W - L.tx - 55, H - 18, gold, 'rgba(244,239,229,.5)')}
</g>`;
  };

  // ------------------------------------------------------------- default
  const paper = () => {
    const ink = '#2c2825', teal = '#3d7a73', clay = '#b95c3a';
    defs.push(`<radialGradient id="psh"><stop offset="0" stop-color="#2c2825" stop-opacity=".22"/><stop offset="1" stop-color="#2c2825" stop-opacity="0"/></radialGradient>`);
    const mesh = T3.icosahedron();
    const K = T3.keys(mesh, { cx: L.ox, cy: L.oy - 8, s: L.os * 0.92, D: 4.2, N: 24, rot: (t) => T3.compose(T3.Rx(0.42), T3.Rz(0.18), T3.Ry(t * T3.TAU)) });
    const line = specs.map(([, v]) => v[0] + v.slice(1).toLowerCase()).join(' · ');
    css += `.flt{animation:flt 5s ease-in-out infinite}@keyframes flt{0%,100%{transform:translateY(-4px)}50%{transform:translateY(5px)}}.stm{animation:stm 1.2s step-end infinite}.stm2{animation-name:stm2}@keyframes stm{0%{opacity:1}50%{opacity:0}}@keyframes stm2{0%{opacity:0}50%{opacity:1}}`;
    const cfx = L.bx + 78, cfy = L.by + 56;
    return `<rect width="${W}" height="${H}" fill="#f8f7f4"/>
<circle cx="${L.ox + L.os * 0.62}" cy="${L.oy - L.os * 0.7}" r="${L.os * 0.42}" fill="${clay}" opacity=".92"/>
<text x="${L.tx}" y="${L.ty - (L.n ? 46 : 60)}" font-size="${L.n ? 12 : 13}" font-weight="600" fill="${teal}" letter-spacing="3">${esc(C.hello)}</text>
<text x="${L.tx - 2}" y="${L.ty}" font-size="${L.name + 6}" font-weight="700" fill="${ink}" letter-spacing="-1.5">${esc(C.name)}</text>
<text x="${L.tx}" y="${L.ty + (L.n ? 28 : 36)}" font-size="${L.n ? 15 : 19}" fill="#5c5650">${esc(C.title)}</text>
<rect x="${L.tx}" y="${L.ty + (L.n ? 44 : 56)}" width="44" height="3" fill="${teal}"/>
<text x="${L.tx}" y="${L.ty + (L.n ? 70 : 86)}" font-size="${L.n ? 12.5 : 14}" fill="#756d64">${esc(line)}</text>
<ellipse cx="${L.ox}" cy="${L.oy + L.os * 1.08}" rx="${L.os * 0.62}" ry="${L.os * 0.09}" fill="url(#psh)"/>
<g class="flt">${T3.solid(mesh, K, { dur: 14, stroke: ink, width: 1.1, shade: (fi, l) => T3.mix('#2f6b64', '#fbfaf7', Math.pow(l, 0.75)) })}</g>
<path d="M${L.bx - 14} ${L.by + 92.5}h${L.n ? 150 : 170}" stroke="${ink}" stroke-width="1.5"/>
${blip('default', L.bx, L.by, 4)}
<g transform="translate(${cfx},${cfy}) scale(4)" shape-rendering="crispEdges"><g fill="#8a877f"><path class="stm" d="M3 0h1v1h-1zM5 1h1v1h-1zM3 2h1v1h-1z"/><path class="stm stm2" d="M5 0h1v1h-1zM3 1h1v1h-1zM5 2h1v1h-1z"/></g></g>
${sprite('prop-coffee', cfx, cfy, 4)}
<text x="${L.tx}" y="${H - 22}" font-size="12" fill="#756d64" font-family="${FONT.mono}">${esc(url('default'))}</text>
${pips('default', W - L.tx - 55, H - 31, teal, '#b5aea5')}`;
  };

  const make = { terminal, blueprint, retro90s: retro, fps, default: paper };
  const cyMid = H / 2;
  css += `.sc{opacity:0;visibility:hidden;transform-origin:${W / 2}px ${cyMid}px;animation:sc ${TT}s linear infinite}` +
    `@keyframes sc{0%{opacity:1;visibility:visible;transform:scaleY(.004)}${pct(0.16)}{transform:scaleY(1)}${pct(SEG - 0.14)}{opacity:1;visibility:visible;transform:scaleY(1)}${pct(SEG - 0.01)}{opacity:1;visibility:visible;transform:scaleY(.004)}${pct(SEG)}{opacity:0;visibility:hidden;transform:scaleY(.004)}100%{opacity:0;visibility:hidden;transform:scaleY(.004)}}` +
    `.zap{transform-origin:${W / 2}px ${cyMid}px;opacity:0;animation:zap ${SEG}s linear infinite}@keyframes zap{0%{opacity:1;transform:scaleX(1)}3.5%{opacity:0;transform:scaleX(1)}96.5%{opacity:0;transform:scaleX(.15)}99.7%{opacity:1;transform:scaleX(1)}100%{opacity:1;transform:scaleX(1)}}`;
  let body = `<g clip-path="url(#frame)"><rect width="${W}" height="${H}" fill="#050505"/>`;
  order.forEach((t, i) => {
    body += `<g class="sc s${i}">${make[t]()}</g>`;
  });
  // delays last, so they win over the `animation` shorthands above
  order.forEach((t, i) => { css += `.s${i},.s${i} *{animation-delay:${(-(TT - i * SEG)).toFixed(2)}s}`; });
  body += `<rect class="zap" x="0" y="${cyMid - 1.5}" width="${W}" height="3" fill="#fff"/></g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="13.5" fill="none" stroke="${variant === 'dark' ? '#30363d' : '#d0d7de'}"/>`;
  css = BLINK_CSS + css + `@media (prefers-reduced-motion:reduce){.sc.s0{opacity:1;visibility:visible;transform:none}.rv{opacity:1!important}}`;
  defs.push(`<clipPath id="frame"><rect width="${W}" height="${H}" rx="14"/></clipPath>`);
  const label = `${C.name}. ${C.title}. ${specs.map(([, v]) => v).join(', ')}.`;
  return svgDoc({ w: W, h: H, label, css, defs: defs.join(''), body });
}
