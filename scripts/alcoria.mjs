// Featured card for Alcoria (alcoria.fr), in the company's own colours: night
// ground, gold symbol. The symbol is the charte geometry (four quarter-discs of
// radius 38 on the corners of a square, each turned by 14 degrees), extruded
// and pitched like a pinwheel, then rotated and projected here at build time.
// A quarter turn maps the symbol onto itself, so one loop is 90 degrees.
import { esc, r1, wrap, lines, svgDoc } from './lib/svg.mjs';
import * as T3 from './lib/three.mjs';

const C = { nuit: '#0e1733', papier: '#efede8', or: '#e9c46a', pale: '#f6e7bd', fonce: '#8f6a17', ombre: '#4a3608' };
const F = {
  titre: "'Red Hat Display','Helvetica Neue',Helvetica,Arial,sans-serif",
  texte: "'Red Hat Text','Helvetica Neue',Helvetica,Arial,sans-serif",
  mono: "'Red Hat Mono',ui-monospace,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace",
  marque: "'Instrument Sans','Helvetica Neue',Helvetica,Arial,sans-serif",
};
const DEG = Math.PI / 180;
const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');

// ------------------------------------------------------------- the symbol
const SYM = { corners: [[16, 16], [84, 16], [84, 84], [16, 84]], radius: 38, turn: 14, unit: 45 };
const R = SYM.radius / SYM.unit;

function frame(k) {
  const [x, y] = SYM.corners[k];
  const c = [(x - 50) / SYM.unit, -(y - 50) / SYM.unit];
  const a0 = -(-SYM.turn + 90 * k) * DEG, a1 = a0 - 90 * DEG, mid = (a0 + a1) / 2;
  const d = (4 * Math.SQRT2 * R) / (3 * Math.PI);
  return { c, a0, a1, g: [c[0] + d * Math.cos(mid), c[1] + d * Math.sin(mid)] };
}
const inside = (k, x, y) => {
  const f = frame(k), vx = x - f.c[0], vy = y - f.c[1];
  if (vx * vx + vy * vy > R * R) return false;
  let a = Math.atan2(vy, vx) - f.a1;
  a = ((a % T3.TAU) + T3.TAU) % T3.TAU;
  return a <= Math.PI / 2;
};

/** Rotation by angle a around unit axis u (Rodrigues). */
const axisRot = (u, a) => {
  const [x, y, z] = u, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]];
};
const mv = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);

/** One convex piece of blade k: the sector from angle b0 to b1, extruded, pitched around the blade's radial axis. */
function piece(k, b0, b1, { depth, pitch, seg }) {
  const f = frame(k);
  const pts = [f.c];
  for (let i = 0; i <= seg; i++) { const a = b0 + ((b1 - b0) * i) / seg; pts.push([f.c[0] + R * Math.cos(a), f.c[1] + R * Math.sin(a)]); }
  const l = Math.hypot(...f.g), M = axisRot([f.g[0] / l, f.g[1] / l, 0], pitch);
  const V = [];
  for (const z of [-depth / 2, depth / 2]) for (const [x, y] of pts) {
    const p = mv(M, [x - f.g[0], y - f.g[1], z]);
    V.push([p[0] + f.g[0], p[1] + f.g[1], p[2]]);
  }
  return T3.convex(V);
}

