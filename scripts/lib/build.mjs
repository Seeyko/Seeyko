// The page draws itself, like the intro of tomandrieu.com: a swarm of pixel
// cursors (Blip in his theme skins + classic OS cursors) flies in, and each
// one reveals an element with the gesture of its tool. I-beams type text
// (a clip wipes it in behind the caret), buckets fill from the click point,
// arrows drag a marquee, pencils trace strokes, hands click things in.
//
// Everything is one-shot and timed in absolute seconds since page load, so
// separate <img> files line up into one top-to-bottom build. The resting
// state of every element is its final look: without animation support (or
// with prefers-reduced-motion) the image is simply complete.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, r1, blip } from './svg.mjs';

const CUR = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand/cursors.json'), 'utf8'));
const EASE = { io: 'cubic-bezier(.6,0,.2,1)', out: 'cubic-bezier(.16,1,.3,1)', in: 'cubic-bezier(.6,0,.85,.2)', lin: 'linear', hold: 'step-end' };

/** One cursor of the library, hotspot on the origin. */
export function cursorSprite(id, scale = 2, { fill = '#fff', ink = '#111', paper = '#fff', accent = '#3d7a73', blink } = {}) {
  if (id.startsWith('blip-')) return blip(id.slice(5), -6 * scale, -3 * scale, scale, { blink: !!blink });
  const s = CUR[id];
  const col = { C: fill, K: ink, W: paper, A: accent };
  return `<g transform="scale(${scale}) translate(${-s.hx},${-s.hy})" shape-rendering="crispEdges">${s.p.map(([k, d]) => `<path fill="${col[k]}" d="${d}"/>`).join('')}</g>`;
}

/**
 * @param end    seconds: every one-shot animation of this image lasts this long (from page load)
 * @param id     prefix for class names and ids (unique per image is enough)
 * @param tint   cursor colours { fill, ink, paper, accent }
 */
