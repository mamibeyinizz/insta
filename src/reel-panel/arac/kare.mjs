// node arac/kare.mjs <klasör> <sn> [sn…]  → 2× örneklenip 1080×1920'ye indirilmiş kareler
import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { mkdirSync, rmSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [cikti, ...z] = process.argv.slice(2); mkdirSync(cikti, { recursive: true });
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
await Promise.all([0, 1, 2].map(async w => { const p = await c.newPage(); p.on('pageerror', e => { console.error(String(e)); process.exit(1); });
  await p.goto(pathToFileURL(path.join(kok, 'index.html')).href + '?render'); await p.waitForFunction(() => window.ready);
  for (let i = w; i < z.length; i += 3) { await p.evaluate(t => seek(t), +z[i]); const f = path.join(cikti, 't' + (+z[i]).toFixed(2).padStart(5, '0')); await p.screenshot({ path: f + '@2x.png' }); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f + '@2x.png', '-vf', 'scale=1080:1920:flags=lanczos', f + '.png']); rmSync(f + '@2x.png'); } }));
await b.close();
