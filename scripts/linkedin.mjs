// LinkedIn profile banner (1584x396, static): the site's theme switcher,
// frozen, with Cathode (who holds the remote) standing above the photo. The paper theme holds the text, then retro90s, blueprint and
// terminal follow as slanted slices, one Blip per theme on a shared ground.
//   node scripts/linkedin.mjs          -> linkedin/banner.svg
//   node scripts/linkedin.mjs --png    -> + banner.png, banner@2x.png, avatar-check.png (needs Playwright)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT, FONT, esc, r1, blip, sprite, cathode, svgDoc } from './lib/svg.mjs';
import * as T3 from './lib/three.mjs';

const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/config.json'), 'utf8'));
const OUT = path.join(ROOT, 'linkedin');
const W = 1584, H = 396;
const SANS = `'Inter Display',Inter,${FONT.sans}`;
const MONO = `'JetBrains Mono',${FONT.mono}`;
// apps/site/public/favicon.svg of alcoria.fr (same path as scripts/alcoria.mjs).
const MARK = 'M16.00 16.00 L52.87 6.81 A38 38 0 0 1 25.20 52.87Z M84.00 16.00 L93.19 52.87 A38 38 0 0 1 47.13 25.20Z M84.00 84.00 L47.13 93.19 A38 38 0 0 1 74.80 47.13Z M16.00 84.00 L6.81 47.13 A38 38 0 0 1 52.87 74.80Z';
const ALCORIA = { nuit: '#0e1733', or: '#e9c46a' };

// ---------------------------------------------------------------- layout
const SLANT = 84;            // how far a cut leans over the full height
const STEP = 190;            // one slice, one Blip
const B = [1040, 1040 + STEP, 1040 + 2 * STEP]; // cuts, x at mid-height
const S = 4;                 // Blip scale (24x24 grid -> 96 px)
const GROUND = 300;          // where every Blip stands
const BY = GROUND - 23 * S;  // sprite top (feet end on row 23)
const cut = (b, y) => b + SLANT / 2 - (SLANT * y) / H; // x of a cut at height y
const mid = (i) => cut(B[0], GROUND - 48) + STEP * (i - 0.5); // centre of slice i at Blip height (0 = paper)
const KX = 238, KY = 88;     // Cathode, top-left, clear of the profile photo (which starts at y 200)
const OY = 112;              // centre of each theme's 3D object
const obj = (i) => cut(B[0], OY) + STEP * (i - 0.5);
// One frozen frame of the hero's 3D objects: keep the static twin that
// lib/three.mjs writes for prefers-reduced-motion, drop the animated one.
const still = (m) => m.replace(/<g class="mo">[\s\S]*?<\/g>/, '').replace('<g class="st">', '<g>');
const pose = (mesh, o, M) => T3.keys(mesh, { ...o, N: 1, rot: () => M });
const ALL = ['default', 'terminal', 'blueprint', 'retro90s']; // the site's switcher order
const PIPY = 352;
const pips = (theme, cx, on, off, sz = 9, gap = 7) => {
  const x0 = cx - (4 * sz + 3 * gap) / 2;
  return ALL.map((t, i) => `<rect x="${r1(x0 + i * (sz + gap))}" y="${PIPY}" width="${sz}" height="${sz}" ${t === theme ? `fill="${on}"` : `fill="none" stroke="${off}" stroke-width="1.2"`}/>`).join('');
};
const slice = (i) => {
  const a = B[i - 1], b = i < 3 ? B[i] : W + SLANT;
  return `M${r1(cut(a, 0))} 0H${r1(cut(b, 0))}L${r1(cut(b, H))} ${H}H${r1(cut(a, H))}Z`;
};

