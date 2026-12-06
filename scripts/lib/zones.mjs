// The three "guest" themes of tomandrieu.com as self-contained patches that can
// be dropped on the paper base: a terminal window, a blueprint sheet and a
// Win95 window. The hero and the LinkedIn banner both compose them.
//
// Every patch lives all the time (3D spin, flicker, marquee, bounce) and has
// one party trick, played when Cathode zaps to its theme: the terminal clears
// and retypes, the blueprint redraws its dimension lines, the Win95 window is
// dragged about. Tricks loop on the shared cycle `TT` and start at `starts[theme]`.
// At rest (no animation, or prefers-reduced-motion) every patch is complete.
import { FONT, esc, r1, blip } from './svg.mjs';
import { cursorSprite } from './build.mjs';
import * as T3 from './three.mjs';

const EASE = { io: 'cubic-bezier(.6,0,.2,1)', out: 'cubic-bezier(.16,1,.3,1)', in: 'cubic-bezier(.6,0,.85,.2)', lin: 'linear' };
const INK = '#2c2825';

export function zones({ TT = 14.4, D = 0, starts = { default: 0, terminal: 3.6, blueprint: 7.2, retro90s: 10.8 }, id = 'z', mono = FONT.mono } = {}) {
  let css = `.${id}k1 .bk{animation-delay:-.31s}.${id}k2 .bk{animation-delay:-.58s}.${id}k3 .bk{animation-delay:-.83s}`, n = 0;
  const defs = [];
  const done = new Set();
  const first = (key) => (done.has(key) ? false : (done.add(key), true));
  const pct = (s) => +((Math.min(TT, Math.max(0, s)) / TT) * 100).toFixed(3) + '%';
  const CYC = `${TT}s linear ${D}s infinite backwards`;
  const STEP = `${TT}s step-end ${D}s infinite backwards`;
  const k = (p) => id + p + n++;
  /** Class: there at rest, wiped at S, back at t (step). */
  const retype = (S, t) => { const c = k('r'); css += `.${c}{animation:${c} ${STEP}}@keyframes ${c}{0%{opacity:1}${pct(S)}{opacity:0}${pct(t)}{opacity:1}100%{opacity:1}}`; return c; };
  /** Class for a pathLength="1" stroke: drawn at rest, erased at S, redrawn from t0 to t1. */
  const redraw = (S, t0, t1) => { const c = k('d'); css += `.${c}{stroke-dasharray:1;stroke-dashoffset:0;animation:${c} ${CYC}}@keyframes ${c}{0%,${pct(S - 0.02)}{stroke-dashoffset:0}${pct(S)},${pct(t0)}{stroke-dashoffset:1}${pct(t1)},100%{stroke-dashoffset:0}}`; return c; };
  /** A pixel cursor on a looping path. pts: [{ t, x, y, ease }] in cycle seconds. Hidden outside. */
  const roam = (sprite, pts, { scale = 2, tint = {}, fade = 0.16 } = {}) => {
    const c = k('c');
    const tr = (q) => `transform:translate(${r1(q.x)}px,${r1(q.y)}px)`;
    let kf = `0%{opacity:0;${tr(pts[0])}}`;
    if (pts[0].t - fade > 0.01) kf += `${pct(pts[0].t - fade)}{opacity:0;${tr(pts[0])}}`;
    pts.forEach((q, j) => { const nx = pts[j + 1]; kf += `${pct(q.t)}{opacity:1;${tr(q)}${nx ? `;animation-timing-function:${EASE[nx.ease || 'io']}` : ''}}`; });
    const l = pts[pts.length - 1];
    kf += `${pct(l.t + fade)},100%{opacity:0;${tr(l)}}`;
    css += `.${c}{opacity:0;animation:${c} ${CYC}}@keyframes ${c}{${kf}}`;
    return `<g class="mo"><g class="${c}">${cursorSprite(sprite, scale, tint)}</g></g>`;
  };
  /** The hard offset shadow every patch shares: it is what makes them one collage. */
  const shadow = (x, y, w, h, o = 0.2, d = 6) => `<rect x="${x + d}" y="${y + d}" width="${w}" height="${h}" fill="${INK}" opacity="${o}"/>`;

  // ------------------------------------------------------------ terminal
  function terminal({ x, y, w, h, fs = 12, specs, user = 'tom@andrieu', cmd = 'whoami', torus, blipAt, wrapBlip = (m) => m }) {
    const S = starts.terminal, g = '#33ff00', dim = '#25b000', amber = '#ffb000';
    if (first('term')) {
      defs.push(`<radialGradient id="${id}tv" cx="50%" cy="45%" r="80%"><stop offset="0" stop-color="#0f1f0c"/><stop offset=".6" stop-color="#0a0a0a"/><stop offset="1" stop-color="#030303"/></radialGradient>`,
        `<pattern id="${id}scan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".34"/></pattern>`,
        `<filter id="${id}glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
        `<filter id="${id}halo" x="-15%" y="-30%" width="130%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>`,
        `<radialGradient id="${id}tg"><stop offset="0" stop-color="${g}" stop-opacity=".24"/><stop offset="1" stop-color="${g}" stop-opacity="0"/></radialGradient>`);
      css += `.${id}cur{animation:${id}cur 1.06s step-end infinite}@keyframes ${id}cur{0%{opacity:1}50%{opacity:0}100%{opacity:0}}` +
        `.${id}flk{animation:${id}flk 3.1s linear infinite}@keyframes ${id}flk{0%,100%{opacity:1}48%{opacity:1}50%{opacity:.82}52%{opacity:1}}` +
        `.${id}hal{animation:${id}hal 3.6s ease-in-out infinite}@keyframes ${id}hal{0%,100%{opacity:.2}50%{opacity:.42}}` +
        `.${id}tap{animation:${id}tap .36s step-end infinite}@keyframes ${id}tap{0%{transform:translateY(0)}50%{transform:translateY(1.5px)}}`;
    }
    const tb = 20, tx = x + 14, y0 = y + tb + fs + 10, lh = Math.round(fs * 1.72), col = fs * 0.6;
    const mesh = T3.torus(14, 7);
    const K = T3.keys(mesh, { cx: torus.cx, cy: torus.cy, s: torus.s, D: 3.4, N: 24, rot: (t) => T3.compose(T3.Rx(0.95), T3.Rz(0.35), T3.Ry(t * T3.TAU)) });
    const typed = [...cmd].map((ch, i) => `<tspan class="${retype(S, S + 0.35 + i * 0.1)}">${esc(ch)}</tspan>`).join('');
    const after = S + 0.35 + cmd.length * 0.1 + 0.3;
    const rows = specs.map(([key, v], i) => `<text class="${retype(S, after + i * 0.26)}" x="${tx}" y="${y0 + (i + 1) * lh}" font-size="${fs}"><tspan fill="${dim}">&gt; ${esc(key)}</tspan><tspan x="${r1(tx + col * 14)}" fill="${g}" font-weight="700">${esc(v)}</tspan>${i === specs.length - 1 ? `<tspan class="${id}cur" fill="${g}"> ▮</tspan>` : ''}</text>`).join('');
    const b = blipAt ? `<ellipse cx="${blipAt.x + 12 * blipAt.s}" cy="${blipAt.y + 22.4 * blipAt.s}" rx="${15 * blipAt.s}" ry="${4.4 * blipAt.s}" fill="url(#${id}tg)"/>` +
      wrapBlip(`<g class="${id}tap ${id}k1">${blip('terminal', blipAt.x, blipAt.y, blipAt.s)}</g>`, blipAt, 'terminal') : '';
    return `<rect class="${id}hal" x="${x}" y="${y}" width="${w}" height="${h}" fill="${g}" opacity=".3" filter="url(#${id}halo)"/>
${shadow(x, y, w, h, 0.26)}
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}tv)"/>
<g font-family="${mono}" class="${id}flk">
<rect x="${x}" y="${y}" width="${w}" height="${tb}" fill="#0d1a0b"/><rect x="${x}" y="${y + tb}" width="${w}" height="1" fill="#1f521f"/>
<g shape-rendering="crispEdges"><rect x="${x + 9}" y="${y + 7}" width="6" height="6" fill="${g}"/><rect x="${x + 20}" y="${y + 7}" width="6" height="6" fill="${amber}"/><rect x="${x + 31}" y="${y + 7}" width="6" height="6" fill="none" stroke="${dim}"/></g>
<text x="${x + w / 2}" y="${y + 14}" font-size="${fs - 1.5}" fill="${dim}" text-anchor="middle">${esc(user)}: ~</text>
<text x="${tx}" y="${y0}" font-size="${fs}"><tspan fill="${amber}">${esc(user)}</tspan><tspan fill="${dim}">:~$ </tspan><tspan fill="#d8ffcc">${typed}</tspan></text>
${rows}
<g filter="url(#${id}glow)">${T3.wire(mesh, K, { dur: 11, stroke: g, width: 1.15, far: 0.14 })}</g>
${b}
</g>
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}scan)"/>
<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" fill="none" stroke="#1f521f"/>`;
  }

  // ----------------------------------------------------------- blueprint
  function blueprint({ x, y, w, h, rot = 0, fs = 10.5, prism, blipAt, label = 'FIG. 1 · BLIP, 24×24 GRID', tape = true, wrapBlip = (m) => m }) {
    const S = starts.blueprint, cy = '#00ffff', yel = '#ffd700';
    if (first('bp')) {
      defs.push(`<pattern id="${id}g1" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width=".6"/></pattern>`,
        `<pattern id="${id}g2" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width=".8"/></pattern>`);
    }
    const mesh = T3.cursorPrism();
    const ox = prism.cx, oy = prism.cy, r = prism.s * 1.12;
    const K = T3.keys(mesh, { cx: ox, cy: oy, s: prism.s, D: 4.2, N: 24, rot: (t) => T3.spinY(0.3, 0)(t + 0.07) });
    const vx = ox + r * 0.78, v0 = oy - r * 0.84, v1 = oy + r * 0.84; // dimension line beside the prism
    const bs = blipAt.s, bx = blipAt.x, by = blipAt.y, base = by + 23 * bs + 0.5, hy = base + 5 * bs;
    const cross = roam('crosshair', [
      { t: S + 0.25, x: vx, y: v0 - 14 }, { t: S + 0.4, x: vx, y: v0 }, { t: S + 1.1, x: vx, y: v1, ease: 'lin' },
      { t: S + 1.55, x: bx, y: hy }, { t: S + 2.2, x: bx + 24 * bs, y: hy, ease: 'lin' }, { t: S + 2.75, x: bx + 24 * bs + 14, y: hy + 12 },
    ], { scale: 1.5, tint: { fill: '#fff', ink: '#002244' } });
    const inner = `${shadow(x, y, w, h, 0.2)}
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#003366"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}g1)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}g2)"/>
<rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.1"/>
<g font-family="${mono}">
<text x="${x + 18}" y="${y + 26}" font-size="${fs}" fill="${cy}" letter-spacing="1.2">${esc(label)}</text>
<g stroke="${cy}" stroke-opacity=".5" stroke-width=".8" stroke-dasharray="14 4 2 4" fill="none"><path d="M${r1(ox - r - 10)} ${oy}H${r1(vx - 8)}M${ox} ${r1(oy - r - 4)}V${r1(oy + r + 4)}"/></g>
${T3.hiddenLine(mesh, K, { dur: 12, stroke: '#fff', width: 1.6, dash: '5 4', hidden: 0.55 })}
<g stroke="${yel}" stroke-width="1" fill="none"><path class="${redraw(S, S + 0.4, S + 1.1)}" pathLength="1" d="M${r1(vx)} ${r1(v0)}V${r1(v1)}"/><path class="${retype(S, S + 0.4)}" d="M${r1(vx - 6)} ${r1(v0)}h12"/><path class="${retype(S, S + 1.1)}" d="M${r1(vx - 6)} ${r1(v1)}h12"/></g>
<text class="${retype(S, S + 1.15)}" x="${r1(vx + 7)}" y="${r1(oy + 4)}" font-size="${fs}" fill="${yel}">24</text>
<path d="M${bx - 6} ${base}h${24 * bs + 12}" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>
<g stroke="${yel}" stroke-width="1" fill="none"><path class="${redraw(S, S + 1.55, S + 2.2)}" pathLength="1" d="M${bx} ${hy}h${24 * bs}"/><path class="${retype(S, S + 1.55)}" d="M${bx} ${hy - 5}v10"/><path class="${retype(S, S + 2.2)}" d="M${bx + 24 * bs} ${hy - 5}v10"/></g>
<text class="${retype(S, S + 2.25)}" x="${bx + 12 * bs}" y="${r1(hy + fs + 3)}" font-size="${fs}" fill="${yel}" text-anchor="middle">24</text>
</g>
${wrapBlip(`<g class="${id}k2">${blip('blueprint', bx, by, bs)}</g>`, blipAt, 'blueprint')}
${tape ? `<g fill="#efe6c8" fill-opacity=".86" stroke="${INK}" stroke-opacity=".12"><rect x="${x + 22}" y="${y - 8}" width="54" height="16" transform="rotate(-7 ${x + 49} ${y})"/><rect x="${x + w - 82}" y="${y - 7}" width="54" height="16" transform="rotate(5 ${x + w - 55} ${y + 1})"/></g>` : ''}
${cross}`;
    return rot ? `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">${inner}</g>` : inner;
  }

  // -------------------------------------------------------------- Win95
  function win95({ x, y, w, h, title = 'tomandrieu.com', specs, cube = {}, blipAt, wrapBlip = (m) => m, drag = [-12, -7] }) {
    const S = starts.retro90s;
    const bev = (bx, by, bw, bh, up = true) => `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#c0c0c0"/><path d="M${bx} ${by + bh}V${by}H${bx + bw}" fill="none" stroke="${up ? '#fff' : '#404040'}" stroke-width="2"/><path d="M${bx + bw} ${by}V${by + bh}H${bx}" fill="none" stroke="${up ? '#404040' : '#fff'}" stroke-width="2"/>`;
    if (first('w95')) {
      defs.push(`<linearGradient id="${id}nav"><stop offset="0" stop-color="#000080"/><stop offset="1" stop-color="#1084d0"/></linearGradient>`);
      css += '';
    }
    const mesh = T3.cube();
    const px = x + 6, py = y + 28, pw = w - 12, mh = 20, ph = h - 28 - 6 - mh - 4;
    const ccx = px + pw / 2, ccy = py + ph / 2;
    const K = T3.keys(mesh, { cx: ccx, cy: ccy, s: cube.s || ph * 0.36, D: 3.6, N: 36, rot: (t) => T3.tumble(0.4)(t + 0.11) });
    const cols = ['#ff00ff', '#00ffff', '#ffff00'];
    const fcol = mesh.F.map((f) => cols[f.n.findIndex((c) => Math.abs(c) > 0.9)]);
    const mtext = specs.map(([key, v]) => `${key.toUpperCase()}: ${v}`).join('  ★  ') + '  ★  ';
    const MW = Math.round(mtext.length * 7.6), my = py + ph + 4;
    const mq = k('m'), dg = k('g');
    css += `.${mq}{animation:${mq} 15s linear infinite}@keyframes ${mq}{from{transform:translateX(0)}to{transform:translateX(-${MW}px)}}` +
      // picked up by its title bar, moved, put back
      `.${dg}{animation:${dg} ${CYC}}@keyframes ${dg}{0%,${pct(S + 0.45)}{transform:translate(0,0);animation-timing-function:${EASE.io}}${pct(S + 1.15)},${pct(S + 2.0)}{transform:translate(${drag[0]}px,${drag[1]}px);animation-timing-function:${EASE.io}}${pct(S + 2.7)},100%{transform:translate(0,0)}}`;
    const gx = x + w * 0.42, gy = y + 14;
    const arrow = roam('arrow-win', [{ t: S + 0.12, x: gx + 34, y: gy + 44 }, { t: S + 0.42, x: gx, y: gy }, { t: S + 2.8, x: gx, y: gy, ease: 'lin' }, { t: S + 3.1, x: gx + 20, y: gy + 30 }], { scale: 2 });
    // the retro Blip is the screensaver: he bounces off the edges of the viewport, behind the cube
    let saver = '';
    if (blipAt) {
      const bs = blipAt.s, mx = pw - 13 * bs - 4, myy = ph - 22 * bs - 4, rx = Math.round(mx * 0.86), ry = Math.round(myy * 0.9);
      const sx = k('x'), sy = k('y');
      css += `.${sx}{animation:${sx} ${(mx / 46).toFixed(2)}s linear -1.3s infinite alternate}@keyframes ${sx}{from{transform:translateX(${-rx}px)}to{transform:translateX(${mx - rx}px)}}` +
        `.${sy}{animation:${sy} ${(myy / 31).toFixed(2)}s linear -.4s infinite alternate}@keyframes ${sy}{from{transform:translateY(${-ry}px)}to{transform:translateY(${myy - ry}px)}}`;
      const at = { x: px + 2 + rx - 6 * bs, y: py + 2 + ry - bs, s: bs };
      saver = `<svg x="${px}" y="${py}" width="${pw}" height="${ph}" overflow="hidden"><g transform="translate(${2 + rx},${2 + ry})"><g class="${sx}"><g class="${sy}">${wrapBlip(`<g class="${id}k3">${blip('retro90s', -6 * bs, -bs, bs)}</g>`, { x: -6 * bs, y: -bs, s: bs, abs: at }, 'retro90s')}</g></g></g></svg>`;
    }
    return `<g class="${dg}">${shadow(x, y, w, h, 0.24)}
<g font-family="${FONT.win}">${bev(x, y, w, h)}<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="20" fill="url(#${id}nav)"/>
<text x="${x + 10}" y="${y + 18.5}" font-size="12" font-weight="700" fill="#fff">${esc(title)}</text>
${[0, 1, 2].map((i) => `${bev(x + w - 22 - i * 18, y + 6, 16, 16)}<text x="${x + w - 14 - i * 18}" y="${y + 18}" font-size="11" font-weight="700" text-anchor="middle">${['×', '□', '_'][i]}</text>`).join('')}</g>
<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#000"/><path d="M${px} ${py + ph}V${py}H${px + pw}" fill="none" stroke="#808080" stroke-width="2"/>
${saver}
${T3.solid(mesh, K, { dur: 9, stroke: '#000', width: 2, shade: (fi, l) => T3.mix('#000000', fcol[fi], 0.55 + 0.45 * l) })}
<svg x="${px}" y="${my}" width="${pw}" height="${mh}" overflow="hidden"><rect width="${pw}" height="${mh}" fill="#000080"/><g class="${mq}"><text xml:space="preserve" y="14.5" font-family="${mono}" font-size="12.5" font-weight="700" fill="#ffff00" textLength="${MW}" lengthAdjust="spacing">${esc(mtext)}</text><text xml:space="preserve" x="${MW}" y="14.5" font-family="${mono}" font-size="12.5" font-weight="700" fill="#ffff00" textLength="${MW}" lengthAdjust="spacing">${esc(mtext)}</text></g></svg>
${arrow}</g>`;
  }

  return { terminal, blueprint, win95, roam, retype, redraw, pct, shadow, defs, get css() { return css; } };
}
