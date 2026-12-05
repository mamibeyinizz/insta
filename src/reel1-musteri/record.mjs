// Reel 1 – canlı demodan tek sürekli oturum kaydı (CDP screencast, 390×844 @3x, tr-TR).
// kullanım: node record.mjs <çıktıDizini> <dry|live>
//   dry : tüm yazma istekleri (sipariş / garson / hesap) engellenir — zamanlama ve yerleşim provası.
//   live: sipariş, garson çağrısı, hesap isteği EN FAZLA BİRER kez gönderilir (sayaçlı koruma).
// Çıktı: frames/*.jpg (+ zaman damgası), markers.json (sahne/dokunma işaretçileri, saniye, kayıt başlangıcına göre).
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import fs from 'fs'; import path from 'path';
const [outDir, mode] = process.argv.slice(2); const LIVE = mode === 'live';
const T = JSON.parse(fs.readFileSync(new URL('./timing.json', import.meta.url)));
const B = T.bounds; // sahne sınırları (ses saniyesi)
fs.rmSync(outDir, { recursive: true, force: true }); fs.mkdirSync(outDir + '/frames', { recursive: true });
const URL0 = 'https://plus.qrmenuofficial.com/?masa=bahce-6';
const INJECT_CSS = `
.qmo-wa-fab{display:none!important}
#rc-cur{position:fixed;z-index:2147483647;left:0;top:0;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;pointer-events:none;
 background:rgba(255,255,255,.55);border:2px solid rgba(255,255,255,.95);box-shadow:0 2px 10px rgba(0,0,0,.45);transition:opacity .25s,transform .12s;opacity:0}
#rc-cur.dn{transform:scale(.78);background:rgba(232,201,120,.75)}
.rc-ring{position:fixed;z-index:2147483646;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:3px solid #e8c978;pointer-events:none;animation:rcr .55s ease-out forwards}
@keyframes rcr{from{transform:scale(.6);opacity:1}to{transform:scale(2.6);opacity:0}}
.rc-hl{transform:scale(1.14);box-shadow:0 0 0 3px #e8c978,0 0 22px rgba(232,201,120,.75)!important;transition:transform .2s,box-shadow .2s}
`;
// ---- ağ koruması ----
const log = []; const writes = { order: 0, garson_cagir: 0, hesap_iste: 0 }; const LIMIT = 1;
const READ_ACTIONS = /^(rma_load_items|rma_get_product_details|qmo_sepet_upsell|qrm_bill_review_panel)$/;
async function guard(p) {
  await p.route('**/*', r => {
    const q = r.request(); const m = q.method(); const u = q.url();
    if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return r.continue();
    const d = q.postData() || ''; const act = (d.match(/action=([^&\s]+)/) || d.match(/name="action"\r?\n\r?\n([^\r\n]+)/) || [])[1] || '';
    let kind = null;
    if (/\/wp-json\/qrservis\/v1\/order/.test(u)) kind = 'order';
    else if (act === 'garson_cagir' || act === 'hesap_iste') kind = act;
    if (kind) {
      if (LIVE && writes[kind] < LIMIT) { writes[kind]++; log.push({ t: now(), allow: kind, url: u, body: d.slice(0, 400) }); return r.continue(); }
      log.push({ t: now(), block: kind, url: u }); return r.abort();
    }
    if (READ_ACTIONS.test(act)) return r.continue();
    log.push({ t: now(), block: act || u }); return r.abort();   // analitik vb. yazmalar
  });
}
// ---- tarayıcı ----
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, locale: 'tr-TR', timezoneId: 'Europe/Istanbul', isMobile: true, hasTouch: true });
let p = await ctx.newPage(); await guard(p);
p.on('response', async r => { if (/qrservis\/v1\/order|admin-ajax/.test(r.url()) && r.request().method() === 'POST') { let b = ''; try { b = (await r.text()).slice(0, 300); } catch {} log.push({ t: now(), resp: r.url(), status: r.status(), body: b }); } });
// Sahte chatbot akışı (gerçek API hata veriyor): yalnızca gemini_chat_req isteği taklit edilir, arayüz gerçek chatbot.js ile çizilir.
await ctx.addInitScript(() => {
  const URUN = { id: 81, ad: 'Sebzeli Güveç', fiyat: '210 ₺', fiyatSayi: 210, gorsel: 'https://plus.qrmenuofficial.com/wp-content/uploads/2026/11/file_000000000cb48210a0fe0ecb3b47e7b5-1-150x150.webp' };
  const CEVAP = 'Sebzeli Güveç\'i öneririm: mevsim sebzeleri zeytinyağıyla toprak güveçte fırınlanıyor. Vegan ve glütensiz; menüde acı işareti yok. 210 ₺ · 25 dk.';
  const of = window.fetch;
  window.fetch = function (u, o) {
    const act = o && o.body && (typeof o.body.get === 'function' ? o.body.get('action') : (String(o.body).match(/action=([^&]+)/) || [])[1]);
    if (act === 'gemini_chat_req') {
      const enc = new TextEncoder(); const parts = CEVAP.match(/.{1,3}/gs);
      const st = new ReadableStream({ async start(c) {
        await new Promise(r => setTimeout(r, 650));
        for (const s of parts) { c.enqueue(enc.encode('data: ' + JSON.stringify({ delta: s }) + '\n')); await new Promise(r => setTimeout(r, 22)); }
        c.enqueue(enc.encode('data: ' + JSON.stringify({ done: true, mesaj: CEVAP, urunler: [URUN] }) + '\n')); c.close(); } });
      return Promise.resolve(new Response(st, { status: 200, headers: { 'Content-Type': 'text/event-stream' } }));
    }
    return of.apply(this, arguments);
  };
});
await ctx.addInitScript(() => { const lock = () => { try { Object.defineProperty(window, 'qrmenuTranslate', { configurable: false, get() { return function () { window.__langCall = (window.__langCall || 0) + 1; (window.__langLog = window.__langLog || []).push([performance.now(), [...arguments].join(','), new Error().stack.slice(0, 300)]); }; }, set() {} }); } catch (e) {} }; lock();
  document.addEventListener('DOMContentLoaded', () => { window.__dd = []; new MutationObserver(ms => ms.forEach(m => { const e = m.target; if (e.classList && /qrmenu/.test(e.className)) window.__dd.push([Math.round(performance.now()), e.className.slice(0, 80)]); })).observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true }); document.addEventListener('click', ev => window.__dd.push([Math.round(performance.now()), 'CLICK ' + (ev.target.className || ev.target.tagName).toString().slice(0, 60) + ' ' + ev.clientX + ',' + ev.clientY]), true); }); });
