// Featured card for Alcoria (alcoria.fr), in the company's own colours: night
// ground, gold symbol. The symbol is the flat mark of the charte, the exact
// path of the site's favicon. It turns slowly in its own plane (a quarter turn
// maps it onto itself, so one loop is 90 degrees), a light breathes in the
// middle and a sheen crosses it now and then.
import { esc, r1, wrap, svgDoc } from './lib/svg.mjs';
import { crew } from './lib/build.mjs';

const C = { nuit: '#0e1733', papier: '#efede8', or: '#e9c46a', pale: '#f6e7bd' };
const F = {
  titre: "'Red Hat Display','Helvetica Neue',Helvetica,Arial,sans-serif",
  texte: "'Red Hat Text','Helvetica Neue',Helvetica,Arial,sans-serif",
  mono: "'Red Hat Mono',ui-monospace,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace",
};
const DEG = Math.PI / 180;
const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');

// ------------------------------------------------------------- the brand
// apps/site/public/favicon.svg, viewBox 4.8 4.8 90.4 90.4, centre (50,50).
const MARK = 'M16.00 16.00 L52.87 6.81 A38 38 0 0 1 25.20 52.87Z M84.00 16.00 L93.19 52.87 A38 38 0 0 1 47.13 25.20Z M84.00 84.00 L47.13 93.19 A38 38 0 0 1 74.80 47.13Z M16.00 84.00 L6.81 47.13 A38 38 0 0 1 52.87 74.80Z';
// The wordmark "alcoria": Instrument Sans 500, letter-spacing -0.025em, as
// outlines (1000 units per em, baseline at y=0), so it does not depend on the
// reader having the font.
const WORD = { w: 2959, d: 'M389 0Q384 -19 382 -42Q381 -65 381 -98H376V-341Q376 -390 352 -414Q327 -439 274 -439Q223 -439 192 -419Q162 -399 157 -362H58Q65 -434 123 -477Q181 -520 278 -520Q378 -520 428 -474Q478 -427 478 -337V-98Q478 -75 481 -51Q484 -27 490 0ZM213 10Q135 10 89 -28Q43 -67 43 -133Q43 -201 92 -240Q140 -280 231 -294L399 -321V-248L247 -224Q196 -216 170 -197Q145 -178 145 -142Q145 -107 168 -90Q192 -72 237 -72Q297 -72 336 -101Q376 -130 376 -174L389 -100Q371 -47 325 -18Q279 10 213 10ZM594 0V-720H698V0ZM1031 10Q958 10 901 -24Q844 -59 812 -119Q779 -179 779 -256Q779 -333 812 -392Q844 -452 901 -486Q958 -520 1030 -520Q1091 -520 1139 -497Q1187 -474 1218 -433Q1249 -392 1258 -336H1160Q1150 -381 1116 -408Q1083 -435 1032 -435Q988 -435 955 -413Q922 -391 904 -351Q886 -311 886 -256Q886 -202 904 -161Q922 -120 955 -98Q988 -75 1033 -75Q1082 -75 1116 -102Q1151 -128 1161 -173H1259Q1249 -118 1218 -77Q1186 -36 1138 -13Q1090 10 1031 10ZM1559 10Q1481 10 1422 -24Q1363 -59 1330 -120Q1297 -180 1297 -257Q1297 -335 1330 -394Q1364 -453 1422 -486Q1481 -520 1559 -520Q1638 -520 1697 -486Q1756 -453 1788 -394Q1821 -335 1821 -257Q1821 -180 1788 -120Q1756 -59 1697 -24Q1638 10 1559 10ZM1559 -75Q1606 -75 1640 -98Q1675 -121 1695 -162Q1715 -203 1715 -258Q1715 -340 1672 -388Q1628 -435 1559 -435Q1491 -435 1448 -387Q1404 -339 1404 -258Q1404 -203 1424 -162Q1443 -121 1478 -98Q1514 -75 1559 -75ZM1903 0V-510H2002V-383H2007V0ZM2007 -266 1994 -387Q2012 -452 2056 -486Q2100 -520 2161 -520Q2184 -520 2193 -516V-418Q2188 -420 2179 -420Q2170 -421 2157 -421Q2082 -421 2044 -382Q2007 -343 2007 -266ZM2261 0V-510H2365V0ZM2256 -610V-727H2371V-610ZM2802 0Q2797 -19 2796 -42Q2794 -65 2794 -98H2789V-341Q2789 -390 2764 -414Q2740 -439 2687 -439Q2636 -439 2606 -419Q2575 -399 2570 -362H2471Q2478 -434 2536 -477Q2594 -520 2691 -520Q2791 -520 2841 -474Q2891 -427 2891 -337V-98Q2891 -75 2894 -51Q2897 -27 2903 0ZM2626 10Q2548 10 2502 -28Q2456 -67 2456 -133Q2456 -201 2504 -240Q2553 -280 2644 -294L2812 -321V-248L2660 -224Q2609 -216 2584 -197Q2558 -178 2558 -142Q2558 -107 2582 -90Q2605 -72 2650 -72Q2710 -72 2750 -101Q2789 -130 2789 -174L2802 -100Q2784 -47 2738 -18Q2692 10 2626 10Z' };

