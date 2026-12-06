// Cards in the look of the apps themselves: the real App Store screenshots of
// Popote, Marmotti and Méli for Ciboulot, the watercolour garden and two
// screens of the app for My Little Garden. Same build as the other cards.
import { FONT, esc, r1, wrap, dataUri, svgDoc } from './lib/svg.mjs';
import { crew } from './lib/build.mjs';

const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
const PHONE = 300 / 475;

const LOOK = {
  ciboulot: {
    paper: '#fbf7f1', ink: '#2a2118', text: '#5a4c3f', accent: '#9a5f12', line: '#e6dccf', button: '#9a5f12',
    ground: () => `<image href="${dataUri('ciboulot/bg.jpg')}" width="100%" height="100%" preserveAspectRatio="none"/>`,
    pics: ['ciboulot/popote.jpg', 'ciboulot/marmotti.jpg', 'ciboulot/meli.jpg'],
  },
  'my-little-garden': {
    paper: '#f8f4ea', ink: '#2b4a47', text: '#4f6662', accent: '#27635f', title: '#e2557f', line: '#e4dccb', button: '#e2557f',
    scene: 'mlg/scene.jpg',
    pics: ['mlg/jardin.jpg', 'mlg/voix.jpg'],
  },
};

function phone(B, src, x, y, w, at, k) {
  const h = w / PHONE;
  return B.fade(`<g transform="translate(${r1(x)},${r1(y)})"><rect x="2" y="6" width="${r1(w)}" height="${r1(h)}" rx="${r1(w * 0.12)}" fill="#000" opacity=".16" filter="url(#ash)"/><image href="${dataUri(src)}" width="${r1(w)}" height="${r1(h)}" preserveAspectRatio="xMidYMin slice" clip-path="url(#ap${k})"/></g>`, at, 0.35);
}

function visual(B, L, W, H, narrow, t0) {
  let defs = '', g = '';
  const clips = [];
  const ph = (src, x, y, w, i) => {
    const h = w / PHONE;
    clips.push(`<clipPath id="ap${i}"><rect width="${r1(w)}" height="${r1(h)}" rx="${r1(w * 0.12)}"/></clipPath>`);
    return phone(B, src, x, y, w, t0 + 1.0 + i * 0.14, i);
  };
  if (L.scene) {
    const sw = narrow ? W + 40 : 640, sh = sw * 422 / 900;
    const sx = narrow ? -20 : W - sw + 20, sy = H - sh;
    g += `<image href="${dataUri(L.scene)}" x="${r1(sx)}" y="${r1(sy)}" width="${r1(sw)}" height="${r1(sh)}"/>`;
  }
  const n = L.pics.length;
  const w = narrow ? (n === 3 ? 118 : 104) : (n === 3 ? 140 : 122);
  const gap = narrow ? 16 : 18;
  const tot = n * w + (n - 1) * gap;
  const x0 = narrow ? (n === 3 ? (W - tot) / 2 : W - tot - 22) : W - tot - 30;
  const y0 = n === 3 ? 22 : 30;
  const phones = L.pics.map((src, i) => ph(src, x0 + i * (w + gap), y0, w, i)).join('');
  defs += clips.join('') + `<filter id="ash" x="-30%" y="-20%" width="160%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>`;
  return { defs, ground: g, phones };
}

