// node arac/katman.mjs → test menüsünden (yalnız okuma) ürün kartlarını ve listeyi şeffaf katman olarak varlik/gercek/ altına yazar.
// Menüyü okuyan istekler dışında her POST tarayıcıda engellenir; liste yalnız yerel DOM'da süzülür, "Tükendi" yalnız yerel DOM'a eklenir.
// Künefe kartının görseli varlik/foto/kunefe.jpg'den gelir: fotoğraf değişirse yalnız o dosyayı değiştirip bu betiği çalıştırmak yeter.
import { createRequire } from 'node:module'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ham = path.resolve(process.argv[2] || path.join(kok, 'ham-katman')), hedef = path.join(kok, 'varlik/gercek');
mkdirSync(ham, { recursive: true }); mkdirSync(hedef, { recursive: true });
const URL_ = 'https://test.qrmenuofficial.com/', b = await chromium.launch(), KUNEFE = 'data:image/jpeg;base64,' + readFileSync(path.join(kok, 'varlik/foto/kunefe.jpg')).toString('base64');
const LISTE = ['Adana Kebap', 'Kayseri Mantısı', 'Kasap Köfte', 'Sigara Böreği', 'Paçanga Böreği', 'Fıstıklı Künefe', 'Havuç Dilimi', 'Fırın Sütlaç', 'San Sebastian', 'Tiramisu'], AYRI = ['Fıstıklı Künefe', 'Havuç Dilimi', 'Fırın Sütlaç'];
async function ac(dsf) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dsf, locale: 'tr-TR' }), p = await c.newPage();
  await p.route('**/*', r => { const q = r.request(); return q.method() === 'GET' || /action=(rma_load_items|qmo_taze_anahtar)/.test(q.postData() || '') ? r.continue() : r.abort(); });
  for (let i = 0; i < 6; i++) { await p.goto(URL_, { waitUntil: 'load', timeout: 40000 }).catch(() => { }); if (await p.evaluate(() => document.querySelectorAll('.rma-card').length > 50)) break; await p.waitForTimeout(800); }
  await p.waitForTimeout(1500);
  await p.evaluate(() => { document.getElementById('custom-splash-overlay')?.remove(); });
  await p.evaluate(async ([LISTE, KUNEFE]) => {
    const s = document.createElement('style'); s.textContent = `*{font-family:Manrope!important;transition:none!important;animation:none!important}html,body,#page,#page *:has(.rma-card){background:transparent!important;background-image:none!important}footer,.hfb-header,.hfb-footer,#qrmRewardPopup{display:none!important}.rma-tukendi-rozet{font-size:17px!important;line-height:1.2!important}`; document.head.append(s);
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@200..800&display=swap'; document.head.append(l); await new Promise(r => { l.onload = r; l.onerror = r; }); await document.fonts.load('700 16px Manrope', 'ağ₺').catch(() => { });
    for (const ad of LISTE) { const i = document.querySelector(`.rma-card[aria-label="${ad}"] img`); i.loading = 'eager'; i.removeAttribute('srcset'); const u = ad === 'Fıstıklı Künefe' ? KUNEFE : i.src.replace(/-150x150/, ''); let ok = false; for (let d = 0; d < 6 && !ok; d++) { i.src = ''; i.src = u; ok = await i.decode().then(() => i.naturalWidth > 100, () => false); if (!ok) await new Promise(r => setTimeout(r, 700)); } if (!ok) throw new Error('görsel açılmadı: ' + ad + ' ' + u.slice(0, 120)); }
  }, [LISTE, KUNEFE]); return p; }
const kartlar = async () => { const p = await ac(6);
  await p.evaluate(() => [...document.querySelectorAll('.rma-nav-btn')].find(e => /Tatlı/.test(e.textContent)).click()); await p.waitForTimeout(2200);
  await p.addStyleTag({ content: '.rma-card,.rma-card *{visibility:visible!important}body *{visibility:hidden}' });
  const cek = async (ad, dosya) => { const e = p.locator(`.rma-card[aria-label="${ad}"]`).last(); await e.evaluate(k => k.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400); await e.screenshot({ path: `${ham}/${dosya}.png`, omitBackground: true, timeout: 20000 }); };
  await cek('Fıstıklı Künefe', 'kunefe'); await cek('Havuç Dilimi', 'havuc'); await cek('Fırın Sütlaç', 'sutlac');
  await p.evaluate(() => { const e = document.querySelector('.rma-card[aria-label="Fıstıklı Künefe"]'); e.classList.add('is-tukendi'); const r = document.createElement('span'); r.className = 'rma-tukendi-rozet'; r.textContent = 'Tükendi'; e.querySelector('.rma-card-img-wrap').append(r); });
  await cek('Fıstıklı Künefe', 'kunefe-tukendi');
  const adana = await p.evaluate(() => document.querySelector('.rma-card[aria-label="Adana Kebap"] img').src);
  const veri = await p.request.get(adana); writeFileSync(`${ham}/adana.webp`, await veri.body());
  console.log('kartlar tamam'); await p.context().close(); };
