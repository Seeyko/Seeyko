// Real 3D for SVG-as-<img>: geometry is rotated and perspective-projected
// here, at build time, and written out as SMIL keyframes (the browser only
// interpolates 2D points). No CSS 3D, no JS at runtime.
import { r1 } from './svg.mjs';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mul = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const app = (M, v) => M.map((r) => dot(r, v));
export const Rx = (a) => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]];
export const Ry = (a) => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];
export const Rz = (a) => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
export const compose = (...Ms) => Ms.reduce(mul);
const TAU = Math.PI * 2;

/** Faces + edges of a convex point set (brute force hull, merges coplanar faces). */
export function convex(V) {
  const c = V.reduce((a, v) => [a[0] + v[0] / V.length, a[1] + v[1] / V.length, a[2] + v[2] / V.length], [0, 0, 0]);
  const seen = new Set();
  const F = [];
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) for (let k = j + 1; k < V.length; k++) {
    let n = cross(sub(V[j], V[i]), sub(V[k], V[i]));
    if (Math.hypot(...n) < 1e-9) continue;
    n = norm(n);
    if (dot(n, sub(V[i], c)) < 0) n = n.map((x) => -x);
    const on = [];
    let ok = true;
    for (let m = 0; m < V.length; m++) {
      const d = dot(n, sub(V[m], V[i]));
      if (d > 1e-6) { ok = false; break; }
      if (d > -1e-6) on.push(m);
    }
    if (!ok) continue;
    const key = on.join(',');
    if (seen.has(key)) continue;
    seen.add(key);
    // order around the face centre, counter-clockwise seen from outside
    const fc = on.reduce((a, m) => [a[0] + V[m][0] / on.length, a[1] + V[m][1] / on.length, a[2] + V[m][2] / on.length], [0, 0, 0]);
    const u = norm(sub(V[on[0]], fc));
    const w = cross(n, u);
    on.sort((a, b) => Math.atan2(dot(sub(V[a], fc), w), dot(sub(V[a], fc), u)) - Math.atan2(dot(sub(V[b], fc), w), dot(sub(V[b], fc), u)));
    F.push({ idx: on, n });
  }
  const E = new Map();
  F.forEach((f, fi) => f.idx.forEach((a, i) => {
    const b = f.idx[(i + 1) % f.idx.length];
    const key = a < b ? `${a},${b}` : `${b},${a}`;
    if (!E.has(key)) E.set(key, { a: Math.min(a, b), b: Math.max(a, b), f: [] });
    E.get(key).f.push(fi);
  }));
  return { V, F, E: [...E.values()] };
}

