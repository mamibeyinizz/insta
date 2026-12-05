// Her altyazı ifadesinin ve "Temsili" etiketinin kutusunu Instagram Reels güvenli bölgesine (üst 250, alt 340 -> y<=1580, yan 65) karşı ölçer.
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)) + '/..'; const T = JSON.parse(fs.readFileSync(dir + '/timing.json'));
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto('file://' + dir + '/index.html'); await page.evaluate(t => { window.TIMING = t; }, T); await page.waitForFunction('window.ready===true');
const res = await page.evaluate(() => { const out = []; const SAFE = { top: 250, bottom: 1580, left: 65, right: 1015 };
  CAPS.forEach((c, i) => { window.frame((c.a + c.b) / 2); const sp = [...document.querySelectorAll('#capin span')].map(e => e.getBoundingClientRect());
    const L = Math.min(...sp.map(r => r.left)), R = Math.max(...sp.map(r => r.right)), Tp = Math.min(...sp.map(r => r.top)), Bt = Math.max(...sp.map(r => r.bottom));
    const lines = new Set(sp.map(r => Math.round(r.top))).size; const fs = getComputedStyle(document.getElementById('capin')).fontSize;
    out.push({ i, text: c.words.map(w => w.w).join(' '), lines, font: fs, box: [Math.round(L), Math.round(Tp), Math.round(R), Math.round(Bt)], ok: L >= SAFE.left && R <= SAFE.right && Tp >= SAFE.top && Bt <= SAFE.bottom }); });
  window.frame((TIMING.bounds[4] + TIMING.bounds[5]) / 2); const tg = document.getElementById('tag').getBoundingClientRect();
  const tag = { box: [Math.round(tg.left), Math.round(tg.top), Math.round(tg.right), Math.round(tg.bottom)], ok: tg.left >= SAFE.left && tg.right <= SAFE.right && tg.top >= SAFE.top };
  const deco = [...document.querySelectorAll('*')].filter(e => { const s = getComputedStyle(e); return s.textDecorationLine.includes('underline'); }).length;
  return { safe: SAFE, captions: out, tag, underline_elements: deco, phone_screen: [280, 276, 800, 1402] }; });
res.all_ok = res.captions.every(c => c.ok) && res.tag.ok && res.underline_elements === 0;
console.log(JSON.stringify(res, null, 1)); await browser.close();
