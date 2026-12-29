// node arac/render.mjs <klasör> [''|kalici] [ilkKare] [sonKare]  → 2× örneklenmiş kareler. Hareket bulanıklığı yok (yazı net kalsın).
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FPS = 30, [d, v = '', a = 0, b = 809] = process.argv.slice(2); mkdirSync(d, { recursive: true });
const br = await chromium.launch(); let i = +a; await Promise.all([0, 1, 2, 3].map(async () => { const p = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  p.on('pageerror', e => { console.error(String(e)); process.exit(1); });
  await p.goto(pathToFileURL(path.join(kok, 'index.html')).href + '?render' + (v ? '&' + v : '')); await p.waitForFunction(() => window.ready);
  while (i <= +b) { const k = i++; await p.evaluate(t => new Promise(r => { seek(t); requestAnimationFrame(() => requestAnimationFrame(() => r())); }), k / FPS);   /* iki çizim turu beklenmezse 2×'te bazı karolar boş çıkıyor */
    await p.screenshot({ path: `${d}/${String(k).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 95 }); } })); await br.close();
