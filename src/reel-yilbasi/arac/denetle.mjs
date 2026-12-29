// node arac/denetle.mjs [kalici] [sn…]  → yazıların güvenli alanı (x140–940, y220–1500), ekrandaki boyu (≥40 px), çakışması ve örtülmesi. Argümansız: her 0,1 sn.
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); const kotu = new Map(); let enKucuk = 1e9;
p.on('pageerror', e => { console.error(String(e)); process.exit(1); });
const arg = process.argv.slice(2), kalici = arg.includes('kalici'), sn = arg.filter(a => a !== 'kalici').map(Number);
await p.goto(pathToFileURL(path.join(kok, 'index.html')).href + '?render' + (kalici ? '&kalici' : '')); await p.waitForFunction(() => window.ready);
const z = sn.length ? sn : Array.from({ length: 270 }, (_, i) => i / 10);
for (const t of z) {
  const r = await p.evaluate(t => {
    seek(t); document.querySelectorAll('canvas').forEach(c => c.style.pointerEvents = 'none');
    const o = [], w = document.createTreeWalker(document.getElementById('stage'), 4);
    while (w.nextNode()) {
      const n = w.currentNode; if (!n.textContent.trim() || n.parentElement.closest('svg')) continue; const e = n.parentElement, c = getComputedStyle(e);
      let op = 1; for (let q = e; q; q = q.parentElement) { const g = getComputedStyle(q); op *= +g.opacity; if (g.display === 'none') op = 0; }
      if (op < .35 || c.visibility === 'hidden') continue;
      const a = document.createRange(); a.selectNodeContents(n); const B = a.getBoundingClientRect(); if (!B.width) continue;
      const iz = document.createElement('i'); iz.style.cssText = 'position:absolute;width:1px;height:100px;left:0;top:0'; const es = e.style.position; if (c.position === 'static') e.style.position = 'relative'; e.appendChild(iz); const ol = iz.getBoundingClientRect().height / 100; iz.remove(); e.style.position = es;
      const px = parseFloat(c.fontSize) * ol;
      let L = B.left, R = B.right, U = B.top + px * .24, A = B.bottom - px * .2;          // satır kutusu değil, harfin kendisi
      for (let q = e; q && q.id !== 'stage'; q = q.parentElement) if (getComputedStyle(q).overflow !== 'visible') { const k = q.getBoundingClientRect(); L = Math.max(L, k.left); R = Math.min(R, k.right); U = Math.max(U, k.top); A = Math.min(A, k.bottom); }
      if (R - L < 4 || A - U < px * .3) continue;
      o.push({ m: n.textContent.trim().slice(0, 30), L, R, U, A, px, op, ortu: !!e.closest('[data-ortu]'), e });
    }
    const d = [];
    o.forEach((x, i) => {
      const s = [];
      if (x.L < 139) s.push('sol'); if (x.R > 941) s.push('sağ'); if (x.U < 220) s.push('üst'); if (x.A > 1500) s.push('alt'); if (x.px < 39.9) s.push('küçük ' + x.px.toFixed(1));
      for (const y of o.slice(i + 1)) if (!(x.ortu && y.ortu) && x.e !== y.e && !x.e.contains(y.e) && !y.e.contains(x.e) && Math.min(x.R, y.R) - Math.max(x.L, y.L) > 6 && Math.min(x.A, y.A) - Math.max(x.U, y.U) > 6) s.push('çakışma: ' + y.m);
      if (x.op > .8 && !x.ortu) { let kapali = 0; for (const fx of [.1, .5, .9]) {
        const h = document.elementsFromPoint(x.L + (x.R - x.L) * fx, (x.U + x.A) / 2).find(h => { if (['yazi', 'dunya', 'stage'].includes(h.id) || h.tagName === 'CANVAS' || h.closest('#zemin') || h === document.body || h === document.documentElement) return false; let v = 1; for (let q = h; q; q = q.parentElement) v *= +getComputedStyle(q).opacity; return v > .5; });
        if (h && h !== x.e && !x.e.contains(h) && !h.contains(x.e) && !h.closest('[data-ucan]')) kapali++;   /* data-ucan: üstünden geçip giden öğe */ } if (kapali) s.push('örtülü'); }
      if (s.length) d.push([x.m, s.join(', ')]);
    });
    return { d, min: Math.min(...o.map(x => x.px)) };
  }, t);
  enKucuk = Math.min(enKucuk, r.min);
  for (const [m, s] of r.d) { const k = m + ' → ' + s.replace(/küçük [\d.]+/, 'küçük'); if (!kotu.has(k)) kotu.set(k, []); kotu.get(k).push(t); }
}
for (const [k, v] of kotu) console.log(` ✗ ${k}  (t=${v[0].toFixed(1)}–${v.at(-1).toFixed(1)}, ${v.length} örnek)`);
console.log(`${z.length} an tarandı; en küçük yazı ${enKucuk.toFixed(1)} px; ${kotu.size ? kotu.size + ' SORUN' : 'TEMİZ'}`);
await b.close(); process.exit(kotu.size ? 1 : 0);