const listeCek = async () => { const q = await ac(3);
  await q.evaluate(([LISTE, AYRI]) => {
    const kart = a => document.querySelector(`.rma-card[aria-label="${a}"]`), sec = new Set(LISTE.map(a => kart(a)));
    const sira = kart('Sigara Böreği'), pac = kart('Paçanga Böreği'); pac.parentElement.insertBefore(sira, pac);
    document.querySelectorAll('.rma-card').forEach(k => { if (!sec.has(k)) k.style.setProperty('display', 'none', 'important'); });
    const bas = [...document.querySelectorAll('.rma-section-title')]; bas.forEach(t => { let e = t; while (e.parentElement && e.parentElement.querySelectorAll('.rma-section-title').length === 1) e = e.parentElement; if (![...e.querySelectorAll('.rma-card')].some(k => sec.has(k))) e.style.setProperty('display', 'none', 'important'); });
    const st = document.createElement('style'); st.textContent = '.rma-nav{visibility:hidden}.gizli,.gizli *{visibility:hidden!important}'; document.head.append(st);
    AYRI.forEach(a => kart(a).classList.add('gizli')); }, [LISTE, AYRI]);
  const G = await q.evaluate(LISTE => { const top = e => e.getBoundingClientRect().top + scrollY, t = a => [...document.querySelectorAll('.rma-section-title')].find(e => e.textContent.includes(a) && e.offsetParent);
    const y0 = top(t('Ana Yemek')) - 14, son = document.querySelector('.rma-card[aria-label="Tiramisu"]'), g = { boy: top(son) + son.getBoundingClientRect().height + 16 - y0, x: son.getBoundingClientRect().left, bas: {}, kart: {} };
    for (const a of ['Ana Yemek', 'Atıştırmalık', 'Tatlılar']) g.bas[a] = +(top(t(a)) - y0).toFixed(2);
    for (const a of LISTE) g.kart[a] = +(top(document.querySelector(`.rma-card[aria-label="${a}"]`)) - y0).toFixed(2);
    g.y0 = y0; return g; }, LISTE);
  await q.setViewportSize({ width: 390, height: Math.ceil(G.boy) }); await q.evaluate(y => scrollTo(0, y), G.y0); await q.waitForTimeout(1800);
  const kay = await q.evaluate(() => scrollY); if (Math.abs(kay - G.y0) > 1) throw new Error('kaydırma tutmadı ' + kay + ' ' + G.y0);
  const bos = await q.evaluate(() => [...document.querySelectorAll('.rma-card img')].filter(i => i.offsetParent && !(i.complete && i.naturalWidth > 100)).length); if (bos) throw new Error('yüklenmemiş görsel: ' + bos);
  const gorunen = await q.evaluate(() => [...document.querySelectorAll('.rma-card')].filter(e => e.offsetParent).map(e => e.getAttribute('aria-label'))); console.log('listede:', gorunen.join(', '));
  await q.screenshot({ path: `${ham}/liste.png`, omitBackground: true }); writeFileSync(path.join(hedef, 'liste.json'), JSON.stringify(G)); console.log(JSON.stringify(G));
  await q.setViewportSize({ width: 390, height: 844 });
  for (const [ad, d] of [['Ana Yemek', 'nav-0'], ['Atıştırmalık', 'nav-1'], ['Tatlılar', 'nav-2']]) { await q.evaluate(a => { const h = document.createElement('style'); h.textContent = '.rma-nav,.rma-nav *{visibility:visible!important}body *{visibility:hidden}'; document.head.append(h); [...document.querySelectorAll('.rma-nav-btn')].find(e => e.textContent.trim() === a).click(); }, ad); await q.waitForTimeout(2200);
    const r = await q.evaluate(() => { const n = document.querySelector('.rma-nav').getBoundingClientRect(); return { x: 0, y: Math.max(0, n.y), width: 390, height: n.height }; }); console.log(d, JSON.stringify(r)); await q.screenshot({ path: `${ham}/${d}.png`, clip: r, omitBackground: true }); }
};
await Promise.all([kartlar(), listeCek()]); await b.close();
execFileSync('python3', ['-c', `
import sys; from PIL import Image
h, v = sys.argv[1:3]
for d in ['kunefe','kunefe-tukendi','havuc','sutlac','liste','nav-0','nav-1','nav-2']:
    Image.open(f'{h}/{d}.png').save(f'{v}/gercek/{d}.webp', quality=92, method=6)
Image.open(f'{h}/adana.webp').convert('RGB').save(f'{v}/foto/adana.jpg', quality=90)
`, ham, path.join(kok, 'varlik')]);