/** The pieces in painter's order for a camera in front: each blade sits on the previous one, and blade 0, cut in two, both starts and closes the cycle. */
function symbol(opt) {
  const f0 = frame(0), m = (f0.a0 + f0.a1) / 2;
  // which half of blade 0 lies under blade 1 ?
  const hit = (b0, b1) => { let n = 0; for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const a = b0 + ((b1 - b0) * i) / 12, r = (R * j) / 12; if (inside(1, f0.c[0] + r * Math.cos(a), f0.c[1] + r * Math.sin(a))) n++; } return n; };
  const firstUnder = hit(f0.a0, m) > hit(m, f0.a1);
  const half = { seg: opt.seg / 2 };
  const under = piece(0, ...(firstUnder ? [f0.a0, m] : [m, f0.a1]), { ...opt, ...half });
  const over = piece(0, ...(firstUnder ? [m, f0.a1] : [f0.a0, m]), { ...opt, ...half });
  const full = (k) => { const f = frame(k); return piece(k, f.a0, f.a1, opt); };
  // the cut itself is not a face of the symbol
  const n = half.seg + 2;
  const uncut = (mesh, j) => ({ ...mesh, F: mesh.F.filter((f) => !f.idx.every((i) => i % n === 0 || i % n === j)) });
  return [uncut(under, firstUnder ? n - 1 : 1), full(1), full(2), full(3), uncut(over, firstUnder ? 1 : n - 1)];
}

const shade = (l) => (l < 0.3 ? T3.mix(C.ombre, C.fonce, l / 0.3) : l < 0.76 ? T3.mix(C.fonce, C.or, (l - 0.3) / 0.46) : T3.mix(C.or, C.pale, Math.min(1, (l - 0.76) / 0.24)));
const anim = (attr, vals, dur) => `<animate attributeName="${attr}" dur="${dur}s" repeatCount="indefinite" values="${vals.join(';')}"/>`;
const same = (a) => a.every((v) => v === a[0]);

