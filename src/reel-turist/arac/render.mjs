// node arac/render.mjs <klasör> [ilkKare] [sonKare]  → 2× kareler + plan-*.json (her karenin kaç alt kareden oluştuğu). Hızlı harekette 180° örtücü için 2–12 alt kare; birlestir.py ortalar.
// Klasörde aynı planla duran kareler atlanır; sahne.js değiştiyse o kareleri önce silin.
// (her işçiye ayrı tarayıcı: çizim süreci tek iş parçacıklı)
import { createRequire } from 'node:module'; import { mkdirSync, writeFileSync, existsSync, statSync, readdirSync, readFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FPS = 30, [d, a = 0, b = 1091] = process.argv.slice(2); mkdirSync(d, { recursive: true });
let i = +a; const plan = {}, eski = {}; for (const f of readdirSync(d).filter(f => f.startsWith('plan-')).sort()) Object.assign(eski, JSON.parse(readFileSync(`${d}/${f}`)));
await Promise.all([0, 1, 2, 3].map(async () => { const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  await p.goto(pathToFileURL(path.join(kok, 'index.html')).href + '?render'); await p.waitForFunction(() => window.ready);
  while (i <= +b) { const k = i++, t = k / FPS, ad = String(k).padStart(5, '0');
    const n = await p.evaluate(([t, dt]) => { const ol = () => new Map([...document.querySelectorAll('#dunya .k,#dunya .ad,#stage u')].filter(e => e.offsetParent !== null && getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > .05).map(e => { const r = e.getBoundingClientRect(); return [e, [r.left, r.top, r.right, r.bottom]]; }));
      seek(t); const x = ol(); seek(t + dt); const y = ol(); let m = document.getElementById('kare').style.display === 'none' ? 0 : 30; x.forEach((r, e) => { const q = y.get(e); m = q ? Math.max(m, ...r.map((v, j) => Math.abs(v - q[j]))) : Math.max(m, 10); }); return m > 55 ? 12 : m > 22 ? 8 : m > 9 ? 4 : m > 3.5 ? 2 : 1; }, [t, .5 / FPS]);
    plan[ad] = n; if (eski[ad] === n && Array.from({ length: n }, (_, s) => existsSync(`${d}/${ad}_${s}.jpg`)).every(Boolean)) continue;
    for (let s = 0; s < n; s++) { const f = `${d}/${ad}_${s}.jpg`; await p.evaluate(t => new Promise(r => { seek(t); requestAnimationFrame(() => requestAnimationFrame(() => r())); }), t + s / n * .5 / FPS);   /* iki çizim turu beklenmezse bazı karolar boş çıkabiliyor */
      for (let dn = 0; dn < 3; dn++) { await p.screenshot({ path: f, type: 'jpeg', quality: 95 }).catch(() => {}); if (existsSync(f) && statSync(f).size > 60000) break; } } } await br.close(); }));
writeFileSync(`${d}/plan-${String(a).padStart(5, '0')}.json`, JSON.stringify(plan)); console.log(Object.keys(plan).length + ' kare, ' + Object.values(plan).reduce((s, q) => s + q, 0) + ' alt kare');