export function banner() {
  const C = cfg.me;
  const [role, craft] = C.title.split(' · ');
  const defs = [], body = [];

  // ------------------------------------------------------------- paper
  {
    const ink = '#2c2825', teal = '#3d7a73', clay = '#b95c3a';
    const cx = mid(0), bx = cx - 12 * S - 16, tx = 420, ox = obj(0), ico = T3.icosahedron();
    defs.push(`<radialGradient id="psh"><stop offset="0" stop-color="${ink}" stop-opacity=".2"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient>`);
    body.push(`<rect width="${W}" height="${H}" fill="#f8f7f4"/>
<circle cx="${r1(ox + 34)}" cy="${OY - 36}" r="24" fill="${clay}" opacity=".92"/>
${still(T3.solid(ico, pose(ico, { cx: ox, cy: OY, s: 54, D: 4.2 }, T3.compose(T3.Rx(0.42), T3.Rz(0.18), T3.Ry(0.9))), { dur: 1, stroke: ink, width: 1.1, shade: (fi, l) => T3.mix('#2f6b64', '#fbfaf7', Math.pow(l, 0.75)) }))}
<g font-family="${SANS}">
<text x="${tx - 2}" y="160" font-size="42" font-weight="700" fill="${ink}" letter-spacing="-1.1">${esc(role)}</text>
<text x="${tx - 1}" y="206" font-size="34" font-weight="400" fill="#5c5650" letter-spacing="-.5">${esc(craft)}</text>
</g>
<rect x="${tx}" y="230" width="44" height="3" fill="${teal}"/>
<g transform="translate(${tx},254)"><rect width="26" height="26" rx="6" fill="${ALCORIA.nuit}"/><path transform="translate(5,5) scale(${(16 / 90.4).toFixed(4)}) translate(-4.8,-4.8)" d="${MARK}" fill="${ALCORIA.or}"/></g>
<text x="${tx + 38}" y="274.5" font-family="${MONO}" font-size="21" fill="#5c5650"><tspan fill="${ink}" font-weight="500">${esc(C.alcoria || 'alcoria.fr')}</tspan><tspan fill="#a39b91"> · </tspan>${esc(C.site)}</text>
<path d="M${r1(bx - 18)} ${GROUND + 0.5}h${24 * S + 78}" stroke="${ink}" stroke-width="1.5"/>
${blip('default', bx, BY, S, { blink: false })}
<g transform="translate(${bx + 78},${BY + 56 - 12}) scale(${S})" shape-rendering="crispEdges"><path fill="#8a877f" d="M3 0h1v1h-1zM5 1h1v1h-1zM3 2h1v1h-1z"/></g>
${sprite('prop-coffee', bx + 78, BY + 56, S)}
${pips('default', cx, teal, '#b5aea5')}
<path d="M226 ${KY + 22 * S + 0.5}h118" stroke="${ink}" stroke-width="1.5"/>
<g fill="${ink}" opacity=".55" shape-rendering="crispEdges"><rect x="${KX + 19 * S + 6}" y="${KY - 2}" width="4" height="4"/><rect x="${KX + 19 * S + 14}" y="${KY - 10}" width="4" height="4"/><rect x="${KX + 19 * S + 14}" y="${KY + 6}" width="4" height="4"/></g>
${cathode(KX, KY, S)}`);
  }

  // ---------------------------------------------------------- retro90s
  {
    const cx = mid(1), bx = cx - 12 * S, ty = H - 34, ox = obj(1), cube = T3.cube();
    const cols = ['#ff00ff', '#00ffff', '#ffff00'];
    const fcol = cube.F.map((f) => cols[f.n.findIndex((c) => Math.abs(c) > 0.9)]);
    const bev = (x, y, w, h) => `<rect x="${r1(x)}" y="${y}" width="${w}" height="${h}" fill="#c0c0c0"/><path d="M${r1(x)} ${y + h}V${y}h${w}" fill="none" stroke="#fff" stroke-width="2"/><path d="M${r1(x + w)} ${y}v${h}h${-w}" fill="none" stroke="#404040" stroke-width="2"/>`;
    const win = (x, y, w, h) => `${bev(x, y, w, h)}<rect x="${r1(x + 4)}" y="${y + 4}" width="${w - 8}" height="18" fill="url(#nav)"/>${bev(x + w - 20, y + 6, 14, 14)}<path d="M${r1(x + w - 16.5)} ${y + 9.5}l7 7m0 -7l-7 7" stroke="#000" stroke-width="1.6"/><rect x="${r1(x + 6)}" y="${y + 26}" width="${w - 12}" height="${h - 32}" fill="#000"/>`;
    defs.push(`<linearGradient id="nav"><stop offset="0" stop-color="#000080"/><stop offset="1" stop-color="#1084d0"/></linearGradient>`);
    defs.push(`<clipPath id="c1"><path d="${slice(1)}"/></clipPath>`);
    body.push(`<g clip-path="url(#c1)"><rect x="${B[0] - 60}" width="${STEP + 120}" height="${H}" fill="#008080"/>
<rect x="${B[0] - 60}" y="${ty}" width="${STEP + 120}" height="40" fill="#c0c0c0"/><path d="M${B[0] - 60} ${ty + 1}h${STEP + 120}" stroke="#fff" stroke-width="2"/>
<rect x="${r1(cx - 46)}" y="${PIPY - 8}" width="92" height="25" fill="#c0c0c0"/><path d="M${r1(cx - 46)} ${PIPY + 17}v-25h92" fill="none" stroke="#404040" stroke-width="2"/><path d="M${r1(cx + 46)} ${PIPY - 8}v25h-92" fill="none" stroke="#fff" stroke-width="2"/>
${pips('retro90s', cx, '#ff00ff', '#404040')}
${win(ox - 58, OY - 66, 116, 126)}
${still(T3.solid(cube, pose(cube, { cx: ox, cy: OY + 9, s: 42, D: 3.6 }, T3.compose(T3.Rx(0.62), T3.Ry(0.7))), { dur: 1, stroke: '#000', width: 1.6, shade: (fi, l) => T3.mix('#000000', fcol[fi], 0.55 + 0.45 * l) }))}
<rect x="${r1(bx + 8)}" y="${GROUND - 2}" width="${24 * S - 12}" height="6" fill="#006666"/>
${blip('retro90s', bx, BY, S, { blink: false })}</g>`);
  }

  // --------------------------------------------------------- blueprint
  {
    const cy = '#00ffff', yel = '#ffd700';
    const cx = mid(2), bx = cx - 12 * S - 8, dx = bx + 24 * S + 14, ox = obj(2), prism = T3.cursorPrism();
    defs.push(`<clipPath id="c2"><path d="${slice(2)}"/></clipPath>`,
      `<pattern id="bg1" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M11 0H0V11" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width=".7"/></pattern>`,
      `<pattern id="bg2" width="55" height="55" patternUnits="userSpaceOnUse"><path d="M55 0H0V55" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width=".9"/></pattern>`);
    body.push(`<g clip-path="url(#c2)"><rect x="${B[1] - 60}" width="${STEP + 120}" height="${H}" fill="#003366"/><rect x="${B[1] - 60}" width="${STEP + 120}" height="${H}" fill="url(#bg1)"/><rect x="${B[1] - 60}" width="${STEP + 120}" height="${H}" fill="url(#bg2)"/>
<path d="M${B[1] - 60} ${GROUND + 0.5}h${STEP + 120}" stroke="#fff" stroke-opacity=".7" stroke-width="1.3"/>
<g stroke="${yel}" stroke-width="1.2" fill="none"><path d="M${dx} ${BY + 4}V${GROUND - 4}M${dx - 6} ${BY + 4}h12M${dx - 6} ${GROUND - 4}h12"/></g>
<text x="${dx + 9}" y="${r1((BY + GROUND) / 2 + 5)}" font-family="${MONO}" font-size="14" fill="${yel}">24</text>
<g stroke="${cy}" stroke-opacity=".5" stroke-width=".9" stroke-dasharray="14 4 2 4" fill="none"><path d="M${r1(ox - 74)} ${OY}h148M${r1(ox)} ${OY - 70}v140"/></g>
${still(T3.hiddenLine(prism, pose(prism, { cx: ox, cy: OY, s: 50, D: 4.2 }, T3.spinY(0.3, 0)(0.045)), { dur: 1, stroke: '#fff', width: 1.6, dash: '5 4', hidden: 0.55 }))}
${blip('blueprint', bx, BY, S, { blink: false })}
${pips('blueprint', cx, cy, 'rgba(255,255,255,.55)')}</g>`);
  }

  // ---------------------------------------------------------- terminal
  {
    const g = '#33ff00';
    const cx = mid(3), bx = cx - 12 * S, x0 = B[2] - 60, w = W - x0 + 10, ox = obj(3) - 8, torus = T3.torus(14, 7);
    defs.push(`<clipPath id="c3"><path d="${slice(3)}"/></clipPath>`,
      `<radialGradient id="tv" gradientUnits="userSpaceOnUse" cx="${r1(cx)}" cy="${GROUND - 60}" r="300"><stop offset="0" stop-color="#0f1f0c"/><stop offset=".6" stop-color="#0a0a0a"/><stop offset="1" stop-color="#030303"/></radialGradient>`,
      `<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
      `<pattern id="scan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".38"/></pattern>`,
      `<radialGradient id="tg"><stop offset="0" stop-color="${g}" stop-opacity=".24"/><stop offset="1" stop-color="${g}" stop-opacity="0"/></radialGradient>`);
    body.push(`<g clip-path="url(#c3)"><rect x="${x0}" width="${w}" height="${H}" fill="url(#tv)"/>
<ellipse cx="${r1(cx)}" cy="${GROUND - 4}" rx="76" ry="22" fill="url(#tg)"/>
<g filter="url(#glow)">${still(T3.wire(torus, pose(torus, { cx: ox, cy: OY, s: 50, D: 3.4 }, T3.compose(T3.Rx(0.95), T3.Rz(0.35), T3.Ry(0.5))), { dur: 1, stroke: g, width: 1.2, far: 0.14 }))}</g>
${blip('terminal', bx, BY, S, { blink: false })}
<rect x="${x0}" y="${H - 34}" width="${w}" height="34" fill="#0d1a0b"/><rect x="${x0}" y="${H - 34}" width="${w}" height="1" fill="#1f521f"/>
${pips('terminal', cx, g, '#2a6a2a')}
<rect x="${x0}" width="${w}" height="${H}" fill="url(#scan)"/></g>`);
  }

  const label = `${C.title}. alcoria.fr, ${C.site}.`;
  return svgDoc({ w: W, h: H, label, defs: defs.join(''), body: body.join('\n'), font: SANS });
}

// ------------------------------------------------------------------ run
fs.mkdirSync(OUT, { recursive: true });
const svg = banner();
fs.writeFileSync(path.join(OUT, 'banner.svg'), svg);
console.log('linkedin/banner.svg');

if (process.argv.includes('--png')) {
  const require = createRequire(import.meta.url);
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  const shot = async (file, scale, overlay = '') => {
    const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
    await p.setContent(`<body style="margin:0;background:#fff"><div style="position:relative;width:${W}px;height:${H}px">${svg}${overlay}</div></body>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, file), clip: { x: 0, y: 0, width: W, height: H } });
    await p.close();
    console.log('linkedin/' + file);
  };
  await shot('banner.png', 1);
  await shot('banner@2x.png', 2);
  // Where LinkedIn puts the profile photo (desktop), and the sides a phone may crop.
  await shot('avatar-check.png', 1, `<svg style="position:absolute;left:0;top:0" width="${W}" height="${H}"><circle cx="190" cy="350" r="150" fill="#e11d48" fill-opacity=".45" stroke="#e11d48" stroke-width="2"/><path d="M192 0V${H}M1392 0V${H}" stroke="#e11d48" stroke-width="1.5" stroke-dasharray="8 6"/></svg>`);
  await b.close();
}
