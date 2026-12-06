// Dev only: screenshots of the SVGs as <img> on GitHub's dark and light
// backgrounds, at several animation times. Needs Playwright (not a dependency
// of the generator). Usage: node scripts/preview.mjs [file-prefix ...] [--t=0,2,5]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from './lib/svg.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const times = (args.find((a) => a.startsWith('--t=')) || '--t=0.6,2.5').slice(4).split(',').map(Number);
const width = +(args.find((a) => a.startsWith('--w=')) || '--w=900').slice(4);
const scheme = (args.find((a) => a.startsWith('--scheme=')) || '--scheme=dark').slice(9);
const tag = (args.find((a) => a.startsWith('--tag=')) || '--tag=shot').slice(6);
const names = args.filter((a) => !a.startsWith('--'));
const out = path.join(ROOT, 'preview');
fs.mkdirSync(out, { recursive: true });

const files = names.length ? names : fs.readdirSync(path.join(ROOT, 'assets')).filter((f) => f.endsWith('.svg')).map((f) => f.replace(/\.svg$/, ''));
const bg = scheme === 'dark' ? '#0d1117' : '#ffffff';
const html = `<!doctype html><body style="margin:0;background:${bg};padding:16px;width:${width}px">${files.map((f) => `<img src="file://${ROOT}/assets/${f}.svg" style="display:block;max-width:100%;margin:0 0 12px">`).join('')}</body>`;
const page = path.join(out, `_${tag}.html`);
fs.writeFileSync(page, html);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: width + 32, height: 3200 }, colorScheme: scheme });
await p.goto('file://' + page);
let prev = 0;
for (const t of times) {
  await p.waitForTimeout((t - prev) * 1000);
  prev = t;
  const f = path.join(out, `${tag}-${String(t).replace('.', '_')}s.png`);
  await p.screenshot({ path: f, fullPage: true });
  console.log(f);
}
await b.close();
