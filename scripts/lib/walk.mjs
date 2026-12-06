// The one Blip of the hero, on a looping walk through the theme patches.
//
// He is drawn once per theme skin, every copy on the same nested motion
// (x, y, carry, size, squash, facing, glitch). Each copy is clipped to the
// shape of its patch (the paper copy to everything that is not a patch), so
// the edge of a patch cuts him cleanly while he crosses it: the part of his
// body already inside wears the new skin.
//
// The route is written in cycle seconds with hop / walk / jump; the module
// then samples it to find when he is across an edge (for the glitch frames)
// and when he is half inside each patch (for Cathode's zap).
// At rest (no animation, reduced motion) he stands at `home`, in paper skin.
import { r1, blip } from './svg.mjs';

const EASE = { lin: 'linear', io: 'cubic-bezier(.6,0,.2,1)', up: 'cubic-bezier(.5,1,.89,1)', down: 'cubic-bezier(.11,0,.5,0)', out: 'cubic-bezier(.16,1,.3,1)', hold: 'step-end' };
const bez = (name) => {
  if (name === 'lin') return (u) => u;
  const [x1, y1, x2, y2] = EASE[name].match(/-?[\d.]+/g).map(Number);
  const f = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return (u) => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (f(x1, x2, m) < u) lo = m; else hi = m; } return f(y1, y2, (lo + hi) / 2); };
};
const EV = Object.fromEntries(Object.keys(EASE).filter((k) => k !== 'hold').map((k) => [k, bez(k)]));

function track(v0) {
  const p = [{ t: 0, v: v0, e: 'lin' }];
  const h = {
    p,
    get v() { return p[p.length - 1].v; },
    get t() { return p[p.length - 1].t; },
    /** be at v at time t, travelling with ease e since the previous point */
    to(t, v, e = 'lin') { if (t < h.t - 1e-6) throw new Error(`walk: time goes back (${t} < ${h.t})`); if (Math.abs(t - h.t) < 1e-6) p.pop(); p.push({ t, v, e }); return h; },
    /** do not move until t */
    stay(t) { if (t > h.t + 1e-6) p.push({ t, v: h.v, e: 'lin' }); return h; },
    at(t) {
      let i = p.length - 2;
      while (i > 0 && p[i].t > t) i--;
      const a = p[i], b = p[i + 1];
      if (!b || t >= b.t) return (b || a).v;
      if (b.e === 'hold') return a.v;
      return a.v + (b.v - a.v) * EV[b.e]((t - a.t) / (b.t - a.t));
    },
  };
  return h;
}

/**
 * @param TT, D    cycle length and its start after page load (seconds)
 * @param home     { x, y }: feet centre at rest
 * @param patches  { term: {x,y,w,h}, sheet: {x,y,w,h,rot}, win: {x,y,w,h} } (win lies over sheet)
 * @param carry    class that moves with the Win95 window when it is dragged
 */
