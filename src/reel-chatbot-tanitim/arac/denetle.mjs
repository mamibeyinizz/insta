// node arac/denetle.mjs <sn> [sn…]  → görünen her yazının ekrandaki yerini ve gerçek boyunu ölçer (güvenli alan x140–940, y220–1500, ≥34 px, taşma)
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); let kotu = 0;
await p.goto(pathToFileURL(path.join(kok, 'index.html')).href + '?render'); await p.waitForFunction(() => window.ready);
for (const t of process.argv.slice(2).map(Number)) {
  const r = await p.evaluate(t => { seek(t); const o = [], w = document.createTreeWalker(document.getElementById('stage'), 4);
    while (w.nextNode()) { const n = w.currentNode; if (!n.textContent.trim()) continue; const e = n.parentElement, c = getComputedStyle(e);
      let op = 1; for (let q = e; q; q = q.parentElement) { const g = getComputedStyle(q); op *= +g.opacity; if (g.display === 'none') op = 0; } if (op < .1 || c.visibility === 'hidden') continue;
      let gizli = false; for (let q = e; q && q.id !== 'stage'; q = q.parentElement) if (getComputedStyle(q).overflow === 'hidden') { const L = q.getBoundingClientRect(), E = e.getBoundingClientRect(); if (E.bottom > L.bottom + 4 || E.top < L.top - 4 || E.right > L.right + 4 || E.left < L.left - 4) gizli = true; } if (gizli || e.closest('[data-k="1"]')) continue;   /* kayan içerik ölçülmez */   /* kutu dönüşürken kırpılan yazı görünmez */
      const a = document.createRange(); a.selectNodeContents(n); const k = a.getClientRects(), B = a.getBoundingClientRect(); if (!B.width) continue;
      /* gerçek ölçek: düğümün 100 px'lik iz parçası */
      const iz = document.createElement('i'); iz.style.cssText = 'position:absolute;width:1px;height:100px;left:0;top:0'; const es = e.style.position; if (c.position === 'static') e.style.position = 'relative'; e.appendChild(iz); const ol = iz.getBoundingClientRect().height / 100; iz.remove(); e.style.position = es;
      const kap = e.closest('.kart'), K = kap && kap.getBoundingClientRect(); const px = parseFloat(c.fontSize) * ol, dert = [], ust = B.top + px * .3, alt = B.bottom - px * .08;   /* satır kutusu değil, harfin kendisi */
      if (B.left < 140) dert.push('sol'); if (B.right > 940) dert.push('sağ'); if (ust < 220) dert.push('üst'); if (alt > 1500) dert.push('alt'); if (px < 33.5) dert.push('küçük'); if (K && (B.right > K.right - 8 || alt > K.bottom - 6)) dert.push('taşma');
      o.push([n.textContent.trim().slice(0, 34), Math.round(B.left), Math.round(B.right), Math.round(ust), Math.round(alt), px.toFixed(1), dert.join(',')]); } return o; }, t);
  console.log('t=' + t); for (const q of r) { if (q[6]) { kotu++; console.log(' ✗ ' + q.join(' | ')); } } }
console.log(kotu ? kotu + ' SORUN' : 'TEMİZ'); await b.close(); process.exit(kotu ? 1 : 0);
