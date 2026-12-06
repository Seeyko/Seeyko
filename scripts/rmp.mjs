// Ride My Park card, in the product's own look: its grey map of Paris (the
// Seine in blue) as the ground, its logo, its round pins dropping on spots,
// and Blip riding the quays. The scene is drawn once, in the wide card's
// coordinates; the narrow card shows a slice of it above the text.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, FONT, esc, r1, wrap, blipSkate, dataUri, svgDoc } from './lib/svg.mjs';
import { crew } from './lib/build.mjs';

const C = { ink: '#242526', text: '#4d5157', soft: '#7b8087', blue: '#1d7fb3', line: '#d9dde3' };
const PIN = { park: '#259dd7', street: '#6f8fd6', shop: '#ffb819', event: '#ee6fd8' };
const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');

// brand/rmp/rmp-logo.svg: 1000x1000 artboard, the mark sits in x 174..814, y 363..652.
const LOGO = { d: [...fs.readFileSync(path.join(ROOT, 'brand/rmp/rmp-logo.svg'), 'utf8').matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(''), x: 174, y: 363, w: 640, h: 289 };
/** The mark, w pixels wide, top-left at x,y. */
const logo = (x, y, w, fill) => `<use href="#rl" transform="translate(${r1(x)},${r1(y)}) scale(${(w / LOGO.w).toFixed(4)}) translate(${-LOGO.x},${-LOGO.y})" fill="${fill}"/>`;

const MAP = { w: 900, h: 216 }; // brand/rmp/map-card.jpg (1100x264), shown at this size
const DUR = 10;

/** A pin of the app: white drop, coloured disc, the mark in white. x,y = the tip. */
function pin(x, y, colour, delay) {
  return `<ellipse class="psh" style="animation-delay:${delay}s" cx="${x}" cy="${y}" rx="5.5" ry="1.8" fill="${C.ink}" opacity=".22"/>` +
    `<g class="pin" style="animation-delay:${delay}s"><g transform="translate(${x},${y})"><path d="M0 0C-3 -5-10.5 -8.5-10.5 -17a10.5 10.5 0 1 1 21 0C10.5 -8.5 3 -5 0 0z" fill="#fff" stroke="${C.ink}" stroke-opacity=".16" stroke-width=".8"/><circle cy="-17" r="7.8" fill="${colour}"/>${logo(-5.2, -19.4, 10.4, '#fff')}</g></g>`;
}

function scene() {
  // the left bank quay, upstream to downstream on this crop
  const route = 'M470 34C505 46 560 62 596 78S630 96 640 116 690 186 716 222';
  const pins = [[586, 150, PIN.park], [668, 46, PIN.street], [744, 88, PIN.shop], [824, 164, PIN.park], [856, 70, PIN.event], [792, 34, PIN.park]];
  const rider = `<g transform="translate(-26,-52)"><ellipse cx="26" cy="53" rx="17" ry="3" fill="${C.ink}" opacity=".2"/>${blipSkate(0, 0, 0.54)}</g>`;
  const css = `.pin{animation:pin ${DUR}s cubic-bezier(.3,1.4,.5,1) infinite both}@keyframes pin{0%,3%{transform:translateY(-34px);opacity:0}5%{opacity:1}9%,90%{transform:translateY(0);opacity:1}95%,100%{transform:translateY(0);opacity:0}}` +
    `.psh{transform-box:fill-box;transform-origin:center;animation:psh ${DUR}s ease-out infinite both}@keyframes psh{0%,3%{transform:scale(.2);opacity:0}9%,90%{transform:scale(1);opacity:.22}95%,100%{transform:scale(1);opacity:0}}` +
    `.rt{animation:rt 1.4s linear infinite}@keyframes rt{to{stroke-dashoffset:-18}}`;
  const map = `<image href="${dataUri('rmp/map-card.jpg')}" width="${MAP.w}" height="${MAP.h}" preserveAspectRatio="none"/>`;
  const over = `<path class="rt" d="${route}" fill="none" stroke="url(#rr)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 8"/>
${pins.map(([x, y, c], i) => pin(x, y, c, (0.5 + i * 0.42).toFixed(2))).join('')}
<g class="mo" opacity="0"><animateMotion dur="${DUR}s" repeatCount="indefinite" path="${route}" keyPoints=".12;.12;1;1" keyTimes="0;.3;.92;1" calcMode="linear"/><animate attributeName="opacity" dur="${DUR}s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;.3;.36;.84;.9;1"/>${rider}</g>
<g class="st" transform="translate(636,108)">${rider}</g>`;
  return { css, map, over };
}

export function rmpCard(p, { narrow = false, t0 = 0 } = {}) {
  const W = narrow ? 480 : 900;
  const tx = narrow ? 22 : 34;
  const strip = 176; // narrow only: height of the map above the text
  const top = narrow ? strip : 0;
  const desc = wrap(p.text, narrow ? 64 : 74);
  const yType = top + (narrow ? 36 : 44), yTitle = yType + 37, yDesc = yTitle + 30, lh = 20;
  const yTags = yDesc + desc.length * lh - 4, th = 24;
  const H = narrow ? yTags + th + 26 : 212;
  const s = scene();

  // tags, then the link as the app's blue button
  let x = tx;
  const tagList = [];
  for (const t of p.tags) {
    const w = Math.round(t.length * 6.4 + 24);
    tagList.push({ x: x + w / 2, y: yTags + th / 2, m: `<rect x="${x + 0.5}" y="${yTags + 0.5}" width="${w}" height="${th}" rx="${th / 2}" fill="#fff" stroke="${C.line}"/><text x="${x + w / 2}" y="${yTags + 16.5}" font-size="12" font-weight="500" fill="${C.ink}" text-anchor="middle">${esc(t)}</text>` });
    x += w + 7;
  }
  const link = host(p.url), lw = Math.round(link.length * 6.9 + 44);
  tagList.push({ x: x + 4 + lw / 2, y: yTags + th / 2, m: `<rect x="${x + 4}" y="${yTags}" width="${lw}" height="${th + 1}" rx="${(th + 1) / 2}" fill="${C.blue}"/><text x="${x + 18}" y="${yTags + 16.5}" font-size="12.5" font-weight="700" fill="#fff">${esc(link)}</text><text class="go" x="${x + lw - 16}" y="${yTags + 16.5}" font-size="13" font-weight="700" fill="#fff">→</text>` });

  // the build: sketch, pour the map, drop the pins, type, click
  const K = crew({ id: 'k', W, H, t0 });
  const { B } = K;
  K.sketch(10);
  const lgW = 44, lgH = (lgW * LOGO.h) / LOGO.w;
  const typeEl = B.type(K.IB, `<text x="${tx}" y="${yType}" font-size="11" font-weight="700" letter-spacing="1.6" fill="${C.blue}">${esc(p.type)}</text>`, [tx - 2, yType - 12, p.type.length * 9 + 12, 17], t0 + 0.9, 0.16);
  const nameEl = B.type(K.IB, `${logo(tx, yTitle - lgH + 1.5, lgW, C.ink)}
<text x="${tx + lgW + 11}" y="${yTitle}" font-size="27" font-weight="800" letter-spacing="-.6" fill="${C.ink}">${esc(p.title)}</text>`, [tx - 4, yTitle - 28, lgW + 20 + p.title.length * 16.5, 38], t0 + 1.12, 0.3);
  const descEl = B.typeLines(K.IB, desc.map((l, i) => `<text x="${tx}" y="${yDesc + i * lh}" font-size="13.5" fill="${C.text}">${esc(l)}</text>`), desc.map((l, i) => [tx - 2, yDesc + i * lh - 14, l.length * 6.9 + 14, lh + 1]), t0 + 1.48, 0.24);
  const text = `${typeEl}${nameEl}${descEl}${K.tags(tagList, 1.48 + desc.length * 0.24 + 0.05, 0.09)}`;
  K.AR.go(t0 + 1.0, narrow ? W * 0.62 : 640, narrow ? 90 : 108).wait(t0 + 1.4);
  const live = B.fade(s.over, t0 + 1.05, 0.35);

  const css = s.css + `.go{animation:go 2.4s cubic-bezier(.32,.72,0,1) infinite}@keyframes go{0%,55%,100%{transform:translateX(0)}75%{transform:translateX(4px)}}`;
  let defs = `<clipPath id="rc"><rect width="${W}" height="${H}" rx="10"/></clipPath><path id="rl" d="${LOGO.d}"/><linearGradient id="rr" gradientUnits="userSpaceOnUse" x1="470" x2="570"><stop offset="0" stop-color="${C.blue}" stop-opacity="0"/><stop offset="1" stop-color="${C.blue}"/></linearGradient>`;
  let body;
  if (narrow) {
    defs += `<linearGradient id="rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>`;
    body = K.ground(`<rect width="${W}" height="${H}" fill="#fff"/><svg width="${W}" height="${strip}" viewBox="410 8 ${W} ${strip}" overflow="hidden">${s.map}</svg>`, W * 0.3, 90) + `<svg width="${W}" height="${strip}" viewBox="410 8 ${W} ${strip}" overflow="hidden">${live}</svg>
` + B.fade(`<rect y="${strip - 34}" width="${W}" height="34" fill="url(#rf)"/>`, t0 + 0.6, 0.3) + `
${text}`;
  } else {
    defs += `<linearGradient id="rf"><stop offset="0" stop-color="#fff" stop-opacity=".86"/><stop offset=".45" stop-color="#fff" stop-opacity=".82"/><stop offset=".62" stop-color="#fff" stop-opacity=".5"/><stop offset=".76" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    body = K.ground(`<rect width="${W}" height="${H}" fill="#f4f4f6"/>${s.map}
<rect width="${W}" height="${H}" fill="url(#rf)"/><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="9.5" fill="none" stroke="${C.line}"/>`, tx + 170, H * 0.55) + `
${live}
${text}`;
  }
  const fin = K.done();
  return svgDoc({ w: W, h: H, label: `${p.title}. ${p.text}`, css: css + fin.css, defs: defs + fin.defs, body: `<g clip-path="url(#rc)">${body}</g>
${narrow ? B.fade(`<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="9.5" fill="none" stroke="${C.line}"/>`, t0 + 0.7, 0.3) : ''}${fin.over}`, font: FONT.sans });
}