export function walker({ TT, D, id = 'w', W, H, home, patches, carry = '' }) {
  const X = track(home.x), Y = track(home.y), K = track(1);
  const Q = track([1, 1]), F = track(1);
  const pct = (s) => +((Math.min(TT, Math.max(0, s)) / TT) * 100).toFixed(3) + '%';
  // squash keys may cut short the recovery of the move before
  const sq = (t, sx, sy, e = 'lin') => { while (Q.p.length > 1 && Q.t >= t - 1e-6) Q.p.pop(); return Q.to(t, [sx, sy], e); };
  const land = (t, hard = 1) => { sq(t, 1 - 0.08 * hard, 1 + 0.1 * hard); sq(t + 0.05, 1 + 0.16 * hard, 1 - 0.18 * hard, 'out'); sq(t + 0.22, 1, 1, 'io'); };

  const api = {
    get x() { return X.v; }, get y() { return Y.v; },
    /** a hop on the spot */
    hop(t, h = 12, dur = 0.38) {
      Y.stay(t).to(t + dur * 0.5, Y.v - h, 'up').to(t + dur, Y.v + h, 'down');
      Q.stay(Math.max(Q.t, t - 0.08)); sq(t, 1.08, 0.9, 'out'); sq(t + dur * 0.5, 0.96, 1.05); land(t + dur, h / 14);
      return api;
    },
    /** n little hops to toX */
    walk(t, toX, n = 3, per = 0.3, h = 9) {
      const x0 = X.v, dx = (toX - x0) / n, air = per * 0.84;
      for (let i = 0; i < n; i++) {
        const a = t + i * per;
        X.stay(a).to(a + air, x0 + dx * (i + 1), 'lin');
        Y.stay(a).to(a + air * 0.5, Y.v - h, 'up').to(a + air, Y.v + h, 'down');
        Q.stay(a); sq(a + air * 0.5, 0.95, 1.06); sq(a + air, 1.12, 0.86, 'lin'); sq(a + per, 1, 1, 'out');
      }
      return api;
    },
    /** a real jump: crouch, arc, squash on landing. k: size on arrival (1 = 4 px per pixel) */
    jump(t, dur, toX, toY, { apex = 28, k = K.v } = {}) {
      const y0 = Y.v, top = Math.min(y0, toY) - apex;
      const f = Math.sqrt(y0 - top) / (Math.sqrt(y0 - top) + Math.sqrt(toY - top));
      Q.stay(Math.max(Q.t, t - 0.2)); sq(t - 0.03, 1.16, 0.8, 'out'); sq(t + 0.07, 0.88, 1.16, 'out'); sq(t + dur, 0.9, 1.14); land(t + dur, 0.9);
      X.stay(t).to(t + dur, toX, 'lin');
      Y.stay(t).to(t + dur * f, top, 'up').to(t + dur, toY, 'down');
      K.stay(t).to(t + dur, k, 'lin');
      return api;
    },
    /** 1 faces left (the sprite as drawn), -1 faces right */
    face(t, dir) { F.stay(t).to(t, dir, 'hold'); return api; },
    /** tapping on the spot (typing) */
    bob(t0, t1, per = 0.18, d = 2) {
      const y = Y.v; Y.stay(t0);
      for (let t = t0, i = 0; t < t1; t += per, i++) Y.to(t + per, y - (i % 2 ? 0 : d), 'hold');
      Y.to(Y.t + per, y, 'hold');
      return api;
    },

    build() {
      [X, Y, K, Q, F].forEach((tr) => tr.stay(TT));
      if (Math.abs(X.v - home.x) > 0.01 || Math.abs(Y.v - home.y) > 0.01 || K.v !== 1 || F.v !== 1) throw new Error('walk: the loop must end at home, facing left, full size');
      // ---- where is he? sample the body box (cols 6-18, rows 1-23 of the 24 grid, 4 px each at k = 1)
      const { term, sheet, win } = patches;
      const inR = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
      const a = (-(sheet.rot || 0) * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), scx = sheet.x + sheet.w / 2, scy = sheet.y + sheet.h / 2;
      const zone = (x, y) => {
        if (inR(win, x, y)) return 'win';
        const dx = x - scx, dy = y - scy;
        if (inR(sheet, scx + dx * ca - dy * sa, scy + dx * sa + dy * ca)) return 'sheet';
        if (inR(term, x, y)) return 'term';
        return 'paper';
      };
      const dragAt = carry ? carry.at : () => [0, 0];
      const mix = (t) => {
        const k = K.at(t), [cx, cy] = dragAt(t), x = X.at(t) + cx, y = Y.at(t) + cy, m = { paper: 0, term: 0, sheet: 0, win: 0 };
        for (let i = 0; i < 7; i++) for (let j = 0; j < 13; j++) m[zone(x + (i / 6 - 0.5) * 48 * k, y - (j / 12) * 88 * k)] += 1 / 91;
        return m;
      };
      const dt = 1 / 120, S = [];
      for (let t = 0; t <= TT + 1e-9; t += dt) S.push({ t, m: mix(t) });
      const firstIn = (z, from) => (S.find((s) => s.t > from && s.m[z] >= 0.5) || {}).t;
      const zap = {};
      zap.terminal = firstIn('term', 0); zap.blueprint = firstIn('sheet', zap.terminal); zap.retro90s = firstIn('win', zap.blueprint);
      zap.default = [...S].reverse().find((s) => s.m.paper < 0.5).t + dt;
      if (!(zap.terminal < zap.blueprint && zap.blueprint < zap.retro90s && zap.retro90s < zap.default)) throw new Error('walk: the route does not visit terminal, blueprint, win95, paper in that order');
      // ---- crossings: he is cut by an edge
      const wins = [];
      S.forEach((s) => {
        const cut = Math.max(...Object.values(s.m)) < 0.93;
        const l = wins[wins.length - 1];
        if (cut) { if (l && s.t - l[1] < 0.1) l[1] = s.t; else wins.push([s.t, s.t]); }
      });
      const inTerm = [];
      S.forEach((s) => { const on = s.m.term > 0.45, l = inTerm[inTerm.length - 1]; if (on) { if (l && s.t - l[1] < dt * 1.5) l[1] = s.t; else inTerm.push([s.t, s.t]); } });

      // ---- css
      const kf = (name, tr, fmt) => {
        let out = '';
        tr.p.forEach((q, j) => { const nx = tr.p[j + 1]; out += `${pct(q.t)}{transform:${fmt(q.v)}${nx && nx.e !== 'lin' ? `;animation-timing-function:${EASE[nx.e]}` : ''}}`; });
        return `.${id}${name}{animation:${id}${name} ${TT}s linear ${D}s infinite backwards}@keyframes ${id}${name}{${out}}`;
      };
      let css = kf('X', X, (v) => `translateX(${r1(v - home.x)}px)`) + kf('Y', Y, (v) => `translateY(${r1(v - home.y)}px)`) +
        kf('K', K, (v) => `scale(${+v.toFixed(3)})`) + kf('Q', Q, (v) => `scale(${v[0]},${v[1]})`) + kf('F', F, (v) => `scaleX(${v})`);
      // glitch: a few stepped frames while an edge cuts him (shear, shove, scanlines)
      const G = ['none', 'translateX(3px) skewX(-9deg)', 'translateX(-4px)', 'translateX(2px) skewX(7deg)'];
      let g = '0%{transform:none}', b1 = '0%{opacity:0}', b2 = '0%{opacity:0}';
      wins.forEach(([t0, t1]) => {
        const m = (t0 + t1) / 2, n = Math.max(1, Math.round((t1 - t0) / 0.3));
        for (let i = 0; i < n; i++) {
          const c = n === 1 ? m : t0 + ((i + 0.5) / n) * (t1 - t0);
          g += `${pct(c - 0.09)}{transform:${G[1]}}${pct(c - 0.04)}{transform:none}${pct(c)}{transform:${G[2]}}${pct(c + 0.05)}{transform:${G[3]}}${pct(c + 0.1)}{transform:none}`;
          b1 += `${pct(c - 0.09)}{opacity:1}${pct(c - 0.04)}{opacity:0}${pct(c + 0.05)}{opacity:1}${pct(c + 0.1)}{opacity:0}`;
          b2 += `${pct(c)}{opacity:1}${pct(c + 0.05)}{opacity:0}`;
        }
      });
      const step = `${TT}s step-end ${D}s infinite backwards`;
      css += `.${id}G{animation:${id}G ${step}}@keyframes ${id}G{${g}}.${id}B1{opacity:0;animation:${id}B1 ${step}}@keyframes ${id}B1{${b1}}.${id}B2{opacity:0;animation:${id}B2 ${step}}@keyframes ${id}B2{${b2}}`;
      css += `.${id}E{opacity:0;animation:${id}E ${step}}@keyframes ${id}E{0%{opacity:0}${inTerm.map(([t0, t1]) => `${pct(t0)}{opacity:1}${pct(t1)}{opacity:0}`).join('')}}`;

      const bars = `<g fill="#fff" shape-rendering="crispEdges"><g class="${id}B1"><rect x="-34" y="-64" width="52" height="4" opacity=".9"/><rect x="-16" y="-28" width="46" height="4" opacity=".75"/></g><g class="${id}B2"><rect x="-22" y="-80" width="40" height="4" opacity=".8"/><rect x="-36" y="-44" width="64" height="4" opacity=".9"/><rect x="-10" y="-12" width="38" height="4" opacity=".7"/></g></g>`;
      const wrap = (inner, cls) => cls.reduceRight((m, c) => (c ? `<g class="${c}">${m}</g>` : m), inner);
      const cc = carry ? carry.cls : '';
      /** one skin, feet centre on home */
      const copy = (theme) => `<g transform="translate(${home.x},${home.y})">${wrap(blip(theme, -48, -92, 4) + bars, [id + 'X', id + 'Y', cc, id + 'K', id + 'Q', id + 'F', id + 'G'])}</g>`;
      /** something lying on the floor under him while he is in the terminal (the glow) */
      const floor = (inner, y) => `<g class="${id}E"><g transform="translate(${home.x},${y})">${wrap(inner, [id + 'X', id + 'K'])}</g></g>`;
      // ---- the shapes that cut him
      const rect = (r, fill) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"${r.rot ? ` transform="rotate(${r.rot} ${r.x + r.w / 2} ${r.y + r.h / 2})"` : ''}${fill ? ` fill="${fill}"` : ''}/>`;
      const mask = (name, inner) => `<mask id="${id}${name}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">${inner}</mask>`;
      const defs = `<clipPath id="${id}term">${rect(term)}</clipPath><clipPath id="${id}win">${rect(win)}</clipPath>` +
        mask('sheet', rect(sheet, '#fff') + rect(win, '#000')) +
        mask('paper', `<rect width="${W}" height="${H}" fill="#fff"/>` + rect(sheet, '#000') + rect(term, '#000') + rect(win, '#000'));
      const cut = { paper: `mask="url(#${id}paper)"`, sheet: `mask="url(#${id}sheet)"`, term: `clip-path="url(#${id}term)"`, win: `clip-path="url(#${id}win)"` };
      return { css, defs, zap, wins, copy, floor, cut, mix, pos: (t) => [X.at(t), Y.at(t), K.at(t)] };
    },
  };
  return api;
}