export function builder({ end, id = 'b', tint = {}, scale = 2 }) {
  let css = '', defs = '', marks = '', n = 0;
  const cursors = [];
  const cl = (t) => Math.min(end, Math.max(0, t));
  const pct = (t) => +((cl(t) / end) * 100).toFixed(3) + '%';
  const kt = (t) => +(cl(t) / end).toFixed(5);
  const once = (name) => `animation:${name} ${end}s linear both`;
  /** SMIL: attribute goes a -> b between t0 and t1, frozen after. Rest value in the markup is b. */
  const smil = (attr, a, b, t0, t1) => `<animate attributeName="${attr}" dur="${end}s" fill="freeze" calcMode="linear" values="${a};${a};${b};${b}" keyTimes="0;${kt(t0)};${Math.max(kt(t0), kt(t1))};1"/>`;

  const api = {
    end, pct,
    /** Clip wipe: left to right ('r'), top to bottom ('d'), or both from the top-left corner ('rd'). */
    wipe(inner, [x, y, w, h], at, dur, dir = 'r') {
      const k = `${id}w${n++}`;
      defs += `<clipPath id="${k}"><rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}">${dir.includes('r') ? smil('width', 0, r1(w), at, at + dur) : ''}${dir.includes('d') ? smil('height', 0, r1(h), at, at + dur) : ''}</rect></clipPath>`;
      return `<g class="cl" clip-path="url(#${k})">${inner}</g>`;
    },
    /** Clip circle growing from a point (the paint bucket). */
    iris(inner, cx, cy, R, at, dur) {
      const k = `${id}i${n++}`;
      defs += `<clipPath id="${k}"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R)}"><animate attributeName="r" dur="${end}s" fill="freeze" calcMode="spline" keySplines="0 0 1 1;.3 0 .4 1;0 0 1 1" values="0;0;${r1(R)};${r1(R)}" keyTimes="0;${kt(at)};${kt(at + dur)};1"/></circle></clipPath>`;
      return `<g class="cl" clip-path="url(#${k})">${inner}</g>`;
    },
    /** Pops in from a point, with a small overshoot (the click). */
    pop(inner, cx, cy, at, dur = 0.32) {
      const k = `${id}p${n++}`;
      css += `.${k}{transform-origin:${r1(cx)}px ${r1(cy)}px;${once(k)}}@keyframes ${k}{0%,${pct(at)}{transform:scale(0);opacity:0;animation-timing-function:${EASE.out}}${pct(at + 0.02)}{opacity:1}${pct(at + dur * 0.6)}{transform:scale(1.14);opacity:1}${pct(at + dur)},100%{transform:scale(1);opacity:1}}`;
      return `<g class="${k}">${inner}</g>`;
    },
    fade(inner, at, dur = 0.3) {
      const k = `${id}f${n++}`;
      css += `.${k}{${once(k)}}@keyframes ${k}{0%,${pct(at)}{opacity:0}${pct(at + dur)},100%{opacity:1}}`;
      return `<g class="${k}">${inner}</g>`;
    },
    /** Hidden until `at`, then there. */
    show(inner, at) { return api.fade(inner, at, 0.02); },
    /** Class for a path with pathLength="1": its stroke draws itself. */
    draw(at, dur) {
      const k = `${id}d${n++}`;
      css += `.${k}{stroke-dasharray:1;${once(k)}}@keyframes ${k}{0%,${pct(at)}{stroke-dashoffset:1}${pct(at + dur)},100%{stroke-dashoffset:0}}`;
      return k;
    },
    /** Class: grows along x from its left edge (a bar being dragged out). */
    stretch(at, dur) {
      const k = `${id}s${n++}`;
      css += `.${k}{transform-box:fill-box;transform-origin:0 50%;${once(k)}}@keyframes ${k}{0%,${pct(at)}{transform:scaleX(0);animation-timing-function:${EASE.out}}${pct(at + dur)},100%{transform:scaleX(1)}}`;
      return k;
    },
    /** Rubber-band selection rectangle, in step with a 'rd' wipe. */
    marquee([x, y, w, h], at, dur, colour = '#111') {
      const k = `${id}m${n++}`;
      css += `.${k}{opacity:0;${once(k)}}@keyframes ${k}{0%,${pct(at)}{opacity:0}${pct(at + 0.02)},${pct(at + dur)}{opacity:1}${pct(at + dur + 0.18)},100%{opacity:0}}`;
      marks += `<rect class="${k}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${colour}" fill-opacity=".06" stroke="${colour}" stroke-width="1" stroke-dasharray="4 3">${smil('width', 0, r1(w), at, at + dur)}${smil('height', 0, r1(h), at, at + dur)}</rect>`;
    },
    /** Something that is only there between two moments (a sketch line, a guide). */
    temp(inner, at, until, fade = 0.25) {
      const k = `${id}t${n++}`;
      css += `.${k}{opacity:0;${once(k)}}@keyframes ${k}{0%,${pct(at)}{opacity:0}${pct(at + 0.02)},${pct(until)}{opacity:1}${pct(until + fade)},100%{opacity:0}}`;
      marks += `<g class="${k}">${inner}</g>`;
    },
    /** A flash + shockwave ring (the fusion). */
    burst(cx, cy, at, colour = '#fff', R = 70) {
      const k = `${id}x${n++}`;
      css += `.${k}{opacity:0;transform-origin:${r1(cx)}px ${r1(cy)}px;${once(k)}}@keyframes ${k}{0%,${pct(at)}{opacity:0;transform:scale(.1);animation-timing-function:${EASE.out}}${pct(at + 0.03)}{opacity:1}${pct(at + 0.55)},100%{opacity:0;transform:scale(1)}}` +
        `.${k}b{opacity:0;${once(k + 'b')}}@keyframes ${k}b{0%,${pct(at)}{opacity:0}${pct(at + 0.02)}{opacity:.95}${pct(at + 0.2)},100%{opacity:0}}`;
      marks += `<circle class="${k}b" cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R * 0.42)}" fill="${colour}"/><circle class="${k}" cx="${r1(cx)}" cy="${r1(cy)}" r="${R}" fill="none" stroke="${colour}" stroke-width="3"/>`;
    },
    /**
     * A cursor. Chain .at(t, x, y, ease) waypoints: it fades in just before the
     * first one and out just after the last one. `ease` is how it travels TO
     * that waypoint ('io' flight, 'lin' gesture, 'out', 'in', 'hold').
     */
    cursor(sprite, opt = {}) {
      const c = { sprite, pts: [], opt };
      cursors.push(c);
      const h = {
        at(t, x, y, ease = 'io', s = 1) { c.pts.push({ t, x, y, ease, s }); return h; },
        /** stay where it is until t */
        /** be at x,y at time t, leaving the previous spot just in time (travel seconds before) */
        go(t, x, y, travel = 0.38) { const l = c.pts[c.pts.length - 1]; if (l && l.t < t - travel) c.pts.push({ ...l, t: t - travel, ease: 'lin' }); c.pts.push({ t, x, y, ease: 'io', s: 1 }); return h; },
        wait(t) { const l = c.pts[c.pts.length - 1]; c.pts.push({ ...l, t, ease: 'lin' }); return h; },
        last() { return c.pts[c.pts.length - 1]; },
      };
      return h;
    },

    // ------------------------------------------------ gestures (reveal + cursor)
    /** I-beam types a line: the wipe follows the caret. */
    type(c, inner, [x, y, w, h], at, dur) {
      c.go(at, x, y + h / 2).at(at + dur, x + w, y + h / 2, 'lin');
      return api.wipe(inner, [x, y, w, h], at, dur, 'r');
    },
    /** Several lines, one after the other. boxes: [[x,y,w,h], ...] */
    typeLines(c, inners, boxes, at, per) {
      return inners.map((inner, i) => api.type(c, inner, boxes[i], at + i * per, per * 0.82)).join('');
    },
    /** Bucket: fill from the click point. */
    pour(c, inner, cx, cy, R, at, dur) {
      c.go(at, cx, cy).wait(at + Math.min(dur, 0.3));
      return api.iris(inner, cx, cy, R, at, dur);
    },
    /** Arrow: marquee from the top-left corner, content revealed with it. */
    select(c, inner, box, at, dur, colour) {
      const [x, y, w, h] = box;
      c.go(at, x, y).at(at + dur, x + w, y + h, 'io');
      api.marquee(box, at, dur, colour);
      return api.wipe(inner, box, at, dur, 'rd');
    },
    /** Hand: click, it pops in. */
    click(c, inner, cx, cy, at) {
      c.go(at, cx, cy + 6).at(at + 0.07, cx, cy + 9, 'lin').at(at + 0.16, cx, cy + 6, 'lin');
      return api.pop(inner, cx, cy, at + 0.07);
    },

    /** -> { css, defs, over }: `over` goes last in the body (marks + cursors). */
    finish() {
      let over = marks;
      cursors.forEach((c, i) => {
        const p = c.pts.slice().sort((a, b) => a.t - b.t);
        if (!p.length) return;
        const k = `${id}c${i}`;
        const tr = (q) => `transform:translate(${r1(q.x)}px,${r1(q.y)}px)${q.s !== 1 ? ` scale(${q.s})` : ''}`;
        const fin = c.opt.fadeIn ?? 0.14, fout = c.opt.fadeOut ?? 0.14;
        let kf = `0%{opacity:0;${tr(p[0])}}`;
        if (p[0].t - fin > 0) kf += `${pct(p[0].t - fin)}{opacity:0;${tr(p[0])}}`;
        p.forEach((q, j) => {
          const next = p[j + 1];
          kf += `${pct(q.t)}{opacity:1;${tr(q)}${next ? `;animation-timing-function:${EASE[next.ease]}` : ''}}`;
        });
        const l = p[p.length - 1];
        kf += `${pct(l.t + fout)},100%{opacity:0;${tr(l)}}`;
        css += `.${k}{opacity:0;${once(k)}}@keyframes ${k}{${kf}}`;
        over += `<g class="${k}">${cursorSprite(c.sprite, c.opt.scale || scale, { ...tint, ...(c.opt.tint || {}), blink: c.opt.blink })}</g>`;
      });
      css += `@media (prefers-reduced-motion:reduce){.cl{clip-path:none!important}}`;
      return { css, defs, over: `<g class="mo">${over}</g>` };
    },
  };
  return api;
}