// ---- screencast ----
let cdp = null, t0 = null, SEG = 'A'; const frames = []; let fi = 0;
const now = () => Date.now() / 1000 - (t0 ?? Date.now() / 1000);
async function startSeg(name) {
  SEG = name; t0 = Date.now() / 1000; cdp = await ctx.newCDPSession(p); const seg = name, base = t0; let wall0 = null;
  cdp.on('Page.screencastFrame', async f => {
    const ts = f.metadata.timestamp; if (wall0 === null) wall0 = ts - (Date.now() / 1000 - base);
    const nm = seg + String(fi++).padStart(5, '0') + '.jpg'; fs.writeFileSync(path.join(outDir, 'frames', nm), Buffer.from(f.data, 'base64'));
    frames.push({ seg, name: nm, t: ts - wall0 }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 1170, maxHeight: 2532, everyNthFrame: 1 });
}
const markers = []; const mark = (name, extra = {}) => { markers.push({ seg: SEG, name, t: now(), ...extra }); console.log('mark', SEG, name, now().toFixed(2)); };
// ---- yardımcılar ----
const sleep = ms => new Promise(r => setTimeout(r, ms));
let REC0 = null; // ses saniyesi B[1] -> kayıt saniyesi
const at = async a => { const target = REC0 + (a - B[1]); const d = target - now(); if (d > 0) await sleep(d * 1000); else if (d < -0.25) console.log('  geç kalındı', a, d.toFixed(2)); };
let cur = { x: 300, y: 600 };
async function moveTo(x, y, ms = 380) {
  await p.evaluate(([x0, y0, x, y, ms]) => new Promise(res => { const c = document.getElementById('rc-cur'); c.style.opacity = 1; const s = performance.now();
    (function st() { const u = Math.min(1, (performance.now() - s) / ms), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      c.style.left = (x0 + (x - x0) * e) + 'px'; c.style.top = (y0 + (y - y0) * e) + 'px'; if (u < 1) requestAnimationFrame(st); else res(); })(); }), [cur.x, cur.y, x, y, ms]);
  cur = { x, y };
}
async function ring(x, y) { await p.evaluate(([x, y]) => { const c = document.getElementById('rc-cur'); c.classList.add('dn'); setTimeout(() => c.classList.remove('dn'), 160);
  const r = document.createElement('div'); r.className = 'rc-ring'; r.style.left = x + 'px'; r.style.top = y + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 700); }, [x, y]); }