/** The site's lockup: symbol 1.18em, gap .42em, wordmark. x,y = left end of the baseline. */
function lockup(x, y, em, ink) {
  const m = 1.18 * em, k = m / 90.4, cyM = y - 0.265 * em;
  return `<path transform="translate(${r1(x)},${r1(cyM - m / 2)}) scale(${k.toFixed(4)}) translate(-4.8,-4.8)" d="${MARK}" fill="${C.or}"/>` +
    `<path transform="translate(${r1(x + m + 0.42 * em)},${y}) scale(${(em / 1000).toFixed(4)})" d="${WORD.d}" fill="${ink}"/>`;
}

// ---------------------------------------------------------------- the sky
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/** Faint stars in a box, a few of them twinkling. keep(x,y) -> false to leave a spot empty. */
function stars(n, [x0, y0, x1, y1], seed, keep = () => true) {
  const rnd = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), r = 0.45 + rnd() * rnd() * 1.1, o = 0.16 + rnd() * 0.42, tw = rnd() < 0.2;
    if (!keep(x, y)) continue;
    out += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r.toFixed(2)}" opacity="${o.toFixed(2)}"${tw ? ` class="tw" style="animation-delay:-${(rnd() * 5).toFixed(1)}s"` : ''}/>`;
  }
  return `<g fill="${C.papier}">${out}</g>`;
}

/** The Plough from its real coordinates (RA in hours, declination in degrees): seven stars, no names. */
function plough(x, y, w) {
  const S = [[11.062, 61.75], [11.031, 56.38], [11.897, 53.69], [12.257, 57.03], [12.900, 55.96], [13.399, 54.93], [13.792, 49.31]];
  const P = S.map(([ra, d]) => [-(ra * 15) * Math.cos(56 * DEG), -d]);
  const minX = Math.min(...P.map((p) => p[0])), maxX = Math.max(...P.map((p) => p[0])), minY = Math.min(...P.map((p) => p[1]));
  const k = w / (maxX - minX);
  const Q = P.map(([px, py]) => [x + (px - minX) * k, y + (py - minY) * k]);
  const path = `M${[0, 1, 2, 3, 0].map((i) => `${r1(Q[i][0])} ${r1(Q[i][1])}`).join('L')}M${[3, 4, 5, 6].map((i) => `${r1(Q[i][0])} ${r1(Q[i][1])}`).join('L')}`;
  return `<path d="${path}" fill="none" stroke="${C.papier}" stroke-opacity=".2" stroke-width=".8"/>
<g fill="${C.papier}">${Q.map(([qx, qy]) => `<circle cx="${r1(qx)}" cy="${r1(qy)}" r="1.6" opacity=".85"/>`).join('')}</g>`;
}