export function appsCard(p, { narrow = false, t0 = 0 } = {}) {
  const L = LOOK[p.id];
  const W = narrow ? 480 : 900;
  const tx = narrow ? 22 : 34;
  const strip = 200;
  const top = narrow ? strip : 0;
  const desc = wrap(p.text, narrow ? 64 : 52);
  const yType = top + (narrow ? 36 : 50), yTitle = yType + 37, yDesc = yTitle + 30, lh = 20;
  const yTags = yDesc + desc.length * lh - 4, th = 24;
  let H;

  let x = tx;
  const tagList = [];
  for (const t of p.tags) {
    const w = Math.round(t.length * 6.4 + 24);
    tagList.push({ x: x + w / 2, y: yTags + th / 2, m: `<rect x="${x + 0.5}" y="${yTags + 0.5}" width="${w}" height="${th}" rx="${th / 2}" fill="#fff" stroke="${L.line}"/><text x="${x + w / 2}" y="${yTags + 16.5}" font-size="12" font-weight="500" fill="${L.ink}" text-anchor="middle">${esc(t)}</text>` });
    x += w + 7;
  }
  const link = host(p.url), lw = Math.round(link.length * 6.9 + 44);
  const n = L.pics.length, pw = n === 3 ? 140 : 122;
  const limit = narrow ? W - 22 : W - 30 - (n * pw + (n - 1) * 18) - 18;
  let lx = x + 4, ly = yTags;
  if (lx + lw > limit) { lx = tx; ly = yTags + th + 10; }
  const linkM = `<rect x="${lx}" y="${ly}" width="${lw}" height="${th + 1}" rx="${(th + 1) / 2}" fill="${L.button}"/><text x="${lx + 14}" y="${ly + 16.5}" font-size="12.5" font-weight="700" fill="#fff">${esc(link)}</text><text class="go" x="${lx + lw - 16}" y="${ly + 16.5}" font-size="13" font-weight="700" fill="#fff">→</text>`;
  tagList.push({ x: lx + lw / 2, y: ly + th / 2, m: linkM });
  H = narrow ? ly + th + 26 : Math.max(250, ly + th + 34);

  const K = crew({ id: 'a', W, H, t0 });
  const { B } = K;
  K.sketch(10);
  const v = visual(B, L, W, narrow ? strip : H, narrow, t0);
  const typeEl = B.type(K.IB, `<text x="${tx}" y="${yType}" font-size="11" font-weight="700" letter-spacing="1.6" fill="${L.accent}">${esc(p.type)}</text>`, [tx - 2, yType - 12, p.type.length * 9 + 12, 17], t0 + 0.9, 0.16);
  const nameEl = B.type(K.IB, `<text x="${tx}" y="${yTitle}" font-size="27" font-weight="800" letter-spacing="-.6" fill="${L.title || L.ink}">${esc(p.title)}</text>`, [tx - 4, yTitle - 28, 20 + p.title.length * 16.5, 38], t0 + 1.12, 0.3);
  const descEl = B.typeLines(K.IB, desc.map((l, i) => `<text x="${tx}" y="${yDesc + i * lh}" font-size="13.5" fill="${L.text}">${esc(l)}</text>`), desc.map((l, i) => [tx - 2, yDesc + i * lh - 14, l.length * 6.9 + 14, lh + 1]), t0 + 1.48, 0.24);
  const text = `${typeEl}${nameEl}${descEl}${K.tags(tagList, 1.48 + desc.length * 0.24 + 0.05, 0.09)}`;
  K.AR.go(t0 + 0.95, narrow ? W * 0.5 : W - 200, narrow ? 100 : 120).wait(t0 + 1.4);

  const css = `.go{animation:go 2.4s cubic-bezier(.32,.72,0,1) infinite}@keyframes go{0%,55%,100%{transform:translateX(0)}75%{transform:translateX(4px)}}`;
  let defs = `<clipPath id="ac"><rect width="${W}" height="${H}" rx="10"/></clipPath>${v.defs}`;
  const bg = L.ground ? L.ground() : '';
  let body;
  if (narrow) {
    defs += `<linearGradient id="af" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.paper}" stop-opacity="0"/><stop offset="1" stop-color="${L.paper}"/></linearGradient>`;
    body = K.ground(`<rect width="${W}" height="${H}" fill="${L.paper}"/><svg width="${W}" height="${strip}" overflow="hidden">${bg}${v.ground}</svg><rect y="${strip - 40}" width="${W}" height="40" fill="url(#af)"/>`, W * 0.3, 90) +
      `<svg width="${W}" height="${strip}" overflow="hidden">${v.phones}</svg>${B.fade(`<rect y="${strip - 22}" width="${W}" height="22" fill="url(#af)"/>`, t0 + 1.2, 0.3)}
${text}`;
  } else {
    defs += `<linearGradient id="af"><stop offset="0" stop-color="${L.paper}" stop-opacity=".97"/><stop offset=".38" stop-color="${L.paper}" stop-opacity=".93"/><stop offset=".56" stop-color="${L.paper}" stop-opacity=".45"/><stop offset=".72" stop-color="${L.paper}" stop-opacity="0"/></linearGradient>`;
    body = K.ground(`<rect width="${W}" height="${H}" fill="${L.paper}"/>${bg}${v.ground}<rect width="${W}" height="${H}" fill="url(#af)"/>`, tx + 170, H * 0.55) + `
${v.phones}
${text}`;
  }
  const fin = K.done();
  return svgDoc({ w: W, h: H, label: `${p.title}. ${p.text}`, css: css + fin.css, defs: defs + fin.defs, body: `<g clip-path="url(#ac)">${body}</g>
${B.fade(`<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="9.5" fill="none" stroke="${L.line}"/>`, t0 + 0.7, 0.3)}${fin.over}`, font: FONT.sans });
}