/** When each image of the README starts and stops building (seconds since page load). */
export const PLAN = (() => {
  const order = ['hero', 'chips', 'label-now', 'card-alcoria', 'label-projects', 'card-ride-my-park', 'card-ciboulot', 'card-my-little-garden', 'card-gyrodex', 'card-relay', 'label-archive', 'card-skoolbook', 'card-teach-tools', 'footer'];
  const start = { hero: 0, chips: 3.9, 'label-now': 4.5, 'card-alcoria': 4.8, 'label-projects': 6.0, 'card-ride-my-park': 6.2, 'card-ciboulot': 7.0, 'card-my-little-garden': 7.8, 'card-gyrodex': 8.6, 'card-relay': 9.4, 'label-archive': 10.3, 'card-skoolbook': 10.5, 'card-teach-tools': 11.3, footer: 12.4 };
  return { order, start };
})();

/**
 * The five cursors that build a card: pencil sketches the frame, bucket pours
 * the background, arrow selects the picture in, I-beam types, hand clicks the
 * tags. They come in through the top edge and leave through the bottom one,
 * on their way to the next image of the page.
 */
export function crew({ id, W, H, t0, tint = {}, scale = 2, len = 2.9 }) {
  const B = builder({ end: t0 + len, id, tint, scale });
  const xs = [0.1, 0.3, 0.52, 0.72, 0.9].map((f) => f * W);
  const mk = (sprite, i, opt) => B.cursor(sprite, opt).at(t0 - 0.12 + i * 0.06, xs[i], -30);
  const c = { PE: mk('pencil', 0, { tint: { fill: '#ffb000' } }), BU: mk('bucket', 1), IB: mk('ibeam', 2), AR: mk('arrow-win', 3), HA: mk('hand-point', 4) };
  return {
    B, t0, ...c,
    /** pencil runs round the frame; the sketch goes once the background is in */
    sketch(rx = 8, colour = '#8b949e') {
      const a = t0 + 0.06, d = 0.5, per = 2 * (W + H);
      c.PE.go(a, 0, 0, 0.16).at(a + d * (W / per), W, 0, 'lin').at(a + d * ((W + H) / per), W, H, 'lin').at(a + d * ((2 * W + H) / per), 0, H, 'lin').at(a + d, 0, 0, 'lin');
      B.temp(`<rect class="${B.draw(a, d)}" pathLength="1" x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="${rx}" fill="none" stroke="${colour}" stroke-width="1.5"/>`, a, t0 + 0.95);
    },
    /** bucket pours `inner` from x,y */
    ground(inner, x, y) { return B.pour(c.BU, inner, x, y, Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 4, t0 + 0.42, 0.62); },
    /** tags: [{ m, x, y }] clicked in one after the other from `at` (seconds after t0) */
    tags(list, at = 1.75, gap = 0.11) { return list.map((t, i) => B.click(c.HA, t.m, t.x, t.y, t0 + at + i * gap)).join(''); },
    done() {
      Object.values(c).forEach((k, i) => { const l = k.last(); k.wait(l.t + 0.12).at(l.t + 0.55, l.x + (i % 2 ? 26 : -18), H + 34, 'in'); });
      return B.finish();
    },
  };
}
