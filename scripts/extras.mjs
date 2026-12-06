// Section labels, link chips and the footer. These sit straight on GitHub's
// page background, so each has a dark build (terminal) and a light one (paper).
import { FONT, FACE, esc, r1, heartbit, cathode, svgDoc, BIT_CSS, SNOW_CSS } from './lib/svg.mjs';
import { builder } from './lib/build.mjs';

/** text: "projects", or { dir, title } when the folder name and the heading differ. An I-beam types it. */
export function label(spec, { variant = 'dark', narrow = false, t0 = 0 } = {}) {
  const W = narrow ? 480 : 900, H = 44;
  const text = typeof spec === 'string' ? spec : spec.title;
  const B = builder({ end: t0 + 1.3, id: 'l' });
  const out = (c, body, css, font) => { const l = c.last(); c.wait(l.t + 0.1).at(l.t + 0.45, l.x + 30, H + 30, 'in'); const f = B.finish(); return svgDoc({ w: W, h: H, label: text, css: css + f.css, defs: f.defs, font, body: body + f.over }); };
  if (variant === 'dark') {
    const cmd = `ls ${typeof spec === 'string' ? spec : spec.dir}/`;
    const css = `.cur{animation:cur 1.06s step-end infinite}@keyframes cur{0%{opacity:1}50%{opacity:0}}`;
    const x2 = Math.round(12 + (2 + cmd.length + 2) * 9.1 + 8);
    const c = B.cursor('caret-block', { tint: { fill: '#33ff00', ink: '#0a0a0a' } }).at(t0 - 0.1, 10, -26);
    const typed = B.type(c, `<text x="2" y="28" font-size="15"><tspan fill="#ffb000">$</tspan><tspan fill="#33ff00" font-weight="700"> ${esc(cmd)}</tspan></text>`, [0, 10, (2 + cmd.length) * 9.1 + 6, 26], t0 + 0.1, 0.34);
    const rule = B.wipe(`<path d="M${x2} 23.5H${W}" stroke="#1f521f" stroke-dasharray="2 4"/>`, [x2, 20, W - x2, 8], t0 + 0.42, 0.5);
    return out(c, `${typed}${B.show(`<text x="${r1((2 + cmd.length) * 9.1 + 4)}" y="28" font-size="15" class="cur" fill="#33ff00"> ▮</text>`, t0 + 0.5)}${rule}`, css, FONT.mono);
  }
  const t = text[0].toUpperCase() + text.slice(1);
  const css = `.gr{transform-box:fill-box;transform-origin:0 50%;animation:gr 5s ease-in-out infinite}@keyframes gr{0%,100%{transform:scaleX(1)}50%{transform:scaleX(1.6)}}`;
  const c = B.cursor('ibeam', { tint: { fill: '#2c2825', ink: '#fff' } }).at(t0 - 0.1, 10, -26);
  const typed = B.type(c, `<text x="2" y="26" font-size="19" font-weight="700" fill="#2c2825" letter-spacing="-.3">${esc(t)}</text>`, [0, 6, t.length * 11 + 10, 28], t0 + 0.1, 0.34);
  const x2 = 20 + t.length * 11;
  const rule = B.wipe(`<path d="M${x2} 20.5H${W}" stroke="#ddd8cf"/>`, [x2, 18, W - x2, 6], t0 + 0.42, 0.5);
  return out(c, `${typed}${B.fade(`<rect class="gr" x="2" y="35" width="28" height="3" fill="#3d7a73"/>`, t0 + 0.46, 0.2)}${rule}`, css, FONT.sans);
}

/** A link chip: a hand clicks it in. */
export function chip(text, { variant = 'dark', t0 = 0 } = {}) {
  const H = 34;
  const dark = variant === 'dark';
  const W = dark ? Math.round(text.length * 8.3 + 44) : Math.round(text.length * 7.6 + 46);
  const B = builder({ end: t0 + 1.0, id: 'c', scale: 1.5 });
  const c = B.cursor('hand-point').at(t0 - 0.1, W * 0.6, -26);
  const inner = dark
    ? `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" fill="#0a0a0a" stroke="#1f521f"/><text font-family="${FONT.mono}" x="13" y="22" font-size="13.5"><tspan fill="#ffb000">→ </tspan><tspan fill="#33ff00" font-weight="700">${esc(text)}</tspan></text>`
    : `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16.5" fill="#f8f7f4" stroke="#ddd8cf"/><text x="16" y="22" font-size="13.5" font-weight="600" fill="#2c2825">${esc(text)}<tspan fill="#3d7a73"> ↗</tspan></text>`;
  const body = B.click(c, inner, W / 2, H / 2, t0 + 0.12);
  const l = c.last(); c.wait(l.t + 0.15).at(l.t + 0.5, l.x + 10, H + 30, 'in');
  const f = B.finish();
  return svgDoc({ w: W, h: H, label: text, css: f.css, defs: f.defs, font: FONT.sans, body: body + f.over });
}