/** Flat-shaded, back-face culled. Fill and hairline stroke both follow `color`, so facets leave no seams. */
function gold(pieces, { cx, cy, s, dur, N, rot, light }) {
  const L = light.map((x) => x / Math.hypot(...light));
  let mo = '', st = '';
  for (const mesh of pieces) {
    const K = T3.keys(mesh, { cx, cy, s, D: 4.2, N, rot });
    mesh.F.forEach((f, fi) => {
      const op = K.map((k) => (k.front[fi] ? 1 : 0));
      if (!op.includes(1)) return; // never faces the camera
      const pts = K.map((k) => f.idx.map((i) => `${r1(k.P[i][0])},${r1(k.P[i][1])}`).join(' '));
      const col = K.map((k) => shade(Math.max(0, k.Nf[fi][0] * L[0] + k.Nf[fi][1] * L[1] + k.Nf[fi][2] * L[2])));
      mo += `<polygon points="${pts[0]}" color="${col[0]}"${op[0] ? '' : ' opacity="0"'}>${anim('points', pts, dur)}${same(col) ? '' : anim('color', col, dur)}${same(op) ? '' : anim('opacity', op, dur)}</polygon>`;
      if (op[0]) st += `<polygon points="${pts[0]}" color="${col[0]}"/>`;
    });
  }
  return `<g fill="currentColor" stroke="currentColor" stroke-width=".7" stroke-linejoin="round"><g class="mo">${mo}</g><g class="st">${st}</g></g>`;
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

/** The Plough from its real coordinates (RA in hours, declination in degrees). Alcor sits next to Mizar, in the handle; the gap is widened so it reads at this size. */
function plough(x, y, w) {
  const S = [[11.062, 61.75], [11.031, 56.38], [11.897, 53.69], [12.257, 57.03], [12.900, 55.96], [13.399, 54.93], [13.792, 49.31]];
  const P = S.map(([ra, d]) => [-(ra * 15) * Math.cos(56 * DEG), -d]);
  const minX = Math.min(...P.map((p) => p[0])), maxX = Math.max(...P.map((p) => p[0])), minY = Math.min(...P.map((p) => p[1]));
  const k = w / (maxX - minX);
  const Q = P.map(([px, py]) => [x + (px - minX) * k, y + (py - minY) * k]);
  const path = `M${[0, 1, 2, 3, 0].map((i) => `${r1(Q[i][0])} ${r1(Q[i][1])}`).join('L')}M${[3, 4, 5, 6].map((i) => `${r1(Q[i][0])} ${r1(Q[i][1])}`).join('L')}`;
  const [mx, my] = Q[5], ax = mx - 7.5, ay = my - 6.5;
  return `<path d="${path}" fill="none" stroke="${C.papier}" stroke-opacity=".2" stroke-width=".8"/>
<g fill="${C.papier}">${Q.map(([qx, qy], i) => `<circle cx="${r1(qx)}" cy="${r1(qy)}" r="${i === 5 ? 2 : 1.6}" opacity=".85"/>`).join('')}</g>
<circle class="alc" cx="${r1(ax)}" cy="${r1(ay)}" r="1.7" fill="${C.or}"/><circle class="halo" cx="${r1(ax)}" cy="${r1(ay)}" r="5" fill="none" stroke="${C.or}" stroke-width=".8"/>
<path d="M${r1(ax - 4)} ${r1(ay - 5)}L${r1(ax - 12)} ${r1(ay - 15)}" stroke="${C.or}" stroke-opacity=".55" stroke-width=".8"/>
<text x="${r1(ax - 14)}" y="${r1(ay - 19)}" font-family="${F.mono}" font-size="10" letter-spacing="1" fill="${C.or}" text-anchor="middle">Alcor</text>`;
}

// ---------------------------------------------------------------- the card
export function alcoriaCard(p, { narrow = false } = {}) {
  const W = narrow ? 480 : 900;
  const tx = narrow ? 26 : 42;
  const sceneH = 178; // narrow only: the sky strip above the text
  const cx = narrow ? 342 : 728, cy = narrow ? 92 : 128, s = narrow ? 82 : 112;
  const DUR = 9, N = 24;

  // text
  const top = narrow ? sceneH : 0;
  const yType = top + (narrow ? 34 : 54), yName = yType + (narrow ? 46 : 52), yLead = yName + (narrow ? 30 : 33), yDesc = yLead + 27, lh = 21;
  const desc = wrap(p.text, narrow ? 62 : 68);
  // tags flow, the gold link last
  const yTags0 = yDesc + desc.length * lh - 1, th = 26, maxX = narrow ? W - tx : 560;
  let x = tx, y = yTags0, tags = '';
  const place = (w) => { if (x + w > maxX) { x = tx; y += th + 8; } const at = x; x += w + 8; return at; };
  for (const t of p.tags) {
    const w = Math.round(t.length * 6.6 + 24), at = place(w);
    tags += `<rect x="${at + 0.5}" y="${y + 0.5}" width="${w}" height="${th}" rx="${th / 2}" fill="none" stroke="${C.papier}" stroke-opacity=".26"/><text x="${at + w / 2}" y="${y + 17.5}" font-size="12" fill="${C.papier}" fill-opacity=".9" text-anchor="middle">${esc(t)}</text>`;
  }
  const link = host(p.url), lw = Math.round(link.length * 7 + 46), lat = place(lw);
  tags += `<rect x="${lat}" y="${y}" width="${lw + 1}" height="${th + 1}" rx="${(th + 1) / 2}" fill="${C.or}"/><text x="${lat + 14}" y="${y + 18}" font-size="12.5" font-weight="700" fill="#151514">${esc(link)}</text><text class="go" x="${lat + lw - 22}" y="${y + 18}" font-size="13" font-weight="700" fill="#151514">→</text>`;
  const H = narrow ? y + th + 30 : 260;

  // 3D symbol
  const pieces = symbol({ depth: 0.1, pitch: 11 * DEG, seg: 10 });
  const rot = (t) => T3.compose(T3.Ry(-0.42 + 0.1 * Math.sin(t * T3.TAU)), T3.Rx(-0.62 + 0.09 * Math.cos(t * T3.TAU)), T3.Rz(-t * Math.PI / 2));
  const sym = gold(pieces, { cx, cy, s, dur: DUR, N, rot, light: [-0.8, 0.55, 0.2] });

  const css = `.tw{animation:tw 5s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.15}50%{opacity:.8}}` +
    `.alc{animation:alc 3.6s ease-in-out infinite}@keyframes alc{0%,100%{opacity:.55}50%{opacity:1}}` +
    `.halo{transform-box:fill-box;transform-origin:center;animation:halo 3.6s ease-out infinite}@keyframes halo{0%{transform:scale(.4);opacity:.7}70%,100%{transform:scale(1.7);opacity:0}}` +
    `.lum{transform-box:fill-box;transform-origin:center;animation:lum ${DUR}s ease-in-out infinite}@keyframes lum{0%,100%{transform:scale(.82);opacity:.75}50%{transform:scale(1.12);opacity:1}}` +
    `.dive{transform-box:fill-box;transform-origin:center;animation:dive ${DUR}s cubic-bezier(.3,0,.7,1) infinite}@keyframes dive{0%{transform:scale(.12);opacity:0}12%{opacity:.32}100%{transform:scale(1);opacity:0}}` +
    `.go{animation:go 2.4s cubic-bezier(.32,.72,0,1) infinite}@keyframes go{0%,55%,100%{transform:translateX(0)}75%{transform:translateX(4px)}}`;
  const defs = `<clipPath id="ac"><rect width="${W}" height="${H}" rx="12"/></clipPath>` +
    `<radialGradient id="al"><stop offset="0" stop-color="${C.pale}" stop-opacity=".95"/><stop offset=".22" stop-color="${C.or}" stop-opacity=".5"/><stop offset=".6" stop-color="${C.or}" stop-opacity=".1"/><stop offset="1" stop-color="${C.or}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="an" cx="${r1((cx / W) * 100)}%" cy="${r1((cy / H) * 100)}%" r="${narrow ? 70 : 46}%"><stop offset="0" stop-color="#1a2752"/><stop offset="1" stop-color="${C.nuit}"/></radialGradient>`;

  // the sky: no stars under the symbol, fewer behind the text
  const far = (px, py) => Math.hypot(px - cx, (py - cy) * 1.2) > s * 1.12;
  const sky = narrow
    ? stars(70, [0, 0, W, sceneH], 11, far)
    : stars(64, [560, 0, W, H], 11, far) + stars(26, [300, 8, 600, 118], 23, (px, py) => !(px < 330 && py > 60));
  const dip = narrow ? plough(64, 62, 150) : plough(402, 50, 150);
  const rx = s * 1.5, ry = rx * 0.78;
  const body = `<g clip-path="url(#ac)"><rect width="${W}" height="${H}" fill="${C.nuit}"/><rect width="${W}" height="${H}" fill="url(#an)"/>
${sky}
${dip}
<g fill="none" stroke="${C.or}" stroke-width="1"><ellipse class="dive" cx="${cx}" cy="${cy}" rx="${r1(rx)}" ry="${r1(ry)}"/><ellipse class="dive" style="animation-delay:-${DUR / 2}s" cx="${cx}" cy="${cy}" rx="${r1(rx)}" ry="${r1(ry)}"/></g>
<circle class="lum" cx="${cx}" cy="${cy}" r="${r1(s * 0.62)}" fill="url(#al)"/>
${sym}
<text x="${tx}" y="${yType}" font-family="${F.mono}" font-size="11" font-weight="500" letter-spacing="1.6" fill="${C.or}">${esc(p.type)}</text>
<text x="${tx - 2}" y="${yName}" font-family="${F.marque}" font-size="${narrow ? 42 : 48}" font-weight="500" letter-spacing="-1.2" fill="${C.papier}">${esc(p.title.toLowerCase())}</text>
<text x="${tx}" y="${yLead}" font-family="${F.titre}" font-size="${narrow ? 16 : 17}" font-weight="700" letter-spacing="-.2" fill="${C.papier}">${esc(p.lead)}</text>
${lines(desc, tx, yDesc, lh, `font-size="14.5" fill="${C.papier}" fill-opacity=".76"`)}
${tags}</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="11.5" fill="none" stroke="${C.papier}" stroke-opacity=".17"/>`;
  return svgDoc({ w: W, h: H, label: `${p.title}. ${p.lead} ${p.text}`, css, defs, body, font: F.texte });
}
