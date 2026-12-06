// Dev only: one SVG as <img>, at a given time, device scale and background.
// node scripts/shot.mjs <asset> <out.png> [--t=2] [--w=900] [--scale=2] [--bg=#0d1117]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { ROOT } from './lib/svg.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [name, out] = process.argv.slice(2);
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=')[1];
const w = +arg('w', 900), bg = arg('bg', '#0d1117');
const html = `/tmp/_shot-${process.pid}.html`;
fs.writeFileSync(html, `<body style="margin:0;background:${bg};padding:12px;width:${w}px"><img src="${ROOT}/assets/${name}.svg" width="${w}" style="display:block"></body>`);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: w + 24, height: 400 }, deviceScaleFactor: +arg('scale', 2) });
await p.goto('file://' + html);
await p.waitForTimeout(+arg('t', 2) * 1000);
await p.screenshot({ path: out, fullPage: true });
await b.close();
fs.rmSync(html);
