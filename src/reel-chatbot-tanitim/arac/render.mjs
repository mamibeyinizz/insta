// node arac/render.mjs <klasör> [ilkKare] [sonKare] [ölçek=2]  → kareler; hızlı hareket olan karelerde kare başına tek örnek; örnek sayıları _sayi.txt'e yazılır. SAYIM=1: yalnız sayım, görüntü yok
import { createRequire } from 'node:module'; import { mkdirSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FPS = 30, [d, a = 0, b = 1184, o = 2] = process.argv.slice(2); mkdirSync(d, { recursive: true });
const br = await chromium.launch(); let i = +a; const say = []; await Promise.all([0, 1, 2, 3].map(async () => { const p = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +o });
  await p.goto(pathToFileURL(path.join(kok, 'index.html')).href + '?render'); await p.waitForFunction(() => window.ready);
  while (i <= +b) { const k = i++, t = k / FPS;
    const n = 1;   /* hareket bulanıklığı yok: yazı her karede keskin */
    say.push(`${String(k).padStart(5, '0')} ${n}`); if (process.env.SAYIM) continue;
    for (let s = 0; s < n; s++) { await p.evaluate(t => new Promise(r => { seek(t); requestAnimationFrame(() => requestAnimationFrame(() => r())); }), t + s / n * .5 / FPS);   /* iki çizim turu beklenmezse 2×'te bazı karolar boş çıkıyor */
      await p.screenshot({ path: `${d}/${String(k).padStart(5, '0')}_${String(s).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 95 }); } } })); await br.close(); writeFileSync(`${d}/_sayi.txt`, say.sort().join('\n') + '\n');
