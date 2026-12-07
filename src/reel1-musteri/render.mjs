// kullanım: node render.mjs <çıktıDizini> <fps> <k> <n> <toplamKare> [t1 t2 ...]   (aura/render.mjs yaklaşımı; saydam PNG katman)
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const [outDir, fps, k, n, total, ...times] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const TIMING = JSON.parse(fs.readFileSync(process.env.TIMING_FILE || (dir + '/timing.json')));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.error('PAGEERR', e.message));
await page.goto('file://' + dir + '/index.html');
await page.evaluate(T => { window.TIMING = T; }, TIMING);
await page.waitForFunction('window.ready===true', null, { timeout: 60000 });
const jobs = times.map(t => ({ t: parseFloat(t), name: 't' + parseFloat(t).toFixed(2) }));
if (!times.length) for (let f = parseInt(k); f < parseInt(total); f += parseInt(n)) jobs.push({ t: (f + 0.5) / parseFloat(fps), name: 'f' + String(f).padStart(5, '0') });
for (const j of jobs) { await page.evaluate(t => window.frame(t), j.t); await page.screenshot({ path: path.join(outDir, j.name + '.png'), omitBackground: true }); }
await browser.close();
