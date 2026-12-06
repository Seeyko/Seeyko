// Dev only: render README.md roughly as GitHub would (dark or light, wide or
// phone width) and screenshot it at several times. Needs Playwright.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from './lib/svg.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=')[1];
const scheme = arg('scheme', 'dark'), width = +arg('w', 900), times = arg('t', '1').split(',').map(Number), tag = arg('tag', `page-${scheme}-${width}`);
const out = path.join(ROOT, 'preview');
fs.mkdirSync(out, { recursive: true });
const md = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:24px;background:${scheme === 'dark' ? '#0d1117' : '#fff'};font-family:-apple-system,'Segoe UI',sans-serif}main{width:${width}px;margin:auto}img{max-width:100%;vertical-align:middle}p{margin:0 0 16px}picture{display:block;margin-bottom:16px}p picture{display:inline;margin:0}</style><main>${md}</main>`;
const page = path.join(ROOT, `_preview-${tag}.html`);
fs.writeFileSync(page, html);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: width + 48, height: 4200 }, colorScheme: scheme });
await p.goto('file://' + page);
let prev = 0;
for (const t of times) { await p.waitForTimeout((t - prev) * 1000); prev = t; const f = path.join(out, `${tag}-${String(t).replace('.', '_')}s.png`); await p.screenshot({ path: f, fullPage: true }); console.log(f); }
await b.close();
fs.rmSync(page);