export function icosahedron() {
  const p = (1 + Math.sqrt(5)) / 2;
  const V = [];
  for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) { V.push([0, s1, s2 * p], [s1, s2 * p, 0], [s1 * p, 0, s2]); }
  const l = Math.hypot(1, p);
  return convex(V.map((v) => v.map((x) => x / l)));
}
export function cube() {
  const V = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V.push([x * 0.6, y * 0.6, z * 0.6]);
  return convex(V);
}
/** Waypoint diamond: tall octahedron. */
export function diamond() {
  return convex([[0, 1.05, 0], [0, -1.05, 0], [0.62, 0, 0], [-0.62, 0, 0], [0, 0, 0.62], [0, 0, -0.62]]);
}
/** Blip's cursor silhouette (24-grid outline) extruded into a prism. */
export function cursorPrism() {
  // outline in sprite pixels: tip (6,1), slope to (18,12), body down to y=21
  const pts = [[6, 1], [18, 12], [18, 21], [6, 21]];
  const V = [];
  for (const z of [-0.36, 0.36]) for (const [x, y] of pts) V.push([(x - 12) / 11, -(y - 11.5) / 11, z]);
  return convex(V);
}
export function torus(nu = 12, nv = 6, R = 0.72, r = 0.3) {
  const V = [], E = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const u = (i / nu) * TAU, v = (j / nv) * TAU;
    V.push([(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)]);
    E.push({ a: i * nv + j, b: i * nv + ((j + 1) % nv) }, { a: i * nv + j, b: ((i + 1) % nu) * nv + j });
  }
  return { V, E, F: [] };
}
/** Heart outline extruded: two outlines and the ribs between them. */
export function heartWire(n = 30, depth = 0.26) {
  const V = [], E = [];
  for (const z of [-depth, depth]) for (let i = 0; i < n; i++) {
    const t = (i / n) * TAU, s = Math.sin(t);
    V.push([(16 * s * s * s) / 17, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5) / 17, z]);
  }
  for (let i = 0; i < n; i++) {
    E.push({ a: i, b: (i + 1) % n }, { a: n + i, b: n + ((i + 1) % n) });
    if (i % 2 === 0) E.push({ a: i, b: n + i });
  }
  return { V, E, F: [] };
}
/** Points on the heart surface the site uses (Taubin), y up. */
export function heartCloud(n = 120) {
  const f = (x, y, z) => Math.pow(x * x + 2.25 * y * y + z * z - 1, 3) - x * x * z * z * z - 0.1125 * y * y * z * z * z;
  const P = [];
  for (let i = 0; i < n; i++) {
    const t = Math.acos(1 - (2 * (i + 0.5)) / n), ph = i * Math.PI * (3 - Math.sqrt(5));
    const d = [Math.sin(t) * Math.cos(ph), Math.sin(t) * Math.sin(ph), Math.cos(t)];
    let lo = 0, hi = 2.2;
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (f(d[0] * m, d[1] * m, d[2] * m) < 0) lo = m; else hi = m; }
    P.push([d[0] * lo * 0.8, d[2] * lo * 0.8 - 0.08, d[1] * lo * 0.8]);
  }
  return { V: P, E: [], F: [] };
}

/**
 * Rotate + project every vertex for N keyframes of one loop.
 * rot(t) -> 3x3 matrix, t in [0,1). Returns N+1 keys (last == first).
 */
export function keys(mesh, { cx, cy, s, D = 4, N = 24, rot }) {
  const out = [];
  for (let k = 0; k <= N; k++) {
    const M = rot((k % N) / N);
    const W = mesh.V.map((v) => app(M, v));
    const P = W.map(([x, y, z]) => { const f = D / (D - z); return [cx + s * x * f, cy - s * y * f, z]; });
    const Nf = mesh.F.map((f) => app(M, f.n));
    const front = mesh.F.map((f) => {
      let a = 0;
      for (let i = 0; i < f.idx.length; i++) { const p = P[f.idx[i]], q = P[f.idx[(i + 1) % f.idx.length]]; a += p[0] * q[1] - q[0] * p[1]; }
      return a < 0; // screen y points down
    });
    out.push({ P, Nf, front });
  }
  return out;
}

const anim = (attr, vals, dur, extra = '') => `<animate attributeName="${attr}" dur="${dur}s" repeatCount="indefinite" values="${vals.join(';')}"${extra}/>`;
const allSame = (a) => a.every((v) => v === a[0]);
/** Wrap animated markup with a static twin for prefers-reduced-motion. */
const both = (mo, st) => `<g class="mo">${mo}</g><g class="st">${st}</g>`;

/** Every edge drawn, nearer edges brighter. */
export function wire(mesh, K, { dur, stroke, width = 1.4, far = 0.16, near = 1, attrs = '' }) {
  const zr = Math.max(...mesh.V.map((v) => Math.hypot(...v)));
  let mo = '', st = '';
  for (const e of mesh.E) {
    const d = K.map((k) => `M${r1(k.P[e.a][0])} ${r1(k.P[e.a][1])}L${r1(k.P[e.b][0])} ${r1(k.P[e.b][1])}`);
    const o = K.map((k) => { const z = (k.P[e.a][2] + k.P[e.b][2]) / 2; return (far + (near - far) * Math.min(1, Math.max(0, (z + zr) / (2 * zr)))).toFixed(2); });
    mo += `<path d="${d[0]}" stroke-opacity="${o[0]}">${anim('d', d, dur)}${allSame(o) ? '' : anim('stroke-opacity', o, dur)}</path>`;
    st += `<path d="${d[0]}" stroke-opacity="${o[0]}"/>`;
  }
  return `<g fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${attrs}>${both(mo, st)}</g>`;
}