/** The footer, where the swarm ends its run: the cursors jump into Cathode's screen. */
export function footer(cfg, { variant = 'dark', narrow = false, t0 = 0 } = {}) {
  const W = narrow ? 480 : 900, H = 72;
  const dark = variant === 'dark';
  const ink = dark ? '#c6f0b8' : '#5c5650';
  const tw = cfg.footer.length * (dark ? 7.9 : 6.6) + 26, ks = 2;
  const full = tw + 14 + 15 * ks; // heart + text + Cathode
  const x0 = Math.round((W - full) / 2), y = 37;
  const kx = Math.round(x0 + tw + 14 - 3 * ks), ky = y + 9 - 12 * ks - 12; // his screen centre sits on the text line
  const rule = dark ? `stroke="#1f521f" stroke-dasharray="2 4"` : `stroke="#ddd8cf"`;
  const B = builder({ end: t0 + 2.6, id: 'f', scale: 1.5 });
  const xs = [0.2, 0.38, 0.5, 0.62, 0.8].map((f) => f * W);
  const [PE, BU, IB, AR, HA] = ['pencil', 'bucket', 'ibeam', 'arrow-win', 'hand-point'].map((sp, i) => B.cursor(sp, { fadeOut: 0.02, tint: sp === 'pencil' ? { fill: '#ffb000' } : {} }).at(t0 - 0.1 + i * 0.05, xs[i], -30));
  const xr = Math.round(x0 + full + 18);
  PE.go(t0 + 0.1, x0 - 18, y + 6.5).at(t0 + 0.5, 0, y + 6.5, 'lin');
  AR.go(t0 + 0.1, xr, y + 6.5).at(t0 + 0.5, W, y + 6.5, 'lin');
  BU.go(t0 + 0.5, kx + 11 * ks, ky - 4).wait(t0 + 1.0);
  const rules = `<g transform="translate(${x0 - 18},0) scale(-1,1)">${B.wipe(`<path d="M0 ${y + 6.5}H${x0 - 18}" ${rule}/>`, [0, y + 3, x0 - 18, 7], t0 + 0.1, 0.4)}</g>${B.wipe(`<path d="M${xr} ${y + 6.5}H${W}" ${rule}/>`, [xr, y + 3, W - xr, 7], t0 + 0.1, 0.4)}`;
  const heart = B.click(HA, heartbit(x0, y, 2), x0 + 7, y + 6, t0 + 0.25);
  const words = B.type(IB, `<text x="${x0 + 26}" y="${y + 11}" font-size="13" fill="${ink}" font-family="${dark ? FONT.mono : FONT.sans}">${esc(cfg.footer)}</text>`, [x0 + 24, y - 4, tw - 18, 22], t0 + 0.45, 0.4);
  const tv = B.pop(`<g class="fh">${cathode(kx, ky, ks, { face: dark ? FACE.terminal : FACE.default, snow: true, screen: 'fz' })}</g>`, kx + 11 * ks, ky + 14 * ks, t0 + 0.62, 0.34);
  // into the screen, one after the other
  const sx = kx + 11 * ks, sy = ky + 12 * ks, IN = t0 + 1.5;
  [HA, IB, PE, AR, BU].forEach((c, i) => { c.wait(Math.max(c.last().t + 0.1, IN - 0.45 + i * 0.07)); c.at(IN - 0.1 + i * 0.07, sx - 40 + i * 20, sy - 44 - (i % 2) * 10, 'io'); c.at(IN + 0.12 + i * 0.07, sx, sy, 'in', 0.2); });
  const p = B.pct;
  const hits = [0, 1, 2, 3, 4].map((i) => IN + 0.12 + i * 0.07);
  const css = BIT_CSS + SNOW_CSS +
    `.fz .zfl{animation:fzf ${B.end}s step-end both}@keyframes fzf{0%{opacity:0}${hits.map((h) => `${p(h)}{opacity:1}${p(h + 0.035)}{opacity:0}`).join('')}${p(IN + 0.5)}{opacity:1}${p(IN + 0.62)}{opacity:0}100%{opacity:0}}` +
    `.fz{animation:fz ${B.end}s step-end both}@keyframes fz{0%{transform:scaleY(1)}${p(IN + 0.44)}{transform:scaleY(.5)}${p(IN + 0.5)}{transform:scaleY(.1)}${p(IN + 0.62)}{transform:scaleY(.5)}${p(IN + 0.7)}{transform:scaleY(1)}100%{transform:scaleY(1)}}` +
    `.fh{animation:fh ${B.end}s step-end both}@keyframes fh{0%{transform:translateY(0)}${hits.map((h) => `${p(h)}{transform:translateY(1px)}${p(h + 0.035)}{transform:translateY(0)}`).join('')}${p(IN + 0.7)}{transform:translateY(-4px)}${p(IN + 0.82)}{transform:translateY(0)}100%{transform:translateY(0)}}`;
  const f = B.finish();
  return svgDoc({ w: W, h: H, label: cfg.footer, css: css + f.css, defs: f.defs, body: `${rules}${heart}${words}${tv}${f.over}` });
}