// ---------------------------------------------------------------- the card
export function alcoriaCard(p, { narrow = false, t0 = 0 } = {}) {
  const W = narrow ? 480 : 900;
  const tx = narrow ? 26 : 42;
  const sceneH = 178; // narrow only: the sky strip above the text
  const cx = narrow ? 344 : 734, cy = narrow ? 90 : 130, R = narrow ? 58 : 80; // R: half the symbol's width
  const TURN = 20, BREATH = 6, SHEEN = 10;

  // text
  const top = narrow ? sceneH : 0;
  const yType = top + (narrow ? 34 : 52), yName = yType + (narrow ? 48 : 54), yLead = yName + (narrow ? 34 : 38), yDesc = yLead + 27, lh = 21;
  const desc = wrap(p.text, narrow ? 62 : 68);
  // tags flow, the gold link last
  const yTags0 = yDesc + desc.length * lh - 1, th = 26, maxX = narrow ? W - tx : 560;
  let x = tx, y = yTags0;
  const tagList = [];
  const place = (w) => { if (x + w > maxX) { x = tx; y += th + 8; } const at = x; x += w + 8; return at; };
  for (const t of p.tags) {
    const w = Math.round(t.length * 6.6 + 24), at = place(w);
    tagList.push({ x: at + w / 2, y: y + th / 2, m: `<rect x="${at + 0.5}" y="${y + 0.5}" width="${w}" height="${th}" rx="${th / 2}" fill="none" stroke="${C.papier}" stroke-opacity=".26"/><text x="${at + w / 2}" y="${y + 17.5}" font-size="12" fill="${C.papier}" fill-opacity=".9" text-anchor="middle">${esc(t)}</text>` });
  }
  const link = host(p.url), lw = Math.round(link.length * 7 + 46), lat = place(lw);
  tagList.push({ x: lat + lw / 2, y: y + th / 2, m: `<rect x="${lat}" y="${y}" width="${lw + 1}" height="${th + 1}" rx="${(th + 1) / 2}" fill="${C.or}"/><text x="${lat + 14}" y="${y + 18}" font-size="12.5" font-weight="700" fill="#151514">${esc(link)}</text><text class="go" x="${lat + lw - 22}" y="${y + 18}" font-size="13" font-weight="700" fill="#151514">→</text>` });
  const H = narrow ? y + th + 30 : 264;

  // the symbol, drawn around the origin so that it turns on its centre
  const k = (2 * R) / 90.4;
  const mark = `<path transform="translate(-50,-50)" d="${MARK}"/>`;
  const sym = `<g transform="translate(${cx},${cy}) scale(${k.toFixed(4)})"><g class="turn"><g fill="${C.or}">${mark}</g>` +
    // the sheen stays upright while the symbol turns under it: clipped by the turning symbol, turned back by as much
    `<g clip-path="url(#am)"><g class="back"><rect class="sheen" x="-20" y="-80" width="40" height="160" fill="url(#as)"/></g></g></g></g>`;

  const css = `.tw{animation:tw 5s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.15}50%{opacity:.8}}` +
    `.turn{animation:turn ${TURN}s linear infinite}@keyframes turn{to{transform:rotate(90deg)}}` +
    `.back{animation:back ${TURN}s linear infinite}@keyframes back{to{transform:rotate(-90deg)}}` +
    `.sheen{opacity:0;animation:sheen ${SHEEN}s linear infinite}@keyframes sheen{0%,60%{opacity:0;transform:rotate(24deg) translateX(-80px)}64%{opacity:1}84%{opacity:1}88%,100%{opacity:0;transform:rotate(24deg) translateX(80px)}}` +
    `.lum{transform-box:fill-box;transform-origin:center;animation:lum ${BREATH}s ease-in-out infinite}@keyframes lum{0%,100%{transform:scale(.8);opacity:.85}50%{transform:scale(1.06);opacity:1}}` +
    `.aur{animation:aur ${BREATH}s ease-in-out infinite}@keyframes aur{0%,100%{opacity:.5}50%{opacity:1}}` +
    `.go{animation:go 2.4s cubic-bezier(.32,.72,0,1) infinite}@keyframes go{0%,55%,100%{transform:translateX(0)}75%{transform:translateX(4px)}}`;
  const defs = `<clipPath id="ac"><rect width="${W}" height="${H}" rx="12"/></clipPath><clipPath id="am">${mark}</clipPath>` +
    `<linearGradient id="as"><stop offset="0" stop-color="${C.pale}" stop-opacity="0"/><stop offset=".5" stop-color="#fffaf0" stop-opacity=".62"/><stop offset="1" stop-color="${C.pale}" stop-opacity="0"/></linearGradient>` +
    `<radialGradient id="al"><stop offset="0" stop-color="#fffaf0"/><stop offset=".3" stop-color="#fbeec9"/><stop offset=".55" stop-color="#f1d58f" stop-opacity=".9"/><stop offset=".8" stop-color="${C.or}" stop-opacity=".45"/><stop offset="1" stop-color="${C.or}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="ab"><stop offset="0" stop-color="#fff6dc" stop-opacity=".55"/><stop offset=".4" stop-color="${C.pale}" stop-opacity=".22"/><stop offset="1" stop-color="${C.pale}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="au"><stop offset="0" stop-color="${C.or}" stop-opacity=".2"/><stop offset=".5" stop-color="${C.or}" stop-opacity=".07"/><stop offset="1" stop-color="${C.or}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="an" cx="${r1((cx / W) * 100)}%" cy="${r1((cy / H) * 100)}%" r="${narrow ? 70 : 46}%"><stop offset="0" stop-color="#1a2752"/><stop offset="1" stop-color="${C.nuit}"/></radialGradient>`;

  // the sky: no stars under the symbol, fewer behind the text
  const far = (px, py) => Math.hypot(px - cx, py - cy) > R * 1.5;
  const sky = narrow
    ? stars(70, [0, 0, W, sceneH], 11, far)
    : stars(64, [560, 0, W, H], 11, far) + stars(26, [300, 8, 600, 118], 23, (px, py) => !(px < 330 && py > 60));
  const dip = narrow ? plough(58, 62, 150) : plough(408, 50, 150);
  // the build: sketch, pour the night, light the symbol, type, click
  const K = crew({ id: 'k', W, H, t0 });
  const { B } = K;
  K.sketch(12);
  const night = K.ground(`<rect width="${W}" height="${H}" fill="${C.nuit}"/><rect width="${W}" height="${H}" fill="url(#an)"/>
${sky}
${dip}
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="11.5" fill="none" stroke="${C.papier}" stroke-opacity=".17"/>`, narrow ? W * 0.3 : tx + 170, narrow ? 110 : H * 0.55);
  K.AR.go(t0 + 0.95, cx - R * 0.2, cy - R * 0.1).wait(t0 + 1.3);
  const symbol = B.fade(`<circle class="aur" cx="${cx}" cy="${cy}" r="${r1(R * 2.1)}" fill="url(#au)"/>`, t0 + 1.0, 0.6) +
    B.pop(`<circle class="lum" cx="${cx}" cy="${cy}" r="${r1(R * 0.36)}" fill="url(#al)"/>
${sym}
<circle class="lum" cx="${cx}" cy="${cy}" r="${r1(R * 0.66)}" fill="url(#ab)"/>`, cx, cy, t0 + 0.97, 0.5);
  const em = narrow ? 38 : 42;
  const typeEl = B.type(K.IB, `<text x="${tx}" y="${yType}" font-family="${F.mono}" font-size="11" font-weight="500" letter-spacing="1.6" fill="${C.or}">${esc(p.type)}</text>`, [tx - 2, yType - 12, p.type.length * 9 + 12, 17], t0 + 0.9, 0.16);
  const nameEl = B.type(K.IB, lockup(tx, yName, em, C.papier), [tx - 4, yName - em * 1.0, em * 4.9, em * 1.45], t0 + 1.12, 0.3);
  const leadEl = B.type(K.IB, `<text x="${tx}" y="${yLead}" font-family="${F.titre}" font-size="${narrow ? 16 : 17}" font-weight="700" letter-spacing="-.2" fill="${C.papier}">${esc(p.lead)}</text>`, [tx - 2, yLead - 17, p.lead.length * 9.4 + 14, 24], t0 + 1.48, 0.26);
  const descEl = B.typeLines(K.IB, desc.map((l, i) => `<text x="${tx}" y="${yDesc + i * lh}" font-size="14.5" fill="${C.papier}" fill-opacity=".76">${esc(l)}</text>`), desc.map((l, i) => [tx - 2, yDesc + i * lh - 15, l.length * 7.4 + 14, lh + 2]), t0 + 1.8, 0.24);
  const tags = K.tags(tagList, 1.8 + desc.length * 0.24 + 0.05, 0.09);
  const fin = K.done();
  const body = `<g clip-path="url(#ac)">${night}
${symbol}
${typeEl}${nameEl}${leadEl}
${descEl}
${tags}</g>
${fin.over}`;
  return svgDoc({ w: W, h: H, label: `${p.title}. ${p.lead} ${p.text}`, css: css + fin.css, defs: defs + fin.defs, body, font: F.texte });
}
