// node arac/cakisma.mjs → her karede görünen başlık satırlarıyla sahnedeki kartların/telefonun üst üste binip binmediğini ölçer
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto(pathToFileURL(path.join(kok, 'index.html')).href + '?render'); await p.waitForFunction(() => window.ready);
const r = await p.evaluate(() => { const gor = e => { let o = 1; for (let q = e; q && q.id !== 'stage'; q = q.parentElement) { const g = getComputedStyle(q); if (g.display === 'none') return 0; o *= +g.opacity; } return getComputedStyle(e).visibility === 'hidden' ? 0 : o; }, s = [];
  for (let k = 0; k < 1230; k++) { seek(k / 30); const bas = [];
    for (const sp of document.querySelectorAll('#basliklar span')) { if (!gor(sp)) continue; const a = sp.getBoundingClientRect(), a2 = document.createRange(); a2.selectNodeContents(sp.firstChild); const t = a2.getBoundingClientRect();
      const x = { l: t.left, r: t.right, t: Math.max(a.top, t.top + 20), b: Math.min(a.bottom, t.bottom - 6) }; if (x.b - x.t > 12) bas.push([x, sp.textContent]); }
    if (!bas.length) continue;
    for (const e of document.querySelectorAll('#dunya>.k,#dunya .hap')) { if (gor(e) < .15 || !e.offsetWidth || e.offsetWidth >= 1080) continue; const c = e.getBoundingClientRect();
      for (const [x, ad] of bas) if (Math.min(c.right, x.r) - Math.max(c.left, x.l) > 4 && Math.min(c.bottom, x.b) - Math.max(c.top, x.t) > 4) s.push([(k / 30).toFixed(2), ad, (e.textContent.trim() || e.tagName).slice(0, 24), Math.round(c.top)]); } }
  return s; });
console.log(r.length ? r.map(q => q.join(' | ')).join('\n') + '\n' + r.length + ' ÇAKIŞMA' : 'başlık-kart çakışması yok (1230 kare)'); await b.close();
