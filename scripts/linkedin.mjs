// LinkedIn profile banner (1584x396): the same collage as the README hero.
// Paper base with the text, Cathode (who holds the remote) standing above the
// photo, and the three other themes as patches on the right: a blueprint
// sheet, a terminal window and a Win95 window. One Blip only, on the paper;
// his place on the sheet is a dashed outline.
// The SVG is animated like the hero; the PNGs are taken with reduced motion,
// which is every patch at rest.
//   node scripts/linkedin.mjs          -> linkedin/banner.svg
//   node scripts/linkedin.mjs --png    -> + banner.png, banner@2x.png, avatar-check.png (needs Playwright)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT, FONT, esc, blip, cathode, svgDoc, BLINK_CSS } from './lib/svg.mjs';
import { zones } from './lib/zones.mjs';

const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/config.json'), 'utf8'));
const OUT = path.join(ROOT, 'linkedin');
const W = 1584, H = 396;
const SANS = `'Inter Display',Inter,${FONT.sans}`;
const MONO = `'JetBrains Mono',${FONT.mono}`;
// apps/site/public/favicon.svg of alcoria.fr (same path as scripts/alcoria.mjs).
const MARK = 'M16.00 16.00 L52.87 6.81 A38 38 0 0 1 25.20 52.87Z M84.00 16.00 L93.19 52.87 A38 38 0 0 1 47.13 25.20Z M84.00 84.00 L47.13 93.19 A38 38 0 0 1 74.80 47.13Z M16.00 84.00 L6.81 47.13 A38 38 0 0 1 52.87 74.80Z';
const ALCORIA = { nuit: '#0e1733', or: '#e9c46a' };

// ---------------------------------------------------------------- layout
// LinkedIn's photo covers about x 40-340 from y 200 down; phones may crop the
// sides, so the text stays inside the central 1200 px (x 192-1392).
const S = 4;                 // Cathode and the paper Blip (24x24 grid -> 96 px)
const KX = 238, KY = 88;     // Cathode, top-left, clear of the profile photo
const TX = 420;              // text column
const GROUND = 352;          // where the paper Blip stands
const SHEET = { x: 948, y: 30, w: 344, h: 204, rot: -1.2, fs: 11, prism: { cx: 1150, cy: 128, s: 60 }, blipAt: { x: 976, y: 84, s: 3 } };
const TERM = { x: 884, y: 212, w: 350, h: 140, fs: 12.5, torus: { cx: 1176, cy: 294, s: 42 } };
const WIN = { x: 1270, y: 70, w: 260, h: 186 };
const BX = 1262;             // the paper Blip, between the terminal and the right edge

export function banner() {
  const C = cfg.me;
  const [role, craft] = C.title.split(' · ');
  const ink = '#2c2825', teal = '#3d7a73';
  const Z = zones({ mono: MONO });
  const patches = `${Z.blueprint(SHEET)}
${Z.win95({ ...WIN, specs: C.specs, title: C.site })}
${Z.terminal({ ...TERM, specs: C.specs })}`;
  const defs = [`<pattern id="pdot" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1" fill="${ink}" fill-opacity=".13"/></pattern>`, ...Z.defs];
  const body = `<rect width="${W}" height="${H}" fill="#f8f7f4"/><rect width="${W}" height="${H}" fill="url(#pdot)"/>
<g font-family="${SANS}">
<text x="${TX - 2}" y="160" font-size="42" font-weight="700" fill="${ink}" letter-spacing="-1.1">${esc(role)}</text>
<text x="${TX - 1}" y="206" font-size="34" font-weight="400" fill="#5c5650" letter-spacing="-.5">${esc(craft)}</text>
</g>
<rect x="${TX}" y="230" width="44" height="3" fill="${teal}"/>
<g transform="translate(${TX},254)"><rect width="26" height="26" rx="6" fill="${ALCORIA.nuit}"/><path transform="translate(5,5) scale(${(16 / 90.4).toFixed(4)}) translate(-4.8,-4.8)" d="${MARK}" fill="${ALCORIA.or}"/></g>
<text x="${TX + 38}" y="274.5" font-family="${MONO}" font-size="21" fill="#5c5650"><tspan fill="${ink}" font-weight="500">${esc(C.alcoria || 'alcoria.fr')}</tspan><tspan fill="#a39b91"> · </tspan>${esc(C.site)}</text>
<path d="M226 ${KY + 22 * S + 0.5}h118" stroke="${ink}" stroke-width="1.5"/>
<g fill="${ink}" opacity=".55" shape-rendering="crispEdges"><rect x="${KX + 19 * S + 6}" y="${KY - 2}" width="4" height="4"/><rect x="${KX + 19 * S + 14}" y="${KY - 10}" width="4" height="4"/><rect x="${KX + 19 * S + 14}" y="${KY + 6}" width="4" height="4"/></g>
${cathode(KX, KY, S)}
${patches}
<path d="M${BX - 4} ${GROUND + 0.5}h${24 * S + 30}" stroke="${ink}" stroke-width="1.5"/>
${blip('default', BX, GROUND - 23 * S, S)}`;
  const label = `${C.title}. alcoria.fr, ${C.site}.`;
  return svgDoc({ w: W, h: H, label, css: BLINK_CSS + Z.css, defs: defs.join(''), body, font: SANS });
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
    const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: scale, reducedMotion: 'reduce' });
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