const hex = (c) => '#' + c.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('');
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => hex(rgb(a).map((x, i) => x + (rgb(b)[i] - x) * t));

/** Flat-shaded convex solid with back-face culling. shade(faceIndex, light 0..1) -> colour. */
export function solid(mesh, K, { dur, shade, stroke = 'none', width = 1.2, light = [-0.45, 0.7, 0.55], attrs = '' }) {
  const L = norm(light);
  let mo = '', st = '';
  mesh.F.forEach((f, fi) => {
    const pts = K.map((k) => f.idx.map((i) => `${r1(k.P[i][0])},${r1(k.P[i][1])}`).join(' '));
    const col = K.map((k) => shade(fi, Math.max(0, dot(k.Nf[fi], L))));
    const op = K.map((k) => (k.front[fi] ? 1 : 0));
    const a = anim('points', pts, dur) + (allSame(col) ? '' : anim('fill', col, dur)) + (allSame(op) ? '' : anim('opacity', op, dur));
    mo += `<polygon points="${pts[0]}" fill="${col[0]}" opacity="${op[0]}">${a}</polygon>`;
    if (op[0]) st += `<polygon points="${pts[0]}" fill="${col[0]}"/>`;
  });
  return `<g stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" ${attrs}>${both(mo, st)}</g>`;
}

/** Technical-drawing look: visible edges solid, hidden edges dashed. */
export function hiddenLine(mesh, K, { dur, stroke, width = 1.5, dash = '4 4', hidden = 0.5, attrs = '' }) {
  let mo = '', st = '';
  for (const e of mesh.E) {
    const d = K.map((k) => `M${r1(k.P[e.a][0])} ${r1(k.P[e.a][1])}L${r1(k.P[e.b][0])} ${r1(k.P[e.b][1])}`);
    const vis = K.map((k) => (e.f.some((fi) => k.front[fi]) ? 1 : 0));
    const hid = vis.map((v) => (v ? 0 : hidden));
    const ad = anim('d', d, dur);
    mo += `<path d="${d[0]}" opacity="${vis[0]}">${ad}${anim('opacity', vis, dur)}</path><path d="${d[0]}" stroke-dasharray="${dash}" stroke-width="${width * 0.7}" opacity="${hid[0]}">${ad}${anim('opacity', hid, dur)}</path>`;
    st += `<path d="${d[0]}"${vis[0] ? '' : ` stroke-dasharray="${dash}" opacity="${hidden}"`}/>`;
  }
  return `<g fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${attrs}>${both(mo, st)}</g>`;
}

/** Depth-sized dots. colour(i) -> fill. */
export function cloud(mesh, K, { dur, colour, rMin = 0.8, rMax = 2.6 }) {
  const zr = Math.max(...mesh.V.map((v) => Math.hypot(...v)));
  let mo = '', st = '';
  mesh.V.forEach((_, i) => {
    const cx = K.map((k) => r1(k.P[i][0])), cy = K.map((k) => r1(k.P[i][1]));
    const t = K.map((k) => Math.min(1, Math.max(0, (k.P[i][2] + zr) / (2 * zr))));
    const rr = t.map((v) => (rMin + (rMax - rMin) * v).toFixed(1)), op = t.map((v) => (0.25 + 0.75 * v).toFixed(2));
    const base = `cx="${cx[0]}" cy="${cy[0]}" r="${rr[0]}" fill="${colour(i)}" opacity="${op[0]}"`;
    mo += `<circle ${base}>${anim('cx', cx, dur)}${allSame(cy) ? '' : anim('cy', cy, dur)}${anim('r', rr, dur)}${anim('opacity', op, dur)}</circle>`;
    st += `<circle ${base}/>`;
  });
  return both(mo, st);
}
export const spinY = (tilt = 0.35, roll = 0) => (t) => compose(Rz(roll), Rx(tilt), Ry(t * TAU));
export const tumble = (tilt = 0.5) => (t) => compose(Rx(tilt + t * TAU), Ry(t * TAU));
export { TAU };
