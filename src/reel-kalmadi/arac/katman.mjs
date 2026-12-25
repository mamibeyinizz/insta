// node arac/katman.mjs → test menüsünden (yalnız okuma) ürün kartlarını ve listeyi şeffaf katman olarak alır.
// Menüyü okuyan istekler dışında her POST tarayıcıda engellenir; "Tükendi" yalnız yerel DOM'a eklenir; alt bilgi gizlenir.
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), cik = path.resolve(process.argv[2] || path.join(kok, 'ham-katman')); mkdirSync(cik, { recursive: true });
const URL_ = 'https://test.qrmenuofficial.com/', b = await chromium.launch();
async function ac(dsf) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dsf, locale: 'tr-TR' }), p = await c.newPage();
  await p.route('**/*', r => { const q = r.request(); return q.method() === 'GET' || /action=(rma_load_items|qmo_taze_anahtar)/.test(q.postData() || '') ? r.continue() : r.abort(); });
  for (let i = 0; i < 6; i++) { await p.goto(URL_, { waitUntil: 'load', timeout: 40000 }).catch(() => { }); if (await p.evaluate(() => document.querySelectorAll('.rma-card').length > 50)) break; await p.waitForTimeout(800); }
  await p.waitForTimeout(1500);
  await p.evaluate(() => { document.getElementById('custom-splash-overlay')?.remove(); [...document.querySelectorAll('.rma-nav-btn')].find(e => /Tatlı/.test(e.textContent)).click(); }); await p.waitForTimeout(2200);
  await p.evaluate(async () => {
    const s = document.createElement('style'); s.textContent = `*{font-family:Manrope!important;transition:none!important;animation:none!important}html,body,#page,#page *:has(.rma-card){background:transparent!important;background-image:none!important}footer,.hfb-header,.hfb-footer,#qrmRewardPopup{display:none!important}`; document.head.append(s);
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@200..800&display=swap'; document.head.append(l); await new Promise(r => { l.onload = r; l.onerror = r; }); await document.fonts.load('700 16px Manrope', 'ağ₺').catch(() => { });
    document.querySelectorAll('.rma-card-img').forEach(i => { i.loading = 'eager'; });
    for (const ad of ['Fıstıklı Künefe', 'Havuç Dilimi', 'Fırın Sütlaç']) { const i = [...document.querySelectorAll('.rma-card')].find(e => e.getAttribute('aria-label') === ad).querySelector('img'); i.removeAttribute('srcset'); i.src = i.src.replace(/-150x150/, ''); }
  }); return p; }
const kartlar = async () => { const p = await ac(6);
await p.waitForFunction(() => [...document.querySelectorAll('.rma-card')].filter(e => /Künefe|Havuç|Sütlaç/.test(e.textContent)).every(e => { const i = e.querySelector('img'); return i.complete && i.naturalWidth > 1000; }), null, { timeout: 60000 });
console.log('font', await p.evaluate(() => document.fonts.check('700 16px Manrope')), await p.evaluate(() => { const e = document.querySelector('.rma-card[aria-label="Fıstıklı Künefe"]'), f = q => { const r = e.querySelector(q).getBoundingClientRect(), k = e.getBoundingClientRect(), c = getComputedStyle(e.querySelector(q)); return [q, r.x - k.x, r.y - k.y, r.width, r.height, c.fontSize, c.fontWeight, c.color]; }; return JSON.stringify([['.rma-card-img-wrap', '.rma-card-title', '.rma-card-desc', '.rma-card-price'].map(f), getComputedStyle(e).background, getComputedStyle(e).border, getComputedStyle(e).borderRadius]); }));
await p.addStyleTag({ content: '.rma-card,.rma-card *{visibility:visible!important}body *{visibility:hidden}' });
const cek = async (ad, dosya) => { const e = p.locator(`.rma-card[aria-label="${ad}"]`).last(); await e.evaluate(k => k.scrollIntoView({ block: 'center' })); await e.screenshot({ path: `${cik}/${dosya}.png`, omitBackground: true, timeout: 12000 }); };
await cek('Fıstıklı Künefe', 'kunefe'); await cek('Havuç Dilimi', 'havuc'); await cek('Fırın Sütlaç', 'sutlac'); await cek('San Sebastian', 'sebastian');
await p.evaluate(() => { const e = document.querySelector('.rma-card[aria-label="Fıstıklı Künefe"]'); e.classList.add('is-tukendi'); const r = document.createElement('span'); r.className = 'rma-tukendi-rozet'; r.textContent = 'Tükendi'; e.querySelector('.rma-card-img-wrap').append(r); });
await cek('Fıstıklı Künefe', 'kunefe-tukendi');
console.log('kartlar tamam'); await p.context().close(); };
const listeCek = async () => { const q = await ac(3);
await q.evaluate(() => { const st = document.createElement('style'); st.textContent = '.rma-nav{visibility:hidden}.gizli{visibility:hidden!important}'; document.head.append(st); });
const A = await q.evaluate(async () => { const t = [...document.querySelectorAll('.rma-section-title')].find(e => /Atıştırmalık/.test(e.textContent)), y = t.getBoundingClientRect().top + scrollY - 20; const k = [...document.querySelectorAll('.rma-card')].filter(e => { const u = e.getBoundingClientRect().top + scrollY; return u > y && u < y + 1900; });
  await Promise.all(k.map(async e => { const i = e.querySelector('img'); if (!i) return; i.loading = 'eager'; await i.decode().catch(() => { }); })); const kn = document.querySelector('.rma-card[aria-label="Fıstıklı Künefe"]'), r = kn.getBoundingClientRect(); return { y, kunefe: r.top + scrollY - y }; });
await q.setViewportSize({ width: 390, height: 1760 }); await q.evaluate(y => scrollTo(0, y), A.y); await q.waitForTimeout(1500);
const kay = await q.evaluate(y => { const kn = document.querySelector('.rma-card[aria-label="Fıstıklı Künefe"]'); kn.classList.add('gizli'); kn.querySelectorAll('*').forEach(e => e.classList.add('gizli')); return kn.getBoundingClientRect().top; }, A.y);
await q.screenshot({ path: `${cik}/liste.png`, omitBackground: true }); console.log('liste: künefe yuvası y =', kay);
await q.setViewportSize({ width: 390, height: 844 });
for (const [ad, d] of [['Atıştırmalık', 'nav-1'], ['Tatlılar', 'nav-2']]) { await q.evaluate(a => { const h = document.createElement('style'); h.textContent = '.rma-nav,.rma-nav *{visibility:visible!important}body *{visibility:hidden}'; document.head.append(h); [...document.querySelectorAll('.rma-nav-btn')].find(e => e.textContent.trim() === a).click(); }, ad); await q.waitForTimeout(2200);
  const r = await q.evaluate(() => { const n = document.querySelector('.rma-nav').getBoundingClientRect(); return { x: 0, y: Math.max(0, n.y), width: 390, height: n.height }; }); console.log(d, r); await q.screenshot({ path: `${cik}/${d}.png`, clip: r, omitBackground: true }); }
};
await Promise.all([process.argv[3] !== 'liste' && kartlar(), process.argv[3] !== 'kart' && listeCek()]);
await b.close();
