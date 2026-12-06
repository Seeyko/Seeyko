// Hero: the four themes of tomandrieu.com on one page. The paper theme is the
// base and holds the name; a blueprint sheet, a terminal window and a Win95
// window are laid over it like a collage, each alive on its own.
// On page load a lone Blip splits into a swarm of cursors that draws all of
// it, then the swarm fuses back (the three theme Blips go home to their patch).
// After that Cathode zaps through the four theme faces; each zap makes that
// theme play its trick (see lib/zones.mjs).
import { FONT, FACE, esc, r1, blip, cathode, svgDoc, BLINK_CSS } from './lib/svg.mjs';
import { builder } from './lib/build.mjs';
import { zones } from './lib/zones.mjs';

const ALL = ['default', 'terminal', 'blueprint', 'retro90s']; // the site's switcher order; paper first
const SEG = 3.6;    // seconds Cathode stays on one face
const D = 3.3;      // the zap cycle starts this long after page load
const INTRO = 5.6;  // length of the one-shot build
const TAU = Math.PI * 2;

export function hero(cfg, { variant = 'dark', narrow = false } = {}) {
  const TT = SEG * ALL.length;
  const starts = Object.fromEntries(ALL.map((t, i) => [t, i * SEG]));
  const L = narrow
    ? { n: true, W: 480, H: 500, tx: 26, ky: 40, ny: 84, name: 44, ty: 109, tfs: 13.5, bar: 122,
      sheet: { x: 206, y: 140, w: 260, h: 150, rot: -1.2, fs: 9.5, prism: { cx: 384, cy: 218, s: 42 }, blipAt: { x: 226, y: 190, s: 2 } },
      term: { x: 14, y: 318, w: 252, h: 150, fs: 11, torus: { cx: 214, cy: 378, s: 33 }, blipAt: { x: 190, y: 415, s: 2 } },
      win: { x: 278, y: 320, w: 188, h: 150, blipAt: { s: 2 } },
      ground: 294, bx: 4, kx: 104, ks: 3, pip: { x: 418, y: 481 }, url: 486 }
    : { n: false, W: 900, H: 380, tx: 56, ky: 64, ny: 126, name: 64, ty: 162, tfs: 19, bar: 180,
      sheet: { x: 566, y: 24, w: 306, h: 194, rot: -1.2, fs: 10.5, prism: { cx: 768, cy: 120, s: 58 }, blipAt: { x: 592, y: 80, s: 3 } },
      term: { x: 40, y: 206, w: 390, h: 142, fs: 12, torus: { cx: 372, cy: 290, s: 43 }, blipAt: { x: 238, y: 272, s: 3 } },
      win: { x: 652, y: 198, w: 226, h: 164, blipAt: { s: 2 } },
      ground: 348, bx: 446, kx: 566, ks: 3, pip: { x: 581, y: 359 }, url: 368 };
  const { W, H, n } = L;
  const pct = (s) => +((Math.min(TT, Math.max(0, s)) / TT) * 100).toFixed(3) + '%';
  const CYC = `${TT}s linear ${D}s infinite backwards`;
  const STEP = `${TT}s step-end ${D}s infinite backwards`;
  let css = '';
  const defs = [];
  const C = cfg.me, specs = C.specs;
  const B = builder({ end: INTRO, id: 'h', scale: n ? 1.5 : 2 });
  const Z = zones({ TT, D, starts });
  const ink = '#2c2825', teal = '#3d7a73';

  // ---------------------------------------------------------------- swarm
  const cs = n ? 1.5 : 2;                         // cursor scale
  const cx0 = W / 2, cy0 = n ? 226 : 190;         // where the lone Blip waits
  const by = L.ground - 92;                       // the paper Blip, 4x, feet on the ground line
  const fuse = [L.bx + 48, by + 52];              // where he ends up standing
  const SPLIT = 1.05, FUSE = 4.42, BANG = 4.9;
  let ci = 0;
  const ring = [];                                // the ones that fuse back into Blip
  const mk = (sprite, opt = {}, home = false) => { // spat out of Blip along a golden-angle spiral
    const a = ci * 2.39996 + 0.5, r = (n ? 50 : 76) + ci * (n ? 8 : 12), d = ci * 0.022;
    ci++;
    const c = B.cursor(sprite, { fadeIn: 0.08, fadeOut: 0.03, ...opt });
    c.at(SPLIT + d, cx0, cy0, 'io', 0.4).at(SPLIT + 0.36 + d, cx0 + Math.cos(a) * r * (n ? 1.1 : 1.5), cy0 + Math.sin(a) * r * (n ? 1 : 0.72), 'out');
    if (!home) ring.push(c);
    return c;
  };
  const ms = n ? 1.25 : 1.5, mini = { scale: ms };
  const I1 = mk('ibeam', { tint: { fill: ink, ink: '#fff' } }), AR = mk('arrow-win'), BR = mk('brush', { tint: { accent: '#003366' } }), I2 = mk('caret-block', { tint: { fill: teal, ink: '#fff' } });
  const PE = mk('pencil', { tint: { fill: '#ffb000' } }), BT = mk('blip-terminal', mini, true), HA = mk('hand-point'), R9 = mk('blip-retro90s', mini, true);
  const BU = mk('bucket', { tint: { accent: teal } }), BB = mk('blip-blueprint', mini, true), ZO = mk('zoom'), CR = mk('crosshair', { tint: { fill: '#fff', ink: '#002244' } });
  // a theme Blip of the swarm flies home and becomes the one that lives in its patch
  const home = { terminal: BT, blueprint: BB, retro90s: R9 };
  const wrapBlip = (m, at, theme) => {
    const c = home[theme], t = BANG - 0.16 + ALL.indexOf(theme) * 0.05, to = at.abs || at;
    c.wait(Math.max(c.last().t + 0.15, FUSE - 0.2)).at(t, to.x + 6 * to.s, to.y + 3 * to.s, 'io', to.s / ms);
    return B.pop(m, at.x + 12 * at.s, at.y + 14 * at.s, t - 0.04, 0.3);
  };

  // ---------------------------------------------------------------- paper
  defs.push(`<pattern id="pdot" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1" fill="${ink}" fill-opacity=".13"/></pattern>`);
  css += `.pbar{transform-box:fill-box;transform-origin:0 50%;animation:pbar ${CYC}}@keyframes pbar{0%,${pct(0.3)}{transform:scaleX(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}${pct(0.8)},100%{transform:scaleX(1)}}` +
    // paper's own trick when Cathode comes back to it: Blip hops
    `.hop{animation:hop ${CYC}}@keyframes hop{0%,${pct(0.2)}{transform:translateY(0);animation-timing-function:cubic-bezier(.2,.7,.4,1)}${pct(0.4)}{transform:translateY(-14px);animation-timing-function:cubic-bezier(.6,0,.8,.3)}${pct(0.6)}{transform:translateY(0);animation-timing-function:cubic-bezier(.2,.7,.4,1)}${pct(0.71)}{transform:translateY(-5px);animation-timing-function:cubic-bezier(.6,0,.8,.3)}${pct(0.82)},100%{transform:translateY(0)}}`;
  const fsN = L.name, fsT = L.tfs, u = C.site;
  const dots = B.pour(BU, `<rect width="${W}" height="${H}" fill="url(#pdot)"/>`, cx0 - (n ? 60 : 150), cy0 - (n ? 120 : 110), Math.hypot(W, H), 1.42, 1.3);
  const kicker = B.type(I1, `<text x="${L.tx}" y="${L.ky}" font-size="${n ? 12 : 13}" font-weight="600" fill="${teal}" letter-spacing="3">${esc(C.hello)}</text>`, [L.tx - 2, L.ky - 13, 52, 18], 1.5, 0.15);
  const name = B.type(I1, `<text x="${L.tx - 3}" y="${L.ny}" font-size="${fsN}" font-weight="700" fill="${ink}" letter-spacing="${n ? -1.2 : -2}">${esc(C.name)}</text>`, [L.tx - 6, L.ny - fsN * 0.84, fsN * 0.56 * C.name.length + 18, fsN * 1.14], 1.8, 0.62);
  const title = B.type(I2, `<text x="${L.tx}" y="${L.ty}" font-size="${fsT}" font-weight="500" fill="#4a4540">${esc(C.title)}</text>`, [L.tx - 2, L.ty - fsT, fsT * 0.52 * C.title.length + 16, fsT * 1.45], 2.32, 0.6);
  BB.go(D + 0.3, L.tx, L.bar + 1.5).at(D + 0.8, L.tx + 44, L.bar + 1.5, 'out');
  const bar = `<rect class="pbar" x="${L.tx}" y="${L.bar}" width="44" height="3" fill="${teal}"/>`;

  // -------------------------------------------------------------- patches
  const S = L.sheet, T = L.term, Wn = L.win;
  const sheet = B.pour(BR, Z.blueprint({ ...S, wrapBlip }), S.x + S.w * 0.4, S.y + S.h * 0.45, Math.hypot(S.w, S.h) * 0.72, 1.6, 0.62);
  CR.go(2.45, S.prism.cx + S.prism.s * 0.87, S.prism.cy - S.prism.s * 0.9).at(3.0, S.prism.cx + S.prism.s * 0.87, S.prism.cy + S.prism.s * 0.9, 'lin');
  ZO.go(3.2, S.prism.cx - 12, S.prism.cy - 10).at(3.8, S.prism.cx + 10, S.prism.cy + 12, 'io');
  const term = B.select(AR, Z.terminal({ ...T, specs, wrapBlip }), [T.x - 16, T.y - 16, T.w + 34, T.h + 34], 2.05, 0.62, ink);
  const win = B.click(HA, Z.win95({ ...Wn, specs, title: u, wrapBlip }), Wn.x + Wn.w / 2, Wn.y + Wn.h / 2, 2.72);

  // ------------------------------------------------- ground, Blip, Cathode
  const gx0 = L.bx + (n ? 12 : -8), gx1 = L.kx + 24 * L.ks + 6;
  PE.go(1.52, gx0, L.ground + 0.5).at(1.98, gx1, L.ground + 0.5, 'lin');
  const ground = `<path class="${B.draw(1.52, 0.46)}" pathLength="1" d="M${gx0} ${L.ground + 0.5}H${gx1}" stroke="${ink}" stroke-width="1.5"/>`;
  const link = B.type(BT, `<text x="${L.tx}" y="${L.url}" font-size="${n ? 11 : 11.5}" fill="#756d64" font-family="${FONT.mono}">${esc(u)}</text>`, [L.tx - 2, L.url - 12, 7.3 * u.length + 10, 18], 3.0, 0.35);
  // theme pips: the filled one follows Cathode
  const pipSz = 7, pipGap = 5;
  const pipM = ALL.map((t, i) => {
    const on = i === 0 ? `0%{fill-opacity:1}${pct(SEG - 0.55)}{fill-opacity:0}${pct(TT - 0.55)}{fill-opacity:1}` : `0%{fill-opacity:0}${pct(i * SEG - 0.55)}{fill-opacity:1}${pct((i + 1) * SEG - 0.55)}{fill-opacity:0}`;
    css += `.pp${i}{animation:pp${i} ${STEP}}@keyframes pp${i}{${on}}`;
    return `<rect class="pp${i}" x="${L.pip.x + i * (pipSz + pipGap)}" y="${L.pip.y}" width="${pipSz}" height="${pipSz}" fill="${ink}" fill-opacity="${i ? 0 : 1}" stroke="${ink}" stroke-opacity=".55"/>`;
  }).join('');
  const pips = B.click(R9, pipM, L.pip.x + 21, L.pip.y + 3, 3.3);

  // Cathode holds the remote: a hand taps him, his screen zaps (in steps), the theme answers.
  const bounds = ALL.map((_, i) => (i + 1) * SEG);
  const face = ALL.map((t) => FACE[t]);
  const each = (f) => bounds.map((b, i) => f(b, i)).join('');
  css += `.cf{animation:cf ${STEP}}@keyframes cf{0%{fill:${face[0]}}${each((b, i) => `${pct(b - 0.55)}{fill:${face[(i + 1) % face.length]}}`)}}` +
    `.cz{animation:cz ${STEP}}@keyframes cz{0%{transform:scaleY(1)}${each((b) => `${pct(b - 0.8)}{transform:scaleY(.5)}${pct(b - 0.68)}{transform:scaleY(.1)}${pct(b - 0.43)}{transform:scaleY(.5)}${pct(b - 0.3)}{transform:scaleY(1)}`)}}` +
    `.cz .zfl{animation:czf ${STEP}}@keyframes czf{0%{opacity:0}${each((b) => `${pct(b - 0.68)}{opacity:1}${pct(b - 0.43)}{opacity:0}`)}}` +
    `.ch{animation:ch ${STEP}}@keyframes ch{0%{transform:translateY(0)}${each((b) => `${pct(b - 0.92)}{transform:translateY(-4px)}${pct(b - 0.8)}{transform:translateY(0)}${pct(b - 0.3)}{transform:translateY(-2px)}${pct(b - 0.2)}{transform:translateY(0)}`)}}`;
  const ky = L.ground - 22 * L.ks, hx = L.kx + 11 * L.ks, hy = ky + 13 * L.ks;
  const cath = B.click(HA, `<ellipse cx="${hx}" cy="${L.ground + 1}" rx="${8.6 * L.ks}" ry="3.5" fill="#000" opacity=".16"/><g class="ch">${cathode(L.kx, ky, L.ks, { faceClass: 'cf', screen: 'cz' })}</g>`, hx, hy, 3.72);
  const taps = bounds.map((b) => {
    const t = b - 0.92;
    return Z.roam('hand-point', [{ t: t - 0.55, x: hx + 30, y: hy + 44 }, { t: t - 0.12, x: hx + 4, y: hy + 10 }, { t, x: hx + 2, y: hy + 5, ease: 'lin' }, { t: t + 0.1, x: hx + 4, y: hy + 10, ease: 'lin' }, { t: t + 0.7, x: hx + 30, y: hy + 44 }], { scale: n ? 1.5 : 2 });
  }).join('');

  // the conductor: Blip alone, then smaller as he spits the others out
  const LD = B.cursor('blip-default', { scale: cs, fadeIn: 0.22, fadeOut: 0.03, blink: true });
  const lead = (t, s, ease, x = cx0, y = cy0) => LD.at(t, x - 6 * cs * s, y - 11 * cs * s, ease, s);
  lead(0.3, 2.6, 'io'); lead(0.84, 2.6, 'lin'); lead(1.03, 2.95, 'out'); lead(1.42, 1, 'out', cx0, cy0 - (n ? 4 : 10));
  lead(FUSE - 0.3, 1, 'lin', cx0, cy0 - (n ? 4 : 10)); lead(FUSE + 0.12, 1.3, 'io', fuse[0], fuse[1] - 6); lead(BANG, 1.6, 'lin', fuse[0], fuse[1] - 2);
  ring.forEach((c, k) => { // they gather in a ring round him, then pour in
    const a = (k / ring.length) * TAU + 0.4, R = n ? 62 : 92;
    c.wait(Math.max(c.last().t + 0.15, FUSE - 0.25 + k * 0.012)); c.at(FUSE + 0.22, fuse[0] + Math.cos(a) * R, fuse[1] - 8 + Math.sin(a) * R * 0.62, 'io'); c.at(BANG - 0.02, fuse[0], fuse[1], 'in', 0.45);
  });
  B.burst(fuse[0], fuse[1], BANG, teal, n ? 54 : 70);
  const me = B.pop(`<g class="hop">${blip('default', L.bx, by, 4)}</g>`, fuse[0], fuse[1], BANG - 0.05, 0.36);

  const fin = B.finish();
  const body = `<g clip-path="url(#frame)"><rect width="${W}" height="${H}" fill="#f8f7f4"/>${dots}
${kicker}${name}${title}${bar}
${sheet}
${term}
${ground}${link}${pips}
${win}
${me}${cath}${taps}
</g>${fin.over}<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="13.5" fill="none" stroke="${variant === 'dark' ? '#30363d' : '#d0d7de'}"/>`;
  css = BLINK_CSS + css + Z.css + fin.css;
  defs.push(...Z.defs, `<clipPath id="frame"><rect width="${W}" height="${H}" rx="14"/></clipPath>`, fin.defs);
  const label = `${C.name}. ${C.title}. ${specs.map(([, v]) => v).join(', ')}.`;
  return svgDoc({ w: W, h: H, label, css, defs: defs.join(''), body });
}
