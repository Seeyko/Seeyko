// Section labels, link chips and the footer. These sit straight on GitHub's
// page background, so each has a dark build (terminal) and a light one (paper).
import { FONT, esc, heartbit, sprite, svgDoc, BIT_CSS } from './lib/svg.mjs';
import * as T3 from './lib/three.mjs';

/** text: "projets", or { dir, title } when the folder name and the heading differ. */
export function label(spec, { variant = 'dark', narrow = false } = {}) {
  const W = narrow ? 480 : 900, H = 44;
  const text = typeof spec === 'string' ? spec : spec.title;
  if (variant === 'dark') {
    const cmd = `ls ${typeof spec === 'string' ? spec : spec.dir}/`;
    const css = `.cur{animation:cur 1.06s step-end infinite}@keyframes cur{0%{opacity:1}50%{opacity:0}}`;
    const x2 = 12 + (2 + cmd.length + 2) * 9.1 + 8;
    return svgDoc({ w: W, h: H, label: text, css, font: FONT.mono, body:
      `<text x="2" y="28" font-size="15"><tspan fill="#ffb000">$</tspan><tspan fill="#33ff00" font-weight="700"> ${esc(cmd)}</tspan><tspan class="cur" fill="#33ff00"> ▮</tspan></text><path d="M${Math.round(x2)} 23.5H${W}" stroke="#1f521f" stroke-dasharray="2 4"/>` });
  }
  const t = text[0].toUpperCase() + text.slice(1);
  const css = `.gr{transform-box:fill-box;transform-origin:0 50%;animation:gr 5s ease-in-out infinite}@keyframes gr{0%,100%{transform:scaleX(1)}50%{transform:scaleX(1.6)}}`;
  return svgDoc({ w: W, h: H, label: text, css, font: FONT.sans, body:
    `<text x="2" y="26" font-size="19" font-weight="700" fill="#2c2825" letter-spacing="-.3">${esc(t)}</text><rect class="gr" x="2" y="35" width="28" height="3" fill="#3d7a73"/><path d="M${20 + t.length * 11} 20.5H${W}" stroke="#ddd8cf"/>` });
}

export function chip(text, { variant = 'dark' } = {}) {
  const H = 34;
  if (variant === 'dark') {
    const W = Math.round(text.length * 8.3 + 44);
    return svgDoc({ w: W, h: H, label: text, font: FONT.mono, body:
      `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" fill="#0a0a0a" stroke="#1f521f"/><text x="13" y="22" font-size="13.5"><tspan fill="#ffb000">→ </tspan><tspan fill="#33ff00" font-weight="700">${esc(text)}</tspan></text>` });
  }
  const W = Math.round(text.length * 7.6 + 46);
  return svgDoc({ w: W, h: H, label: text, font: FONT.sans, body:
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16.5" fill="#f8f7f4" stroke="#ddd8cf"/><text x="16" y="22" font-size="13.5" font-weight="600" fill="#2c2825">${esc(text)}<tspan fill="#3d7a73"> ↗</tspan></text>` });
}

export function footer(cfg, { variant = 'dark', narrow = false } = {}) {
  const W = narrow ? 480 : 900, H = 184;
  const dark = variant === 'dark';
  const mesh = T3.heartWire();
  const cx = W / 2, cy = 66;
  const K = T3.keys(mesh, { cx, cy, s: 58, D: 3.6, N: 24, rot: (t) => T3.compose(T3.Rx(0.1), T3.Ry(t * T3.TAU)) });
  const css = BIT_CSS;
  const ink = dark ? '#c6f0b8' : '#5c5650';
  const tw = cfg.footer.length * (dark ? 7.9 : 6.6);
  const x0 = cx - (tw + 26) / 2;
  const body = `${dark ? `<g filter="url(#hg)">` : '<g>'}${T3.wire(mesh, K, { dur: 9, stroke: '#ff3333', width: 1.5, far: 0.22 })}</g>
<ellipse cx="${cx}" cy="136" rx="46" ry="4" fill="${dark ? '#ff3333' : '#2c2825'}" opacity=".13"/>
${sprite(dark ? 'cathode' : 'cathode-default', cx - 128, 92, 2)}
${heartbit(x0, 157, 2)}<text x="${x0 + 26}" y="168" font-size="13" fill="${ink}" font-family="${dark ? FONT.mono : FONT.sans}">${esc(cfg.footer)}</text>`;
  const defs = `<filter id="hg" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  return svgDoc({ w: W, h: H, label: cfg.footer, css, defs, body });
}
