// node arac/render.mjs <klasör> [ilkKare] [sonKare] [ölçek=2]  → kareler; hızlı hareket olan karelerde 180° örtücü için 2–4 alt kare (birlestir.py ortalar); alt kare sayıları _sayi.txt'e yazılır. SAYIM=1: yalnız sayım, görüntü yok
import { createRequire } from 'node:module'; import { mkdirSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FPS = 30, [d, a = 0, b = 1214, o = 2] = process.argv.slice(2); mkdirSync(d, { recursive: true });
const br = await chromium.launch(); let i = +a; const say = []; await Promise.all([0, 1, 2, 3].map(async () => { const p = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +o });
  await p.goto(pathToFileURL(path.join(kok, 'index.html')).href + '?render'+(process.env.G?'&g':'')); await p.waitForFunction(() => window.ready);
  while (i <= +b) { const k = i++, t = k / FPS;
    const n = await p.evaluate(([t, dt]) => { const ol = () => new Map([...document.querySelectorAll('#dunya .k,#dunya .bl,.b u')].filter(e => e.offsetParent !== null && getComputedStyle(e).visibility === 'visible').map(e => { const r = e.getBoundingClientRect(); return [e, [r.left, r.top, r.right, r.bottom]]; }));
      seek(t); const x = ol(); seek(t + dt); const y = ol(); let m = 0; x.forEach((r, e) => { const q = y.get(e); if (q) m = Math.max(m, ...r.map((v, j) => Math.abs(v - q[j]))); }); return m > 9 ? 4 : m > 3.5 ? 2 : 1; }, [t, .5 / FPS]);
    say.push(`${String(k).padStart(5, '0')} ${n}`); if (process.env.SAYIM) continue;
    for (let s = 0; s < n; s++) { await p.evaluate(t => new Promise(r => { seek(t); requestAnimationFrame(() => requestAnimationFrame(() => r())); }), t + s / n * .5 / FPS);   /* iki çizim turu beklenmezse 2×'te bazı karolar boş çıkıyor */
      await p.screenshot({ path: `${d}/${String(k).padStart(5, '0')}_${String(s).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 95 }); } } })); await br.close(); writeFileSync(`${d}/_sayi.txt`, say.sort().join('\n') + '\n');