const loc = sel => typeof sel === 'string' ? p.locator(sel).first() : sel;
async function center(sel, opt = {}) { const l = typeof sel === 'string' ? p.locator(sel).first() : sel; await l.waitFor({ state: 'visible', timeout: 8000 }); const b = await l.boundingBox(); return { x: b.x + b.width * (opt.fx ?? .5), y: b.y + b.height * (opt.fy ?? .5) }; }
async function tap(sel, name, opt = {}) { let c = await center(sel, opt); await moveTo(c.x, c.y, opt.ms ?? 380); await sleep(90); const c2 = await center(sel, opt); if (Math.hypot(c2.x - c.x, c2.y - c.y) > 3) { await moveTo(c2.x, c2.y, 120); c = c2; } mark('tap:' + name, { x: c.x, y: c.y }); await ring(c.x, c.y); const l = loc(sel), bb = await l.boundingBox(); await l.click({ position: { x: c.x - bb.x, y: c.y - bb.y }, force: true, timeout: 4000 }); }
async function closeModal(name) { await tap('.rma-modal-close', name); const ok = await p.locator('.rma-modal-close').first().waitFor({ state: 'hidden', timeout: 1500 }).then(() => true).catch(() => false); if (!ok) { mark('modal_kapat_tekrar'); await p.locator('.rma-modal-close').first().click({ timeout: 2000 }).catch(() => {}); await p.locator('.rma-modal-close').first().waitFor({ state: 'hidden', timeout: 2000 }).catch(() => {}); } }
async function typeHuman(text, base = 115) { for (const ch of text) { await p.keyboard.type(ch); await sleep(base * (0.7 + Math.random() * 0.6)); } }
async function hideCursor() { await p.evaluate(() => { document.getElementById('rc-cur').style.opacity = 0; }); }
async function injectUI() { await p.addStyleTag({ content: INJECT_CSS }); await p.evaluate(() => { if (!document.getElementById('rc-cur')) { const c = document.createElement('div'); c.id = 'rc-cur'; document.documentElement.appendChild(c); } }); }
async function smoothScroll(sel, dy, ms) { await p.evaluate(([sel, dy, ms]) => new Promise(res => { const el = sel ? document.querySelector(sel) : document.scrollingElement; const y0 = sel ? el.scrollTop : window.scrollY, s = performance.now(); document.documentElement.style.scrollBehavior = 'auto'; el.style.scrollBehavior = 'auto';
  (function st() { const u = Math.min(1, (performance.now() - s) / ms), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; if (sel) el.scrollTop = y0 + dy * e; else window.scrollTo({ top: y0 + dy * e, behavior: 'instant' }); if (u < 1) requestAnimationFrame(st); else res(); })(); }), [sel, dy, ms]); }
async function drag(x, y0, y1, ms, sel, dy) { await moveTo(x, y0, 250); await p.evaluate(() => document.getElementById('rc-cur').classList.add('dn')); const a = moveTo(x, y1, ms); const b = smoothScroll(sel, dy, ms); await Promise.all([a, b]); await p.evaluate(() => document.getElementById('rc-cur').classList.remove('dn')); }
const footerGuard = async () => { const r = await p.evaluate(() => { const f = document.querySelector('.hfb-footer__contact--email'); return f ? f.getBoundingClientRect().top : 1e9; }); if (r < 900) { mark('UYARI_footer_gorundu', { top: r }); } };

