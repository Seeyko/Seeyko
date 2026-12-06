// Project cards. One theme of the site per card, one small animated scene
// ("vignette") per project. Vignettes are drawn on a 300x140 canvas and may
// bleed sideways (the narrow layout shows a wider slice of them).
import { FONT, esc, r1, wrap, svgDoc, cathode, SNOW_CSS, BLINK_CSS } from './lib/svg.mjs';
import { crew } from './lib/build.mjs';

const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
const BLEED = `x="-90" y="0" width="480" height="140"`;

// ------------------------------------------------------------- vignettes
const V = {
  // Ciboulot: everything said to Siri, Claude or the apps lands in one memory.
  ciboulot(p) {
    const cy = '#00ffff', yel = '#ffd700';
    const ins = ['Siri', 'Claude', 'apps'], outs = ['Popote', 'Marmotti', 'Méli'];
    const ys = [24, 70, 116];
    const inP = ys.map((y) => `M72 ${y}C100 ${y} 100 70 124 70`), outP = ys.map((y) => `M176 70C200 70 200 ${y} 228 ${y}`);
    const css = `.dr{stroke-dasharray:1;animation:dr 8s linear infinite}@keyframes dr{0%{stroke-dashoffset:1}12%{stroke-dashoffset:0}100%{stroke-dashoffset:0}}` +
      `.mem{transform-box:fill-box;transform-origin:center;animation:mem 1.6s ease-in-out infinite}@keyframes mem{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}` +
      `.spin{transform-box:fill-box;transform-origin:center;animation:spin 14s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`;
    const box = (x, y, w, t, c) => `<rect x="${x}" y="${y - 11}" width="${w}" height="22" fill="#002244" stroke="${c}" stroke-width="1"/><text x="${x + w / 2}" y="${y + 4}" font-size="10.5" fill="#fff" text-anchor="middle">${esc(t)}</text>`;
    const packet = (d, c, begin, dur) => `<rect x="-2.5" y="-2.5" width="5" height="5" fill="${c}"><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${d}"/></rect>`;
    const body = `<rect ${BLEED} fill="#003366"/><rect ${BLEED} fill="url(#cg1)"/><rect ${BLEED} fill="url(#cg2)"/>
<g font-family="${FONT.mono}">
<g fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1">${[...inP, ...outP].map((d) => `<path class="dr" pathLength="1" d="${d}"/>`).join('')}</g>
<g class="mo">${inP.map((d, i) => packet(d, cy, i * 0.5, 1.5)).join('')}${outP.map((d, i) => packet(d, yel, 0.75 + i * 0.5, 1.5)).join('')}</g>
${ins.map((t, i) => box(18, ys[i], 54, t, cy)).join('')}${outs.map((t, i) => box(228, ys[i], 60, t, yel)).join('')}
<circle class="spin" cx="150" cy="70" r="33" fill="none" stroke="${cy}" stroke-opacity=".6" stroke-width="1" stroke-dasharray="3 5"/>
<g class="mem"><circle cx="150" cy="70" r="26" fill="#002244" stroke="#fff" stroke-width="1.5"/><circle cx="150" cy="70" r="21.5" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width=".8"/></g>
<text x="150" y="73.5" font-size="10" fill="#fff" text-anchor="middle" font-weight="700">memory</text>
</g>`;
    const defs = `<pattern id="cg1" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width=".6"/></pattern><pattern id="cg2" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width=".8"/></pattern>`;
    return { css, body, defs };
  },

  // My Little Garden: a watercolour garden that grows, and a 7-count breath.
  'my-little-garden'() {
    const stems = [[70, 'M70 132C66 108 78 96 72 70', '#e59aa6'], [118, 'M118 134C124 112 110 98 118 82', '#e9b949'], [164, 'M164 132C158 104 172 86 164 56', '#d98b73'], [214, 'M214 134C220 114 208 104 216 90', '#b79ad6']];
    let css = `.grow{stroke-dasharray:1;animation:grow 10s ease-out infinite}@keyframes grow{0%{stroke-dashoffset:1;opacity:1}30%{stroke-dashoffset:0}90%{stroke-dashoffset:0;opacity:1}97%,100%{stroke-dashoffset:0;opacity:0}}` +
      `.bloom{transform-box:fill-box;transform-origin:center;animation:bloom 10s cubic-bezier(.3,1.4,.5,1) infinite both}@keyframes bloom{0%,26%{transform:scale(0);opacity:1}38%{transform:scale(1)}90%{transform:scale(1);opacity:1}97%,100%{transform:scale(1);opacity:0}}` +
      `.breath{transform-box:fill-box;transform-origin:center;animation:breath 7s ease-in-out infinite}@keyframes breath{0%,100%{transform:scale(.72)}50%{transform:scale(1.12)}}` +
      `.wash{animation:wash 9s ease-in-out infinite}@keyframes wash{0%,100%{transform:translateX(-5px)}50%{transform:translateX(6px)}}`;
    const flower = (x, y, c, r, d) => `<g class="bloom" style="animation-delay:${d}s"><g fill="${c}" fill-opacity=".85">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - r}" rx="${r * 0.62}" ry="${r}" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#f6e3a1"/></g>`;
    const body = `<rect ${BLEED} fill="#fbfaf6"/>
<g filter="url(#wc)"><g class="wash"><ellipse cx="230" cy="40" rx="150" ry="36" fill="#bcd7e6" fill-opacity=".5"/><ellipse cx="20" cy="30" rx="110" ry="30" fill="#cfe3ea" fill-opacity=".45"/></g>
<circle cx="262" cy="36" r="20" fill="#f2c96b" fill-opacity=".6"/>
<path d="M-90 112C-20 86 60 100 130 108S280 90 390 104V150H-90z" fill="#a9c9a0" fill-opacity=".7"/><path d="M-90 126C0 112 90 126 170 122S320 112 390 124V150H-90z" fill="#7fae86" fill-opacity=".65"/></g>
<g fill="none" stroke="#4f8262" stroke-width="2.2" stroke-linecap="round">${stems.map(([, d], i) => `<path class="grow" pathLength="1" style="animation-delay:${i * 0.25}s" d="${d}"/>`).join('')}</g>
<g fill="#5f9a70" fill-opacity=".9"><g class="bloom" style="animation-delay:.2s"><path d="M72 104q-14 -6 -16 -16 14 0 16 16zM166 96q16 -4 18 -16 -14 0 -18 16z"/></g><g class="bloom" style="animation-delay:.5s"><path d="M118 112q12 -6 12 -16 -12 2 -12 16zM214 116q-12 -4 -14 -14 12 0 14 14z"/></g></g>
${flower(72, 68, '#e59aa6', 9, 0.3)}${flower(118, 80, '#e9b949', 7, 0.6)}${flower(164, 54, '#d98b73', 10, 0.9)}${flower(216, 88, '#b79ad6', 7.5, 1.2)}
<g class="breath"><circle cx="262" cy="36" r="26" fill="none" stroke="#3d7a73" stroke-width="1.4"/></g>`;
    const defs = `<filter id="wc" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14"/><feGaussianBlur stdDeviation="1.3"/></filter>`;
    return { css, body, defs };
  },

  // GyroDex: tick off what you have collected.
  gyrodex() {
    const shape = ['..###..', '.#####.', '.#o#o#.', '.#####.', '..#m#..', '#######', '.#####.', '.#####.', '..###..'];
    const cols = ['#b5651d', '#6b8e23', '#008080', '#cd853f', '#800080', '#8b4513', '#d2691e', '#2e8b57', '#a0522d', '#4682b4'];
    const pix = (c) => { let d = '', e = ''; shape.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') d += `M${i} ${j}h1v1h-1z`; else if (ch !== '.') e += `M${i} ${j}h1v1h-1z`; })); return `<path fill="${c}" d="${d}"/><path fill="#111" d="${e}"/>`; };
    const order = [0, 6, 2, 8, 4, 1, 9, 3];
    let css = `.got{opacity:0;animation:got 9s step-end infinite}@keyframes got{0%{opacity:0}8%{opacity:1}94%{opacity:0}}.pb{opacity:0;animation:got 9s step-end infinite}`;
    let cells = '';
    for (let i = 0; i < 10; i++) {
      const x = 16 + (i % 5) * 54, y = 30 + Math.floor(i / 5) * 46;
      const k = order.indexOf(i);
      const d = k < 0 ? null : (k * 0.85).toFixed(2);
      cells += `<rect x="${x}" y="${y}" width="46" height="40" fill="#fff"/><path d="M${x} ${y + 40}V${y}H${x + 46}" fill="none" stroke="#808080" stroke-width="2"/>` +
        `<g transform="translate(${x + 12.5},${y + 6.5}) scale(3)" shape-rendering="crispEdges">${pix('#d4d4d4').replace('#111', '#bcbcbc')}${d === null ? '' : `<g class="got" style="animation-delay:${d}s">${pix(cols[i])}</g>`}</g>` +
        (d === null ? '' : `<g class="got" style="animation-delay:${d}s"><path d="M${x + 33} ${y + 30}l3 3 6 -7" fill="none" stroke="#008000" stroke-width="2.4"/></g>`);
    }
    const pb = order.map((_, k) => `<rect class="pb" style="animation-delay:${(k * 0.85).toFixed(2)}s" x="${19 + k * 14}" y="124.5" width="11" height="9" fill="#000080"/>`).join('');
    const body = `<rect ${BLEED} fill="#008080"/><rect x="8" y="4" width="284" height="134" fill="#c0c0c0"/><path d="M8 138V4H292" fill="none" stroke="#fff" stroke-width="2"/><path d="M292 4V138H8" fill="none" stroke="#404040" stroke-width="2"/>
<rect x="12" y="8" width="276" height="16" fill="url(#gnav)"/><text x="18" y="20" font-family="${FONT.win}" font-size="11" font-weight="700" fill="#fff">gyrodex</text>
${cells}<rect x="16" y="122" width="268" height="14" fill="#fff"/><path d="M16 136V122H284" fill="none" stroke="#808080" stroke-width="2"/>${pb}`;
    const defs = `<linearGradient id="gnav"><stop offset="0" stop-color="#000080"/><stop offset="1" stop-color="#1084d0"/></linearGradient>`;
    return { css, body, defs };
  },

  // Relay: one post, approved by a human, fans out to every network.
  relay() {
    // Relay's logo (assets/favicon.svg in Seeyko/relay): 64x64, grey stem + gradient R.
    const relayMark = (x, y, size) => `<g transform="translate(${x},${y}) scale(${(size / 64).toFixed(4)})" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="11.6"><path stroke="#8E949E" d="M14.02 9.38V54.62"/><path stroke="url(#rlg)" d="M28.52 9.38L37.80 9.38A12.18 12.18 0 0 1 37.80 33.74L28.52 33.74L49.40 54.62"/></g>`;
    const or = '#ff5a1f', ink = '#1b1a19', key = '#ece9e3';
    const T = 9; // seconds per loop
    const O = [86, 104]; // where the lines leave the post
    const nodes = [[128, 24, 'yt'], [172, 27, 'ig'], [214, 40, 'x'], [248, 66, 'in'], [270, 103, 'web']];
    const line = ([x, y]) => `M${O[0]} ${O[1]}C${r1(O[0] + (x - O[0]) * 0.62)} ${O[1]} ${x} ${r1(y + (O[1] - y) * 0.72)} ${x} ${y}`;
    const glyph = {
      yt: `<rect x="-7.5" y="-5.2" width="15" height="10.4" rx="3.2" fill="${ink}"/><path d="M-2 -2.8V2.8L3 0z" fill="${key}"/>`,
      ig: `<rect x="-6.3" y="-6.3" width="12.6" height="12.6" rx="3.6" fill="none" stroke="${ink}" stroke-width="1.7"/><circle r="2.9" fill="none" stroke="${ink}" stroke-width="1.7"/><circle cx="3.5" cy="-3.5" r="1" fill="${ink}"/>`,
      x: `<path d="M-5.5 -6L5.5 6M5.5 -6L-5.5 6" fill="none" stroke="${ink}" stroke-width="2.1"/>`,
      in: `<rect x="-7" y="-7" width="14" height="14" rx="2.4" fill="${ink}"/><path d="M-4.4 -1.6h2v5.4h-2zM-1 -1.6h1.9v.8c1.3 -1.6 4 -1.2 4 1.4v3.2h-2v-2.8c0 -1.5 -1.9 -1.5 -1.9 0v2.8h-2z" fill="${key}"/><circle cx="-3.4" cy="-4" r="1.2" fill="${key}"/>`,
      web: `<circle r="6.6" fill="none" stroke="${ink}" stroke-width="1.6"/><ellipse rx="2.9" ry="6.6" fill="none" stroke="${ink}" stroke-width="1.4"/><path d="M-6.6 0H6.6" stroke="${ink}" stroke-width="1.4"/>`,
    };
    const hit = (i) => 38 + i * 1.5; // % of the loop when the post lands on network i
    let css = `.rl{stroke-dasharray:1;animation:rl ${T}s linear infinite}@keyframes rl{0%,15%{stroke-dashoffset:1;opacity:1}27%{stroke-dashoffset:0}92%{stroke-dashoffset:0;opacity:1}97%,100%{stroke-dashoffset:0;opacity:0}}` +
      `.rp{stroke-dasharray:.1 .9;stroke-dashoffset:.1;opacity:0;animation:rp ${T}s linear infinite}@keyframes rp{0%,28%{stroke-dashoffset:.1;opacity:0}29%{opacity:1}40%{stroke-dashoffset:-.9;opacity:1}41%,60%{stroke-dashoffset:.1;opacity:0}61%{opacity:1}72%{stroke-dashoffset:-.9;opacity:1}73%,100%{stroke-dashoffset:-.9;opacity:0}}` +
      `.rd{animation:rd ${T}s step-end infinite}@keyframes rd{0%{opacity:1}13%{opacity:0}96%{opacity:1}}` +
      `.ra{animation:ra ${T}s step-end infinite}@keyframes ra{0%{opacity:0}13%{opacity:1}96%{opacity:0}}` +
      `.rk{transform-box:fill-box;transform-origin:center;animation:rk ${T}s cubic-bezier(.3,1.5,.5,1) infinite}@keyframes rk{0%,13%{transform:scale(0)}18%,96%{transform:scale(1)}100%{transform:scale(0)}}` +
      `.rc{animation:rc ${T}s cubic-bezier(.6,0,.2,1) infinite}@keyframes rc{0%{transform:translate(122px,150px);opacity:0}3%{opacity:1}11%{transform:translate(58px,120px)}12.5%{transform:translate(58px,122px)}14%,18%{transform:translate(58px,120px);opacity:1}26%,100%{transform:translate(96px,152px);opacity:0}}` +
      `.rg{animation:rg ${T}s ease-in-out infinite}@keyframes rg{0%,13%{opacity:.25}30%,90%{opacity:1}100%{opacity:.25}}`;
    nodes.forEach((_, i) => {
      css += `.rn${i}{transform-box:fill-box;transform-origin:center;animation:rn${i} ${T}s ease-out infinite}@keyframes rn${i}{0%,${hit(i) - 2}%{opacity:.34;transform:scale(.92)}${hit(i)}%{opacity:1;transform:scale(1.12)}${hit(i) + 3}%,93%{opacity:1;transform:scale(1)}98%,100%{opacity:.34;transform:scale(.92)}}` +
        `.ro${i}{transform-box:fill-box;transform-origin:center;animation:ro${i} ${T}s cubic-bezier(.3,1.5,.5,1) infinite}@keyframes ro${i}{0%,${hit(i)}%{transform:scale(0)}${hit(i) + 4}%,93%{transform:scale(1)}97%,100%{transform:scale(0)}}`;
    });
    const paths = nodes.map(line);
    const node = ([x, y, g], i) => `<g class="rn${i}"><rect x="${x - 13}" y="${y - 13}" width="26" height="26" rx="7" fill="${key}"/><rect x="${x - 13}" y="${y + 8}" width="26" height="5" rx="2.5" fill="#000" fill-opacity=".1"/><g transform="translate(${x},${y})">${glyph[g]}</g></g>` +
      `<g class="ro${i}"><circle cx="${x + 12}" cy="${y - 12}" r="5.2" fill="${or}" stroke="#0b0b0c" stroke-width="1.6"/><path d="M${x + 9.7} ${y - 12}l1.7 1.7 3.1 -3.4" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const body = `<rect ${BLEED} fill="#0b0b0c"/><rect ${BLEED} fill="url(#rgl)"/>
<g class="rg" fill="none" stroke-linecap="round"><g stroke="${or}" stroke-width="5" stroke-opacity=".5" filter="url(#rbl)">${paths.map((d, i) => `<path class="rl" pathLength="1" style="animation-delay:${(i * 0.08).toFixed(2)}s" d="${d}"/>`).join('')}</g>
<g stroke="#ff7a45" stroke-width="1.6">${paths.map((d, i) => `<path class="rl" pathLength="1" style="animation-delay:${(i * 0.08).toFixed(2)}s" d="${d}"/>`).join('')}</g></g>
<g class="mo" fill="none" stroke="#ffd9c7" stroke-width="2" stroke-linecap="round">${paths.map((d) => `<path class="rp" pathLength="1" d="${d}"/>`).join('')}</g>
${nodes.map(node).join('')}
<g font-family="${FONT.sans}">
<rect x="14" y="26" width="72" height="78" rx="7" fill="#17171a"/>
<rect class="rd" x="14.5" y="26.5" width="71" height="77" rx="6.5" fill="none" stroke="#5a5a60" stroke-dasharray="4 3"/>
<rect class="ra" x="14.5" y="26.5" width="71" height="77" rx="6.5" fill="none" stroke="${or}"/>
${relayMark(21, 33, 12)}<rect x="36" y="34.5" width="26" height="3.6" rx="1.8" fill="#6a6a70"/><rect x="36" y="40.6" width="16" height="3" rx="1.5" fill="#3f3f45"/>
<rect x="22" y="51" width="56" height="3.4" rx="1.7" fill="#d9d6d0"/><rect x="22" y="57.6" width="50" height="3.4" rx="1.7" fill="#d9d6d0"/><rect x="22" y="64.2" width="33" height="3.4" rx="1.7" fill="#d9d6d0"/>
<rect x="22" y="73" width="56" height="23" rx="3.5" fill="#26262b"/>${relayMark(40.5, 74.5, 20)}
<g class="rk"><circle cx="84" cy="28" r="9" fill="${or}" stroke="#0b0b0c" stroke-width="2"/><path d="M79.8 28.2l3 3 5.4 -6" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></g>
<g class="rd"><rect x="18.5" y="112.5" width="63" height="19" rx="9.5" fill="#101012" stroke="#5a5a60"/><text x="50" y="125.6" font-size="10.5" fill="#d9d6d0" text-anchor="middle" font-weight="600">approve</text></g>
<g class="ra"><rect x="18.5" y="112.5" width="63" height="19" rx="9.5" fill="${or}" stroke="${or}"/><text x="50" y="125.6" font-size="10.5" fill="#fff" text-anchor="middle" font-weight="700">approved</text></g>
</g>
<g class="mo"><g class="rc"><path d="M0 0v13.5l3.6 -3.3 2.6 5.8 2.4 -1.1 -2.6 -5.7h4.9z" fill="#fff" stroke="#111" stroke-width="1" stroke-linejoin="round"/></g></g>`;
    const defs = `<linearGradient id="rlg" gradientUnits="userSpaceOnUse" x1="30" y1="6" x2="52" y2="58"><stop offset="0" stop-color="#FF9A1A"/><stop offset=".45" stop-color="#FF5A1F"/><stop offset="1" stop-color="#FF2E3D"/></linearGradient><radialGradient id="rgl" gradientUnits="userSpaceOnUse" cx="96" cy="112" r="230"><stop offset="0" stop-color="${or}" stop-opacity=".2"/><stop offset=".5" stop-color="${or}" stop-opacity=".05"/><stop offset="1" stop-color="${or}" stop-opacity="0"/></radialGradient><filter id="rbl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>`;
    return { css: css + `@media (prefers-reduced-motion:reduce){.rd{display:none}}`, body, defs };
  },

  // Skoolbook: a class library, books go out and come back.
  skoolbook() {
    const pal = ['#b95c3a', '#3d7a73', '#a8822a', '#2c2825', '#d9a48f', '#5a9d95', '#e3c98a', '#8c4329'];
    let seed = 5;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const shelf = (y0, out, x0, gap) => {
      let x = x0, s = '', i = 0;
      while (x < 380) {
        const w = 9 + Math.floor(rnd() * 9), h = 34 + Math.floor(rnd() * 16), c = pal[Math.floor(rnd() * pal.length)];
        const bk = `<rect x="${x}" y="${y0 - h}" width="${w}" height="${h}" rx="1.2" fill="${c}"/><rect x="${x + 2}" y="${y0 - h + 6}" width="${w - 4}" height="2" fill="#fbfaf6" fill-opacity=".7"/><rect x="${x + 2}" y="${y0 - 10}" width="${w - 4}" height="1.4" fill="#fbfaf6" fill-opacity=".5"/>`;
        s += out.includes(i) ? `<g class="bo bo${out.indexOf(i)}">${bk}</g>` : bk;
        x += w + (rnd() < 0.12 ? 10 : 1.5); i++;
        if (gap && x > gap[0] && x < gap[0] + 20) x = gap[1];
      }
      return s + `<rect x="-90" y="${y0}" width="480" height="4" fill="#2c2825"/>`;
    };
    const css = SNOW_CSS + `.bo{animation:bo 6s cubic-bezier(.5,0,.3,1) infinite}.bo1{animation-delay:-3s}.bo2{animation-delay:-1.4s}.bo3{animation-delay:-4.5s}@keyframes bo{0%,8%{transform:translateY(0)}20%,58%{transform:translateY(-70px)}72%,100%{transform:translateY(0)}}`;
    const body = `<rect ${BLEED} fill="#f3f1ed"/>${shelf(64, [9, 21], -86)}${shelf(132, [5, 15], -80, [186, 228])}${cathode(183, 88, 2, { snow: true })}`;
    return { css, body };
  },

  // Teach Tools: pick what to generate, it fills up.
  'teach-tools'() {
    const g = '#33ff00', dim = '#25b000', amber = '#ffb000';
    const css = `.ts{opacity:0;animation:ts 5s step-end infinite}.ts1{animation-name:ts1}@keyframes ts{0%{opacity:1}50%{opacity:0}}@keyframes ts1{0%{opacity:0}50%{opacity:1}}` +
      `.fill{opacity:0;animation:f0 2.5s step-end infinite}` +
      `.ok{opacity:0;animation:ok 2.5s step-end infinite}@keyframes ok{0%{opacity:0}80%{opacity:1}}`;
    const row = (i, t) => `<rect class="ts ts${i}" x="20" y="${46 + i * 26}" width="260" height="22" fill="${g}" fill-opacity=".1"/><text class="ts ts${i}" x="28" y="${61.5 + i * 26}" font-size="13" fill="${amber}">&gt;</text><text x="46" y="${61.5 + i * 26}" font-size="13" fill="${g}" font-weight="700">${t}</text><g class="ts ts${i}"><text class="ok" x="272" y="${61.5 + i * 26}" font-size="12" fill="${amber}" text-anchor="end">done</text></g>`;
    const N = 20, bar = Array.from({ length: N }, (_, k) => `<rect class="fill f${k}" x="${29 + k * 12.2}" y="113" width="9.2" height="10" fill="${g}"/>`).join('');
    const body = `<rect ${BLEED} fill="#07100a"/>
<g font-family="${FONT.mono}"><text x="20" y="30" font-size="13"><tspan fill="${amber}">$</tspan><tspan fill="#d8ffcc"> generate</tspan><tspan fill="${dim}"> --with ai</tspan></text>
${row(0, 'exercises')}${row(1, 'images')}
<rect x="24.5" y="108.5" width="251" height="19" fill="none" stroke="#1f521f"/>${bar}</g>`;
    const steps = Array.from({ length: N }, (_, k) => `.f${k}{animation-name:f${k}}@keyframes f${k}{0%{opacity:0}${(10 + (k * 68) / N).toFixed(1)}%{opacity:1}}`).join('');
    return { css: css + steps + `@media (prefers-reduced-motion:reduce){.fill,.ts0,.ts0 .ok{opacity:1}}`, body };
  },
};

// ---------------------------------------------------------------- styles
const S = {
  terminal: { font: FONT.mono, cw: 7.85, fs: 13, bg: '#0a0a0a', border: '#1f521f', type: '#ffb000', title: '#33ff00', desc: '#c6f0b8', url: '#25b000', tagStroke: '#1f521f', tagText: '#33ff00', tagFill: 'none', titleExtra: 'letter-spacing=".5"', scan: true },
  blueprint: { font: FONT.mono, cw: 7.85, fs: 13, bg: '#003366', border: '#5c85ad', type: '#00ffff', title: '#ffffff', desc: '#e6eef6', url: '#ffd700', tagStroke: '#00ffff', tagText: '#ffffff', tagFill: 'none', titleExtra: 'letter-spacing="2"', grid: true },
  default: { font: FONT.sans, cw: 6.75, fs: 13.5, bg: '#f8f7f4', border: '#ddd8cf', type: '#2f6b64', title: '#2c2825', desc: '#5c5650', url: '#756d64', tagStroke: 'none', tagText: '#5c5650', tagFill: '#ebe8e1', titleExtra: 'letter-spacing="-.5"', round: 10 },
  'paper-clay': { font: FONT.sans, cw: 6.75, fs: 13.5, bg: '#f8f7f4', border: '#ddd8cf', type: '#b95c3a', title: '#2c2825', desc: '#5c5650', url: '#756d64', tagStroke: 'none', tagText: '#5c5650', tagFill: '#ebe8e1', titleExtra: 'letter-spacing="-.5"', round: 10 },
  relay: { font: FONT.sans, cw: 6.75, fs: 13.5, bg: '#0b0b0c', border: '#2c2c30', type: '#ff5a1f', title: '#f7f6f3', desc: '#b9b6b0', url: '#8d8a85', tagStroke: '#3a3a3f', tagText: '#e8e6e1', tagFill: '#161618', titleExtra: 'letter-spacing="-.5"', round: 10 },
  retro90s: { font: FONT.win, cw: 6.9, fs: 13, bg: '#c0c0c0', border: '#404040', type: '#ffffff', title: '#000080', desc: '#000000', url: '#0000ff', tagStroke: '#000', tagText: '#000', tagFill: '#c0c0c0', win: true },
};

export function card(p, { narrow = false, t0 = 0 } = {}) {
  const st = S[p.style];
  const W = narrow ? 480 : 900;
  const tx = narrow ? 22 : 34;
  const textW = narrow ? W - 2 * tx : 520;
  const cpl = Math.floor(textW / st.cw);
  const desc = wrap(p.text, cpl);
  const top = narrow ? 150 : 0;
  const yType = top + (st.win ? 54 : 46), yTitle = yType + 32, yDesc = yTitle + 27, lh = 19;
  const yTags = yDesc + desc.length * lh - 2;
  const H = narrow ? yTags + 40 : 198;
  const v = V[p.id](p);
  const vx = narrow ? 16 : W - 300 - 20, vy = narrow ? (st.win ? 34 : 16) : (st.win ? 42 : 29), vw = narrow ? W - 32 : 300;
  let css = (v.css || '') + BLINK_CSS;
  let defs = (v.defs || '') + `<clipPath id="card"><rect width="${W}" height="${H}" rx="${st.round || 8}"/></clipPath><clipPath id="vg"><rect x="${vx}" y="${vy}" width="${vw}" height="140" rx="${st.win ? 0 : 5}"/></clipPath>`;
  let bg = `<rect width="${W}" height="${H}" fill="${st.bg}"/>`;
  if (st.grid) {
    defs += `<pattern id="kg1" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width=".6"/></pattern><pattern id="kg2" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width=".8"/></pattern>`;
    bg += `<rect width="${W}" height="${H}" fill="url(#kg1)"/><rect width="${W}" height="${H}" fill="url(#kg2)"/><rect x="7" y="7" width="${W - 14}" height="${H - 14}" fill="none" stroke="#fff" stroke-opacity=".45"/>`;
  }
  if (st.win) {
    defs += `<linearGradient id="wnav"><stop offset="0" stop-color="#000080"/><stop offset="1" stop-color="#1084d0"/></linearGradient>`;
    bg += `<path d="M1 ${H}V1H${W}" fill="none" stroke="#fff" stroke-width="2"/><path d="M${W - 1} 0V${H - 1}H0" fill="none" stroke="#404040" stroke-width="2"/><rect x="5" y="5" width="${W - 10}" height="22" fill="url(#wnav)"/>` +
      [0, 1, 2].map((i) => `<rect x="${W - 25 - i * 19}" y="8" width="16" height="16" fill="#c0c0c0"/><path d="M${W - 25 - i * 19} 24V8h16" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M${W - 9 - i * 19} 8v16h-16" fill="none" stroke="#404040" stroke-width="1.5"/><text x="${W - 17 - i * 19}" y="20.5" font-size="11" font-weight="700" text-anchor="middle">${['×', '□', '_'][i]}</text>`).join('');
  }
  // tags
  let x = tx;
  const tagList = [];
  for (const t of p.tags) {
    const w = Math.round(t.length * (st.cw - 1) + 18);
    let m;
    if (st.win) m = `<rect x="${x}" y="${yTags}" width="${w}" height="20" fill="#c0c0c0"/><path d="M${x} ${yTags + 20}V${yTags}h${w}" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M${x + w} ${yTags}v20h-${w}" fill="none" stroke="#404040" stroke-width="1.6"/>`;
    else m = `<rect x="${x + 0.5}" y="${yTags + 0.5}" width="${w}" height="20" rx="${st.round ? 10 : 0}" fill="${st.tagFill}" stroke="${st.tagStroke}"/>`;
    m += `<text x="${x + w / 2}" y="${yTags + 14.5}" font-size="11" fill="${st.tagText}" text-anchor="middle">${esc(t)}</text>`;
    tagList.push({ m, x: x + w / 2, y: yTags + 10 });
    x += w + 7;
  }
  const typeTxt = p.type + (p.archived ? ' · ARCHIVED' : '');
  const urlX = narrow ? W - tx : tx + textW;
  const head = st.win
    ? `<text x="${tx}" y="${yType}" font-size="11" fill="#404040" letter-spacing="1">${esc(typeTxt)}</text>`
    : `<text x="${tx}" y="${yType}" font-size="11" fill="${st.type}" letter-spacing="${st.font === FONT.mono ? 1.2 : 1.8}" font-weight="600">${esc(typeTxt)}</text><text x="${urlX}" y="${yType}" font-size="11.5" fill="${st.url}" text-anchor="end">${esc(host(p.url))} ↗</text>`;
  const titleEl = st.win
    ? `<text x="${tx}" y="${yTitle}" font-family="${FONT.page}" font-size="29" font-weight="700" fill="#000080">${esc(p.title)}</text>`
    : `<text x="${tx}" y="${yTitle}" font-size="25" font-weight="700" fill="${st.title}" ${st.titleExtra || ''}${p.style === 'terminal' ? ' filter="url(#tglow)"' : ''}>${esc(p.style === 'blueprint' ? p.title.toUpperCase() : p.style === 'terminal' ? '> ' + p.title : p.title)}</text>`;
  if (p.style === 'terminal') defs += `<filter id="tglow" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><pattern id="cscan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".34"/></pattern>`;
  // the build: sketch, pour, select the picture, type, click the tags
  const K = crew({ id: 'k', W, H, t0 });
  const { B } = K;
  K.sketch(st.round || 8);
  const border = st.win ? '' : `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${(st.round || 8) - 0.5}" fill="none" stroke="${st.border}"/>`;
  const ground = K.ground(bg + (st.win ? `<text x="12" y="20.5" font-size="12" font-weight="700" fill="#fff">${esc(host(p.url))}</text>` : '') + border, narrow ? W * 0.3 : tx + 150, narrow ? top + 60 : H * 0.6);
  const pic = B.select(K.AR, `<g clip-path="url(#vg)"><svg x="${vx}" y="${vy}" width="${vw}" height="140" viewBox="${r1((300 - vw) / 2)} 0 ${vw} 140" overflow="hidden">${v.body}</svg></g>
<rect x="${vx + 0.5}" y="${vy + 0.5}" width="${vw - 1}" height="139" rx="${st.win ? 0 : 5}" fill="none" stroke="${st.win ? '#404040' : st.border}"/>`, [vx - 1, vy - 1, vw + 2, 142], t0 + 0.8, 0.6, st.title);
  const headEl = B.type(K.IB, head, [tx - 2, yType - 13, (narrow ? W - 2 * tx : textW) + 6, 18], t0 + 0.9, 0.2);
  const titleBox = [tx - 6, yTitle - 28, Math.min(textW, p.title.length * (st.font === FONT.mono ? 17.5 : 15.5) + 44), 40];
  const titleB = B.type(K.IB, titleEl, titleBox, t0 + 1.16, 0.26);
  const descEl = B.typeLines(K.IB, desc.map((l, i) => `<text x="${tx}" y="${yDesc + i * lh}" font-size="${st.fs}" fill="${st.desc}">${esc(l)}</text>`), desc.map((l, i) => [tx - 2, yDesc + i * lh - 14, Math.min(textW + 8, l.length * st.cw + 14), lh + 1]), t0 + 1.5, 0.24);
  const tags = K.tags(tagList, 1.5 + desc.length * 0.24 + 0.05);
  const fin = K.done();
  css += fin.css; defs += fin.defs;
  const body = `<g clip-path="url(#card)">${ground}
${pic}
${headEl}${titleB}
${descEl}
${tags}
${st.scan ? B.fade(`<rect width="${W}" height="${H}" fill="url(#cscan)"/>`, t0 + 0.7, 0.3) : ''}</g>
${fin.over}`;
  return svgDoc({ w: W, h: H, label: `${p.title}. ${p.text}`, css, defs, body, font: st.font });
}
