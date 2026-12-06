// Cards in the look of the apps themselves. Ciboulot: slices of real phones
// (Popote listening to a recipe, Marmotti on a call), on the card's own paper.
// My Little Garden: a Moonjar picture of the garden and the frog game.
import { FONT, esc, r1, wrap, dataUri, svgDoc } from './lib/svg.mjs';
import { crew } from './lib/build.mjs';

const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');

const LOOK = {
  ciboulot: { paper: '#fbf7f1', ink: '#2a2118', text: '#5a4c3f', accent: '#9a5f12', line: '#e6dccf', button: '#9a5f12', w: 524, wrap: 46,
    slices: [{ pic: 'ciboulot/popote.jpg', w: 230, h: 158, at: 'mid' }, { pic: 'ciboulot/marmotti.jpg', w: 270, h: 191, at: 'bottom' }] },
  'my-little-garden': { paper: '#f8f4ea', ink: '#2b4a47', text: '#4f6662', accent: '#27635f', title: '#e2557f', line: '#e4dccb', button: '#e2557f', pic: 'mlg/card.jpg', w: 480 },
};

/** The Moonjar picture of the app, on the right of the wide card or across the top of the narrow one. */
function picture(B, L, W, H, narrow, t0) {
  if (L.slices) {
    const k = narrow ? Math.min(1, (W - 36 - 16) / L.slices.reduce((s, c) => s + c.w, 0)) : 1;
    let x = narrow ? 18 : W - 24 - L.slices.reduce((s, c) => s + c.w * k, 0) - 20 * (L.slices.length - 1);
    return L.slices.map((c, i) => {
      const w = c.w * k, h = c.h * k, y = c.at === 'bottom' ? H - h : (H - h) / 2;
      const m = `<image href="${dataUri(c.pic)}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"/>`;
      x += w + (narrow ? 16 : 20);
      return B.fade(m, t0 + 0.9 + i * 0.18, 0.4);
    }).join('');
  }
  const ratio = L.w / 250;
  const w = narrow ? W : L.w, h = narrow ? W / ratio : H;
  const x = narrow ? 0 : W - w, y = narrow ? H - h : 0;
  return B.fade(`<image href="${dataUri(L.pic)}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" preserveAspectRatio="xMaxYMid slice"/>`, t0 + 0.9, 0.4);
}

export function appsCard(p, { narrow = false, t0 = 0 } = {}) {
  const L = LOOK[p.id];
  const W = narrow ? 480 : 900;
  const tx = narrow ? 22 : 34;
  const strip = 200;
  const top = narrow ? strip : 0;
  const desc = wrap(p.text, narrow ? 64 : L.wrap || 52);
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
  const limit = narrow ? W - 22 : W - L.w - 10;
  let lx = x + 4, ly = yTags;
  if (lx + lw > limit) { lx = tx; ly = yTags + th + 10; }
  const linkM = `<rect x="${lx}" y="${ly}" width="${lw}" height="${th + 1}" rx="${(th + 1) / 2}" fill="${L.button}"/><text x="${lx + 14}" y="${ly + 16.5}" font-size="12.5" font-weight="700" fill="#fff">${esc(link)}</text><text class="go" x="${lx + lw - 16}" y="${ly + 16.5}" font-size="13" font-weight="700" fill="#fff">→</text>`;
  tagList.push({ x: lx + lw / 2, y: ly + th / 2, m: linkM });
  H = narrow ? ly + th + 26 : Math.max(250, ly + th + 34);

  const K = crew({ id: 'a', W, H, t0 });
  const { B } = K;
  K.sketch(10);
  const pic = picture(B, L, W, narrow ? strip : H, narrow, t0);
  const typeEl = B.type(K.IB, `<text x="${tx}" y="${yType}" font-size="11" font-weight="700" letter-spacing="1.6" fill="${L.accent}">${esc(p.type)}</text>`, [tx - 2, yType - 12, p.type.length * 9 + 12, 17], t0 + 0.9, 0.16);
  const nameEl = B.type(K.IB, `<text x="${tx}" y="${yTitle}" font-size="27" font-weight="800" letter-spacing="-.6" fill="${L.title || L.ink}">${esc(p.title)}</text>`, [tx - 4, yTitle - 28, 20 + p.title.length * 16.5, 38], t0 + 1.12, 0.3);
  const descEl = B.typeLines(K.IB, desc.map((l, i) => `<text x="${tx}" y="${yDesc + i * lh}" font-size="13.5" fill="${L.text}">${esc(l)}</text>`), desc.map((l, i) => [tx - 2, yDesc + i * lh - 14, l.length * 6.9 + 14, lh + 1]), t0 + 1.48, 0.24);
  const text = `${typeEl}${nameEl}${descEl}${K.tags(tagList, 1.48 + desc.length * 0.24 + 0.05, 0.09)}`;
  K.AR.go(t0 + 0.95, narrow ? W * 0.5 : W - 200, narrow ? 100 : 120).wait(t0 + 1.4);

  const css = `.go{animation:go 2.4s cubic-bezier(.32,.72,0,1) infinite}@keyframes go{0%,55%,100%{transform:translateX(0)}75%{transform:translateX(4px)}}`;
  let defs = `<clipPath id="ac"><rect width="${W}" height="${H}" rx="10"/></clipPath>`;
  let body;
  if (narrow) {
    defs += `<linearGradient id="af" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.paper}" stop-opacity="0"/><stop offset="1" stop-color="${L.paper}"/></linearGradient>`;
    body = K.ground(`<rect width="${W}" height="${H}" fill="${L.paper}"/>`, W * 0.3, 90) +
      `<svg width="${W}" height="${strip}" overflow="hidden">${pic}</svg>${B.fade(`<rect y="${strip - 22}" width="${W}" height="22" fill="url(#af)"/>`, t0 + 1.2, 0.3)}
${text}`;
  } else {
    defs += `<linearGradient id="af"><stop offset="0" stop-color="${L.paper}"/><stop offset=".14" stop-color="${L.paper}" stop-opacity="0"/></linearGradient>`;
    body = K.ground(`<rect width="${W}" height="${H}" fill="${L.paper}"/>`, tx + 170, H * 0.55) + `
${pic}${L.slices ? '' : `<rect x="${W - L.w}" width="${L.w}" height="${H}" fill="url(#af)"/>`}
${text}`;
  }
  const fin = K.done();
  return svgDoc({ w: W, h: H, label: `${p.title}. ${p.text}`, css: css + fin.css, defs: defs + fin.defs, body: `<g clip-path="url(#ac)">${body}</g>
${B.fade(`<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="9.5" fill="none" stroke="${L.line}"/>`, t0 + 0.7, 0.3)}${fin.over}`, font: FONT.sans });
}