try {
  await startSeg('A');
  await p.goto(URL0, { waitUntil: 'domcontentloaded' });
  await injectUI();
  await p.locator('a.splash-cta').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(700); REC0 = now() + 0.2; mark('scene2', { audio: B[1] });
  // otomatik geçiş zamanlayıcısı yalnızca click/touchstart/keydown ile sıfırlanır; ziyaretçi ekranla etkileşimdeyken splash açık kalır.
  const keep = setInterval(() => p.keyboard.press('Shift').catch(() => {}), 1500);
  const hl = async (sel, name, a, hold = 0.85) => { await at(a - 0.4); const c = await center(sel); await moveTo(c.x, c.y, 330); mark('hl:' + name);
    await p.evaluate(s => document.querySelector(s).classList.add('rc-hl'), sel); await sleep(hold * 1000); await p.evaluate(s => document.querySelector(s).classList.remove('rc-hl'), sel); };
  const W = T.words;
  await hl('.splash-badge.sp-action-circle:nth-child(4), button.splash-badge.sp-action-circle', 'wifi', W.wifi);
  await hl('.splash-badge.sp-action-circle >> nth=0', 'iletisim', W.iletisim).catch(() => {});
  await p.evaluate(() => { const a = [...document.querySelectorAll('.splash-badge.sp-action-circle')]; a.forEach((e, i) => e.dataset.rc = i); });
  const hl2 = async (i, name, a, hold) => { await at(a - 0.35); const c = await center(`[data-rc="${i}"]`); await moveTo(c.x, c.y, 300); mark('hl:' + name);
    await p.evaluate(i => document.querySelector(`[data-rc="${i}"]`).classList.add('rc-hl'), i); await sleep(hold * 1000); await p.evaluate(i => document.querySelector(`[data-rc="${i}"]`).classList.remove('rc-hl'), i); };
  await hl2(1, 'rezervasyon', W.rezervasyon, 0.5);
  await hl2(2, 'yorum', W.rezervasyon + 0.62, 0.3);
  // sosyal ikonlar sırayla
  await at(W.sosyal - 0.3); const soc = p.locator('.splash-badge-sm'); const n = await soc.count(); mark('hl:sosyal');
  for (let i = 0; i < n; i++) { const c = await center(soc.nth(i)); await moveTo(c.x, c.y, 140); await soc.nth(i).evaluate(e => e.classList.add('rc-hl')); await sleep(120); await soc.nth(i).evaluate(e => e.classList.remove('rc-hl')); }
  await at(W.menuye - 0.45); clearInterval(keep); await tap('a.splash-cta', 'menuye_git');
  // ---- sahne 3 ----
  await at(B[2]); mark('scene3', { audio: B[2] }); await hideCursor();
  await p.locator('.rma-card').first().waitFor({ timeout: 10000 });
  await at(B[2] + 0.9); { const c = await center('.qmo-banner-viewport'); await moveTo(c.x + 120, c.y, 300); await p.evaluate(() => document.getElementById('rc-cur').classList.add('dn'));
    const mv = moveTo(c.x - 120, c.y, 420); await p.evaluate(() => { const b = document.querySelector('.qmo-banner-root [class*=next], .qmo-banner-next'); if (b) b.click(); }); await mv; await p.evaluate(() => document.getElementById('rc-cur').classList.remove('dn')); mark('swipe:banner'); }
  await at(W.dokunup - 0.5); await tap('button.qrmenu-current-btn', 'bayrak');
  await sleep(500); const dd = '.qrmenu-lang-dropdown'; await p.locator(dd).first().waitFor({ state: 'visible', timeout: 3000 });
  const scrollSel = await p.evaluate(() => { const d = [...document.querySelectorAll('.qrmenu-lang-dropdown, .qrmenu-lang-dropdown *')].find(e => e.scrollHeight > e.clientHeight + 20 && getComputedStyle(e).overflowY !== 'visible'); if (!d) return null; d.setAttribute('data-rcs', '1'); return '[data-rcs="1"]'; });
  mark('lang_open', { scrollSel });
  if (scrollSel) { const c = await center(scrollSel); await drag(c.x, c.y + 120, c.y - 120, 1700, scrollSel, 1300); }
  await at(B[3] - 0.15); await hideCursor(); mark('scene3_end', { langCalls: await p.evaluate(() => window.__langCall || 0) });
  // Demo hatası: dil paneli kapatılınca satır içi display:flex kalıyor (ceviri.js), panel görünür ve dokunuşları yakalıyor.
  // Sahte kapanış göstermemek için sahne 4-8 aynı oturumda yeni sekmede (temiz sayfa) kaydedilir.
  await cdp.send('Page.stopScreencast').catch(() => {}); const pA = p;
  p = await ctx.newPage(); await guard(p); await ctx.addCookies([{ name: 'splash_dismissed', value: '1', url: 'https://plus.qrmenuofficial.com' }]);
  await p.goto(URL0, { waitUntil: 'domcontentloaded' }); await injectUI(); await p.locator('.rma-card').first().waitFor({ timeout: 15000 }); await sleep(1500);
  await pA.close(); await startSeg('B'); await sleep(400); cur = { x: 300, y: 600 };
  REC0 = now() - (B[3] - B[1]);
  // ---- sahne 4 ----
  await at(B[3]); mark('scene4', { audio: B[3] });
  const adana = p.locator('.rma-card', { hasText: 'Adana Kebap' }).first();
  { const bb = await adana.boundingBox(); const dy = Math.max(0, bb.y - 420); await drag(200, 660, 660 - Math.min(dy, 320), 550, null, dy); await sleep(250);
    const nb = await adana.boundingBox(); mark('adana_y', { y: nb.y }); if (nb.y < 90 || nb.y > 620) { await adana.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'smooth' })); await sleep(700); } }
  await footerGuard();
  await at(B[3] + 0.75); await tap(adana, 'adana_kebap', { fy: .35 });
  await sleep(900); mark('modal_adana');
  const mb = await p.evaluate(() => { const e = [...document.querySelectorAll('[class*=rma-modal] *')].find(x => x.scrollHeight > x.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(x).overflowY)); if (!e) return null; e.setAttribute('data-rcm', '1'); return '[data-rcm="1"]'; });
  await at(W.alerjen - 0.6); if (mb) await drag(200, 700, 330, 700, mb, 420);
  await at(T.chunks[7][0] - 0.55); await closeModal('modal_kapat');
  await sleep(350); await tap('#rma-search', 'arama'); await sleep(250); await typeHuman('mantı', 120); mark('typed:manti'); await hideCursor();
  await at(T.chunks[8][0] + 0.1); await tap('#rma-filter-trigger', 'filtrele');
  await sleep(500); const carb = p.locator('label, button, .rma-filter-card, [class*=sort]', { hasText: 'En Az Karbonhidratlı' }).last();
  await at(W.isterse1); await tap(carb, 'en_az_karbonhidrat'); mark('sel:carb');
  const prot = p.locator('label, button, .rma-filter-card, [class*=sort]', { hasText: 'En Proteinli' }).last();
  await at(W.protein - 0.08); await tap(prot, 'en_proteinli'); mark('sel:protein');
  await at(W.protein + 2.0); await tap(p.getByRole('button', { name: 'Uygula' }).first(), 'uygula');
  await sleep(900); await p.evaluate(() => document.activeElement && document.activeElement.blur());
  const km = p.locator('.rma-card', { hasText: 'Kayseri Mantısı' }).first(); await km.waitFor({ state: 'visible', timeout: 5000 });
  { const bb = await km.boundingBox(); if (bb.y > 560 || bb.y < 120) { const dy = bb.y - 380; await drag(200, 620, 620 - Math.max(-250, Math.min(dy, 250)), 500, null, dy); await sleep(250); } }
  await footerGuard(); mark('manti_visible', { y: (await km.boundingBox()).y });
  await tap(km, 'kayseri_mantisi', { fy: .35 }); await p.locator('.rma-modal-close').first().waitFor({ state: 'visible', timeout: 4000 });
  mark('modal_title', { txt: await p.evaluate(() => (document.querySelector('[class*=rma-modal] h2, [class*=rma-modal] h3, .rma-modal-title') || {}).innerText || '') });
  await sleep(1000); const add = p.locator('.qmo-add').first(); await add.scrollIntoViewIfNeeded().catch(() => {}); await tap(add, 'sepet_manti');
  // ---- sahne 5 ----
  await at(B[4]); mark('scene5', { audio: B[4] });
  await sleep(150); await closeModal('modal_kapat2'); await sleep(350);
  await tap('.gemini-chat-toggle-btn', 'asistan'); await sleep(450);
  await tap('.gemini-chat-input', 'asistan_input'); await typeHuman('Acısız bir ana yemek var mı?', 52); mark('typed:soru');
  await tap('.gemini-chat-send', 'asistan_gonder'); mark('chat_sent');
  await p.locator('.gemini-urun-sepete').last().waitFor({ state: 'visible', timeout: 8000 }); mark('chat_card');
  await sleep(250); await tap(p.locator('.gemini-urun-sepete').last(), 'asistan_sepete_ekle'); mark('chat_added');
  // ---- sahne 6 ----
  await at(B[5]); mark('scene6', { audio: B[5] });
  await sleep(100); await tap('.gemini-chat-close', 'asistan_kapat'); await sleep(450);
  await tap('#qmo-bar', 'sepet_cubugu'); await sleep(600); mark('drawer_open');
  const note = p.locator('#qmo-list .qmo-it', { hasText: 'Kayseri Mantısı' }).locator('textarea.qmo-not');
  await at(T.chunks[14][0] - 0.25); await tap(note, 'urun_notu'); await sleep(120); await typeHuman('acısız olsun', 68); mark('typed:not'); await p.evaluate(() => document.activeElement && document.activeElement.blur());
  await p.locator('#qmo-send').scrollIntoViewIfNeeded().catch(() => {});
  await at(T.chunks[15][0] + 0.2); await tap('#qmo-send', 'siparisi_gonder'); mark('order_clicked');
  await sleep(2500); mark('order_after', { toast: await p.evaluate(() => (document.getElementById('qmo-toast') || {}).innerText || '') });
  // ---- sahne 7 ----
  await at(B[6]); mark('scene7', { audio: B[6] }); await hideCursor();
  if (await p.locator('#qmo-dr.qmo-on').isVisible().catch(() => false)) { mark('drawer_hala_acik'); await tap('#qmo-x', 'sepet_kapat'); await sleep(400); }
  const gBtn = p.locator('.qmo-cagri-bar [data-qmo-cagri]').filter({ hasText: 'Garson' }).first();
  const hBtn = p.locator('.qmo-cagri-bar [data-qmo-cagri]').filter({ hasText: 'Hesap' }).first();
  await at(W.tek - 0.45); await tap(gBtn, 'garson_cagir');
  await sleep(1200); mark('garson_after', { txt: await gBtn.innerText().catch(() => '') });
  await at(W.bir - 0.45); await tap(hBtn, 'hesap_iste');
  await sleep(1200); mark('hesap_after', { txt: await hBtn.innerText().catch(() => '') }); await hideCursor();
  const panel = await p.locator('.qrm-bp').waitFor({ state: 'visible', timeout: 7000 }).then(() => true).catch(() => false);
  mark(panel ? 'panel_open' : 'panel_YOK');
  // ---- sahne 8 ----
  await at(B[7]); mark('scene8', { audio: B[7] });
  if (panel) {
    await p.evaluate(() => { const k = document.querySelector('.qrm-bp'); k.querySelectorAll('input[type=radio]').forEach(i => { if (i.value === '5') i.dataset.rc5 = '1'; }); });
    const fives = p.locator('.qrm-bp input[data-rc5="1"]'); const nf = await fives.count(); mark('stars', { n: nf });
    await at(W.puanlama - 0.2);
    for (let i = 0; i < nf; i++) {
      const id = await fives.nth(i).getAttribute('id'); const lab = p.locator(`.qrm-bp label[for="${id}"]`).first();
      if (!(await lab.isVisible().catch(() => false))) break;
      await tap(lab, 'yildiz5_' + (i + 1), { ms: 300 }); await sleep(380);
    }
    await hideCursor();
  }
  await at(B[7] + 6.9); mark('end');
} catch (e) { mark('HATA', { msg: String(e && e.message || e).slice(0, 500) }); console.error(e); }
await cdp.send('Page.stopScreencast').catch(() => {});
await sleep(300);
const langCalls = await p.evaluate(() => window.__langCall || 0).catch(() => -1); markers.push({ name: 'final_langCalls', t: now(), langCalls, dbg: await p.evaluate(() => ({ lang: window.__langLog, dd: window.__dd, pn: performance.now(), t0: performance.timeOrigin })).catch(() => null) });
fs.writeFileSync(outDir + '/markers.json', JSON.stringify({ mode, REC0, B, markers, frames, writes, log }, null, 1));
console.log('writes', writes); await browser.close();
