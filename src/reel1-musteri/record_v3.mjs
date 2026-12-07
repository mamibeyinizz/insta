// Reel 1 v3 (D3) – canlı demodan tek sürekli oturum kaydı (CDP screencast, 480×630 CSS @2.0 = 960×1260 px; karede y 220–1480'e yerleşir; tr-TR).
// kullanım: node record_v3.mjs <çıktıDizini> <dry|live>
//   dry : video YOK; yazma istekleri canlıya GİTMEZ (yerelde sahte yanıtla karşılanır); her sahnede taşma/kırpma/güvenli bölge denetimi.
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
`;
// ---- ağ koruması ----
const log = []; const writes = { order: 0, garson_cagir: 0, hesap_iste: 0 }; const LIMIT = 1; const mocked = {};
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
      if (!LIVE && !mocked[kind]) { mocked[kind] = 1; log.push({ t: now(), mock: kind }); const body = kind === 'order' ? '{"success":true,"msg":""}' : JSON.stringify({ success: true, data: { msg: 'İletildi', mesaj: 'Talep alındı.', cooldown: kind === 'garson_cagir' ? 60 : 180 } }); return r.fulfill({ status: 200, contentType: 'application/json', body }); }
      log.push({ t: now(), block: kind, url: u }); return r.abort();
    }
    if (READ_ACTIONS.test(act)) return r.continue();
    log.push({ t: now(), block: act || u }); return r.abort();   // analitik vb. yazmalar
  });
}
// ---- tarayıcı ----
const browser = await chromium.launch({ args: ['--force-device-scale-factor=2'] });
const ctx = await browser.newContext({ viewport: { width: 480, height: 630 }, deviceScaleFactor: 2, locale: 'tr-TR', timezoneId: 'Europe/Istanbul', isMobile: true, hasTouch: true });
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
      const enc = new TextEncoder(); const parts = CEVAP.match(/.{1,5}/gs);
      const st = new ReadableStream({ async start(c) {
        await new Promise(r => setTimeout(r, 300));
        for (const s of parts) { c.enqueue(enc.encode('data: ' + JSON.stringify({ delta: s }) + '\n')); await new Promise(r => setTimeout(r, 14)); }
        c.enqueue(enc.encode('data: ' + JSON.stringify({ done: true, mesaj: CEVAP, urunler: [URUN] }) + '\n')); c.close(); } });
      return Promise.resolve(new Response(st, { status: 200, headers: { 'Content-Type': 'text/event-stream' } }));
    }
    return of.apply(this, arguments);
  };
});
await ctx.addInitScript(() => { const lock = () => { try { Object.defineProperty(window, 'qrmenuTranslate', { configurable: false, get() { return function () { window.__langCall = (window.__langCall || 0) + 1; (window.__langLog = window.__langLog || []).push([performance.now(), [...arguments].join(','), new Error().stack.slice(0, 300)]); }; }, set() {} }); } catch (e) {} }; lock();
  document.addEventListener('DOMContentLoaded', () => { window.__dd = []; new MutationObserver(ms => ms.forEach(m => { const e = m.target; if (e.classList && /qrmenu/.test(e.className)) window.__dd.push([Math.round(performance.now()), e.className.slice(0, 80)]); })).observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true }); document.addEventListener('click', ev => window.__dd.push([Math.round(performance.now()), 'CLICK ' + (ev.target.className || ev.target.tagName).toString().slice(0, 60) + ' ' + ev.clientX + ',' + ev.clientY]), true); }); });
// Footer koruması: işletme e-postası görünüm alanına girerse (üst kenar < pencere yüksekliği + 40) kayıt dursun
await ctx.addInitScript(() => { setInterval(() => { try { const e = document.querySelector('.hfb-footer__contact--email'); const f = document.querySelector('footer'); const m = Math.min(e ? e.getBoundingClientRect().top - innerHeight : 1e9, f ? f.getBoundingClientRect().top - innerHeight : 1e9); const k = '__rc_ft'; const v = Math.min(+(sessionStorage.getItem(k) || 1e9), m); sessionStorage.setItem(k, String(v)); } catch (e) {} }, 60); });
await ctx.addInitScript(() => { window.__fabLog = []; let last = ''; setInterval(() => { try { const f = document.querySelector('.gemini-chat-toggle-btn'); let k = ''; if (f) { const cs = getComputedStyle(f), q = f.getBoundingClientRect(); if (cs.display !== 'none' && cs.visibility !== 'hidden' && q.width > 0 && q.bottom > 0 && q.top < innerHeight) { const o = []; for (const e of document.querySelectorAll('.rma-card, .rma-card *')) { if (e.children.length) continue; const t = (e.textContent || '').trim(); if (!t) continue; const z = e.getBoundingClientRect(); if (z.width > 0 && z.left < q.right && z.right > q.left && z.top < q.bottom && z.bottom > q.top) o.push(t.slice(0, 20)); } k = o.join('|'); } } if (k !== last) { window.__fabLog.push([performance.now(), k]); last = k; } } catch (e) {} }, 100); });
// ---- screencast ----
let cdp = null, t0 = null, SEG = 'A'; const frames = []; let fi = 0;
const now = () => Date.now() / 1000 - (t0 ?? Date.now() / 1000);
async function startSeg(name) {
  SEG = name; t0 = Date.now() / 1000; if (!LIVE) return; cdp = await ctx.newCDPSession(p); const seg = name, base = t0; let wall0 = null;
  cdp.on('Page.screencastFrame', async f => {
    const ts = f.metadata.timestamp; if (wall0 === null) wall0 = ts - (Date.now() / 1000 - base);
    const nm = seg + String(fi++).padStart(5, '0') + '.jpg'; fs.writeFileSync(path.join(outDir, 'frames', nm), Buffer.from(f.data, 'base64'));
    frames.push({ seg, name: nm, t: ts - wall0 }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 960, maxHeight: 1260, everyNthFrame: 1 });
}
const markers = []; const mark = (name, extra = {}) => { markers.push({ seg: SEG, name, t: now(), ...extra }); console.log('mark', SEG, name, now().toFixed(2)); };
// ---- yardımcılar ----
const sleep = ms => new Promise(r => setTimeout(r, ms));
let REC0 = null; // ses saniyesi B[1] -> kayıt saniyesi
const at = async a => { if (!LIVE) return; const target = REC0 + (a - B[1]); const d = target - now(); if (d > 0) await sleep(d * 1000); else if (d < -0.25) console.log('  geç kalındı', a, d.toFixed(2)); };
let cur = { x: 300, y: 600 };
async function moveTo(x, y, ms = 380) {
  await p.evaluate(([x0, y0, x, y, ms]) => new Promise(res => { const c = document.getElementById('rc-cur'); c.style.opacity = 1; const s = performance.now();
    (function st() { const u = Math.min(1, (performance.now() - s) / ms), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      c.style.left = (x0 + (x - x0) * e) + 'px'; c.style.top = (y0 + (y - y0) * e) + 'px'; if (u < 1) requestAnimationFrame(st); else res(); })(); }), [cur.x, cur.y, x, y, ms]);
  cur = { x, y };
}
async function ring(x, y) { await p.evaluate(([x, y]) => { const c = document.getElementById('rc-cur'); c.classList.add('dn'); setTimeout(() => c.classList.remove('dn'), 160); }, [x, y]); }
const loc = sel => typeof sel === 'string' ? p.locator(sel).first() : sel;
async function center(sel, opt = {}) { const l = typeof sel === 'string' ? p.locator(sel).first() : sel; await l.waitFor({ state: 'visible', timeout: 8000 }); const b = await l.boundingBox(); return { x: b.x + b.width * (opt.fx ?? .5), y: b.y + b.height * (opt.fy ?? .5) }; }
async function tap(sel, name, opt = {}) { let c = await center(sel, opt); await moveTo(c.x, c.y, opt.ms ?? 190); await sleep(50); const c2 = await center(sel, opt); if (Math.hypot(c2.x - c.x, c2.y - c.y) > 3) { await moveTo(c2.x, c2.y, 120); c = c2; } mark('tap:' + name, { x: c.x, y: c.y }); await ring(c.x, c.y); const l = loc(sel), bb = await l.boundingBox(); await l.click({ position: { x: c.x - bb.x, y: c.y - bb.y }, force: true, timeout: 4000 }); }
async function closeModal(name) { await tap('.rma-modal-close', name); const ok = await p.locator('.rma-modal-close').first().waitFor({ state: 'hidden', timeout: 1500 }).then(() => true).catch(() => false); if (!ok) { mark('modal_kapat_tekrar'); await p.locator('.rma-modal-close').first().click({ timeout: 2000 }).catch(() => {}); await p.locator('.rma-modal-close').first().waitFor({ state: 'hidden', timeout: 2000 }).catch(() => {}); } }
async function typeHuman(text, base = 115) { for (const ch of text) { await p.keyboard.type(ch); await sleep(base * (0.7 + Math.random() * 0.6)); } }
async function hideCursor() { await p.evaluate(() => { document.getElementById('rc-cur').style.opacity = 0; }); }
async function injectUI() { await p.addStyleTag({ content: INJECT_CSS }); await p.evaluate(() => { if (!document.getElementById('rc-cur')) { const c = document.createElement('div'); c.id = 'rc-cur'; document.documentElement.appendChild(c); } }); }
async function smoothScroll(sel, dy, ms) { await p.evaluate(([sel, dy, ms]) => new Promise(res => { const el = sel ? document.querySelector(sel) : document.scrollingElement; const y0 = sel ? el.scrollTop : window.scrollY, s = performance.now(); document.documentElement.style.scrollBehavior = 'auto'; el.style.scrollBehavior = 'auto';
  (function st() { const u = Math.min(1, (performance.now() - s) / ms), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; if (sel) el.scrollTop = y0 + dy * e; else window.scrollTo({ top: y0 + dy * e, behavior: 'instant' }); if (u < 1) requestAnimationFrame(st); else res(); })(); }), [sel, dy, ms]); }
async function drag(x, y0, y1, ms, sel, dy) { await moveTo(x, y0, 250); await p.evaluate(() => document.getElementById('rc-cur').classList.add('dn')); const a = moveTo(x, y1, ms); const b = smoothScroll(sel, dy, ms); await Promise.all([a, b]); await p.evaluate(() => document.getElementById('rc-cur').classList.remove('dn')); }
const footerGuard = async () => { const r = await p.evaluate(() => { const f = document.querySelector('.hfb-footer__contact--email'); return f ? f.getBoundingClientRect().top : 1e9; }); if (r < 900) { mark('UYARI_footer_gorundu', { top: r }); } };

// ---- v3 denetimi: yatay taşma, kırpılan metin, güvenli bölge (x≤960, y≤1480, kritik y≥220) ----
const AUD = []; const FAIL = []; fs.mkdirSync(outDir + '/shots', { recursive: true });
async function aud(scene, crit = []) {
  const r = await p.evaluate(([crit]) => {
    const K = 2, OFF = 220, W = innerWidth, H = innerHeight; const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W; };
    const issues = []; const nm = e => (e.className && e.className.toString ? e.className.toString().split(' ')[0] : e.tagName).slice(0, 40);
    if (document.documentElement.scrollWidth > W + 0.5) issues.push({ k: 'yatay_tasma', sw: document.documentElement.scrollWidth, iw: W });
    const clipOf = e => { let l = 0, t = 0, r = W, b = H; for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const cs = getComputedStyle(a); if (/(hidden|clip|auto|scroll)/.test(cs.overflowX)) { const q = a.getBoundingClientRect(); l = Math.max(l, q.left); r = Math.min(r, q.right); } } return { l, r }; };
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; const seen = new Set();
    while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (!t) continue; const e = n.parentElement; if (!e || seen.has(e) || !vis(e) || e.closest('#rc-cur,script,style,noscript,.rma-nav,.rma-sr-only,.qmo-cagri-durum,.qrm-step-announcer')) continue; seen.add(e); { const er = e.getBoundingClientRect(); if (er.width < 6 || er.height < 6) continue; }
      const rg = document.createRange(); rg.selectNodeContents(n); const q = rg.getBoundingClientRect(); if (!q.width) continue; const c = clipOf(e);
      if (q.right > W + 0.5 || q.left < -0.5) issues.push({ k: 'metin_gorunum_disi', el: nm(e), txt: t.slice(0, 30), w: Math.round(q.width * K), l: Math.round(q.left * K), r: Math.round(q.right * K) });
      else if ((q.right > c.r + 1 || q.left < c.l - 1) && q.left < c.r && q.right > c.l) issues.push({ k: 'metin_kirpildi', el: nm(e), txt: t.slice(0, 30), w: Math.round(q.width * K), l: Math.round(q.left * K), r: Math.round(q.right * K), clipR: Math.round(c.r * K) });
      const cs = getComputedStyle(e); if (e.scrollWidth > e.clientWidth + 1 && /(hidden|clip)/.test(cs.overflowX) && e.clientWidth > 0) issues.push({ k: 'tasan_kutu', el: nm(e), txt: t.slice(0, 30), sw: Math.round(e.scrollWidth * K), cw: Math.round(e.clientWidth * K) });
      if (cs.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) issues.push({ k: 'uc_nokta', el: nm(e), txt: t.slice(0, 30) }); }
    const critOut = []; for (const sel of crit) for (const e of [...document.querySelectorAll(sel)].filter(vis).slice(0, 3)) { const q = e.getBoundingClientRect(); const b = { x: Math.round(q.left * K), y: Math.round(q.top * K) + OFF, r: Math.round(q.right * K), b: Math.round(q.bottom * K) + OFF }; const bad = []; if (b.r > 960) bad.push('sag>960'); if (b.b > 1480) bad.push('alt>1480'); if (b.y < 220) bad.push('ust<220'); if (b.x < 0) bad.push('sol<0'); critOut.push({ sel, ...b, w: b.r - b.x, bad }); }
    const f = document.querySelector('.gemini-chat-toggle-btn'); let fab = null; if (f && vis(f)) { const q = f.getBoundingClientRect(); const over = []; for (const e of document.querySelectorAll('.rma-card, .rma-card *')) { if (!vis(e) || !e.children.length === 0) continue; const z = e.getBoundingClientRect(); const ov = z.left < q.right && z.right > q.left && z.top < q.bottom && z.bottom > q.top; if (ov && e.children.length === 0 && (e.textContent || '').trim()) over.push((e.textContent || '').trim().slice(0, 24)); } fab = { x: Math.round(q.left * K), y: Math.round(q.top * K) + OFF, r: Math.round(q.right * K), b: Math.round(q.bottom * K) + OFF, overText: [...new Set(over)].slice(0, 6) }; }
    const small = {}; let minPx = 1e9; { const w2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n2; const s2 = new Set(); while ((n2 = w2.nextNode())) { if (!n2.nodeValue.trim()) continue; const e = n2.parentElement; if (!e || s2.has(e) || !vis(e) || e.closest('#rc-cur,script,style,.rma-nav,.rma-sr-only,.qmo-cagri-durum,.qrm-step-announcer')) continue; s2.add(e); const er = e.getBoundingClientRect(); if (er.width < 6 || er.height < 6) continue; const px = parseFloat(getComputedStyle(e).fontSize) * K; minPx = Math.min(minPx, px); if (px < 28) { const k = nm(e) + ':' + Math.round(px); small[k] = (small[k] || 0) + 1; } } }
    const sizes = {}; for (const [k, sel] of Object.entries({ cardTitle: '.rma-card [class*=title]', cardPrice: '.rma-card [class*=price]', cardDesc: '.rma-card [class*=desc]' })) { const e = [...document.querySelectorAll(sel)].find(vis); if (e) sizes[k] = Math.round(parseFloat(getComputedStyle(e).fontSize) * K * 10) / 10; }
    return { issues, critOut, fab, small, minPx: Math.round(minPx), sizes, sw: document.documentElement.scrollWidth, sy: Math.round(scrollY) };
  }, [crit]);
  r.scene = scene; r.t = +now().toFixed(2); r.badCrit = r.critOut.filter(c => c.bad.length); AUD.push(r);
  await p.screenshot({ path: outDir + '/shots/' + String(AUD.length).padStart(2, '0') + '_' + scene + '.png' }).catch(() => {});
  console.log('AUD', scene, 'sorun:', r.issues.length, 'kritik_ihlal:', r.badCrit.length, r.fab && r.fab.overText.length ? 'FAB∩' + r.fab.overText.join('|') : '');
}

// ---- v2 yardımcıları ----
const STOP = msg => { throw new Error('DUR: ' + msg); };
const box = async sel => { const l = loc(sel); const b = await l.boundingBox({ timeout: 2500 }).catch(() => null); return b && { x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) }; };
const cards = () => p.evaluate(() => [...document.querySelectorAll('.rma-card')].filter(e => e.offsetParent).map(e => { const s = e.closest('.rma-section'); return { n: e.getAttribute('aria-label') || '', s: s ? (s.querySelector('.rma-section-title') || {}).innerText || '' : '' }; }));
const sectionNames = async slugTxt => (await cards()).filter(c => c.s.trim() === slugTxt).map(c => c.n);
const langOpen = () => p.evaluate(() => [...document.querySelectorAll('.qrmenu-options-panel')].some(e => e.classList.contains('open') || getComputedStyle(e).display !== 'none'));
async function scrollToSection(title, topY = 150, ms = 600) {
  const dy = await p.evaluate(([t, topY]) => { const h = [...document.querySelectorAll('.rma-section-title')].find(e => e.innerText.trim() === t); return h ? h.getBoundingClientRect().top - topY : 0; }, [title, topY]);
  if (Math.abs(dy) > 4) await drag(240, 350, 350 - Math.max(-250, Math.min(250, dy)), ms, null, dy);
}
async function applySort(label, name) {
  await tap('#rma-filter-trigger', 'filtrele_' + name); await p.locator('#rma-panel-sheet label.rma-sort-pill').first().waitFor({ state: 'visible', timeout: 4000 }); await sleep(450);
  mark('sheet_' + name, { box: await box('#rma-panel-sheet') , pills: await box(p.locator('#rma-panel-sheet .rma-sort-pill').first()) });
  await tap(p.locator('#rma-panel-sheet label.rma-sort-pill', { hasText: label }).first(), 'sel:' + name); await sleep(300);
  await tap(p.locator('#rma-panel-sheet').getByRole('button', { name: 'Uygula' }).first(), 'uygula_' + name);
  await p.locator('#rma-panel-sheet label.rma-sort-pill').first().waitFor({ state: 'hidden', timeout: 4000 }).catch(() => {}); await sleep(250);
}

try {
  await startSeg('A');
  await p.goto(URL0, { waitUntil: 'domcontentloaded' });
  await injectUI();
  await p.locator('a.splash-cta').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(700); REC0 = now() + 0.2; mark('scene2', { audio: B[1] });
  const keep = setInterval(() => p.keyboard.press('Shift').catch(() => {}), 1500);
  const W = T.words;
  await p.evaluate(() => { const a = [...document.querySelectorAll('.splash-badge.sp-action-circle')]; a.forEach((e, i) => e.dataset.rc = i); });
  const hl2 = async (sel, name, a, hold) => { await at(a - 0.35); const c = await center(sel); await moveTo(c.x, c.y, 300); mark('hl:' + name);
    await p.evaluate(s => document.querySelector(s).classList.add('rc-hl'), sel); await sleep(hold * 1000); await p.evaluate(s => document.querySelector(s).classList.remove('rc-hl'), sel); };
  const nb = await p.locator('.splash-badge.sp-action-circle').count();
  await hl2(`[data-rc="${nb - 1}"]`, 'wifi', W.wifi, 0.85).catch(() => {});
  await hl2('[data-rc="0"]', 'iletisim', W.iletisim, 0.6).catch(() => {});
  await hl2('[data-rc="1"]', 'rezervasyon', W.rezervasyon, 0.5).catch(() => {});
  await hl2('[data-rc="2"]', 'yorum', W.rezervasyon + 0.62, 0.3).catch(() => {});
  await at(W.sosyal - 0.3); const soc = p.locator('.splash-badge-sm'); const n = await soc.count(); mark('hl:sosyal');
  for (let i = 0; i < n; i++) { const c = await center(soc.nth(i)); await moveTo(c.x, c.y, 140); await soc.nth(i).evaluate(e => e.classList.add('rc-hl')); await sleep(120); await soc.nth(i).evaluate(e => e.classList.remove('rc-hl')); }
  await aud('s2_acilis', ['a.splash-cta', '.splash-badge.sp-action-circle']);
  await at(W.menuye - 0.45); clearInterval(keep); await tap('a.splash-cta', 'menuye_git');
  // ---- sahne 3: kampanya + dil listesi (aç, kaydır, ikinci dokunuşla kapat; dil SEÇİLMEZ) ----
  await at(B[2]); mark('scene3', { audio: B[2] }); await hideCursor();
  await p.locator('.rma-card').first().waitFor({ timeout: 10000 });
  await at(B[2] + 0.9); { const c = await center('.qmo-banner-viewport'); await moveTo(c.x + 120, c.y, 300); await p.evaluate(() => document.getElementById('rc-cur').classList.add('dn'));
    const mv = moveTo(c.x - 120, c.y, 420); await p.evaluate(() => { const b = document.querySelector('.qmo-banner-root [class*=next], .qmo-banner-next'); if (b) b.click(); }); await mv; await p.evaluate(() => document.getElementById('rc-cur').classList.remove('dn')); mark('swipe:banner'); await aud('s3_kampanya', ['.qmo-banner-viewport']); }
  await at(W.dokunup - 0.5); await tap('button.qrmenu-current-btn', 'bayrak');
  await sleep(450); if (!(await langOpen())) STOP('dil listesi açılmadı');
  const scrollSel = await p.evaluate(() => { const d = [...document.querySelectorAll('.qrmenu-options-panel.open, .qrmenu-options-panel.open *')].find(e => e.scrollHeight > e.clientHeight + 20 && getComputedStyle(e).overflowY !== 'visible'); if (!d) return null; d.setAttribute('data-rcs', '1'); return '[data-rcs="1"]'; });
  mark('lang_open', { scrollSel, box: await box('.qrmenu-options-panel.open') }); await aud('s3_dil_listesi', ['.qrmenu-options-panel.open', 'button.qrmenu-current-btn']);
  // Not: canlı ceviri.js pencere 'scroll' (capture) dinleyicisi panel İÇİ kaydırmada da paneli kapatıyor -> liste kaydırılmaz.
  await hideCursor();
  await at(B[3] - 0.9); await tap('button.qrmenu-current-btn', 'bayrak_kapat'); await sleep(450);
  if (await langOpen()) { console.log('DBG', JSON.stringify(await p.evaluate(() => ({ st: [...document.querySelectorAll('.qrmenu-options-panel')].map(e => e.className + '|' + getComputedStyle(e).display + '|' + e.style.cssText), dd: (window.__dd || []).slice(-12), btn: document.querySelectorAll('button.qrmenu-current-btn').length })))); STOP('dil listesi ikinci dokunuşla kapanmadı'); }
  const lc = await p.evaluate(() => window.__langCall || 0); if (lc) STOP('dil seçimi çağrısı yapıldı'); mark('lang_closed'); if (process.env.ONLY3) STOP('ONLY3');
  // ---- sahne 4: ürün detayı, arama, filtre/sıralama, sepete ekleme ----
  await at(B[3]); mark('scene4', { audio: B[3] });
  const adana = p.locator('.rma-card[aria-label*="Adana Kebap"]').first();
  { const bb = await adana.boundingBox(); const dy = bb.y - 230; await drag(240, 350, 350 - Math.max(-250, Math.min(dy, 250)), 450, null, dy); await sleep(120); }
  await footerGuard();
  await at(B[3] + 0.75); await tap(adana, 'adana_kebap', { fy: .35 });
  await sleep(700); mark('modal_adana'); await aud('s4_urun_detayi', ['.rma-modal-close']);
  const mb = await p.evaluate(() => { const e = [...document.querySelectorAll('[class*=rma-modal] *')].find(x => x.scrollHeight > x.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(x).overflowY)); if (!e) return null; e.setAttribute('data-rcm', '1'); return '[data-rcm="1"]'; });
  if (mb) await drag(240, 450, 160, 550, mb, 330);
  await sleep(250); await closeModal('modal_kapat');
  // arama: gerçek tuş olayları (page.keyboard.type)
  const toRow = async ms => { const dy = await p.evaluate(() => document.getElementById('rma-search').getBoundingClientRect().top - 90); if (Math.abs(dy) > 3) await smoothScroll(null, dy, ms); };
  await toRow(300); await tap('#rma-search', 'arama', { ms: 150 }); await sleep(60);
  await p.keyboard.type('mantı', { delay: 55 }); mark('typed:manti');
  { let ok = false; for (let i = 0; i < 40 && !ok; i++) { const c = await cards(); ok = c.length === 1 && /Kayseri Mantısı/.test(c[0].n) && c[0].s.trim() === 'Ana Yemek'; if (!ok) await sleep(80); }
    if (!ok) STOP('arama süzülmedi: ' + JSON.stringify(await cards()).slice(0, 300)); }
  await hideCursor(); await p.evaluate(() => document.activeElement && document.activeElement.blur());
  mark('search_filtered', { box: await box('.rma-card[aria-label*="Kayseri Mantısı"]'), sbox: await box('#rma-search') }); await aud('s4_arama', ['#rma-search']);
  await sleep(1000); mark('search_hold_end');
  // aramayı temizle -> tam liste
  await tap('#rma-search', 'arama_temizle_odak', { ms: 150 }); await p.keyboard.press('Control+A'); await p.keyboard.press('Backspace');
  { let ok = false; for (let i = 0; i < 40 && !ok; i++) { ok = (await cards()).length > 10; if (!ok) await sleep(80); } if (!ok) STOP('arama temizlenmedi'); }
  await p.evaluate(() => document.activeElement && document.activeElement.blur()); mark('search_cleared');
  let prev = await sectionNames('Ana Yemek'); mark('ana_initial', { list: prev.slice(0, 6) });
  const toAna = async ms => { const dy = await p.evaluate(() => { const h = [...document.querySelectorAll('.rma-section-title')].find(e => e.innerText.trim() === 'Ana Yemek'); return h.getBoundingClientRect().top - 105; }); await smoothScroll(null, dy, ms); };
  async function sortCycle(label, name, hold, back, dwell) {
    await tap('#rma-filter-trigger', 'filtrele_' + name, { ms: 180 }); await p.locator('#rma-panel-sheet label.rma-sort-pill').first().waitFor({ state: 'visible', timeout: 4000 }); await sleep(260);
    const pill = p.locator('#rma-panel-sheet label.rma-sort-pill', { hasText: label }).first(); const uy = p.locator('#rma-panel-sheet').getByRole('button', { name: 'Uygula' }).first();
    mark('sheet_' + name, { pill: await box(pill), uy: await box(uy), pills: await box(p.locator('#rma-panel-sheet .rma-sort-pill').first()) });
    await aud('s4_filtre_' + name, ['#rma-panel-sheet']); await sleep(dwell); mark('dwell_end_' + name);
    await tap(pill, 'sel:' + name, { ms: 160 }); await sleep(120);
    await tap(uy, 'uygula_' + name, { ms: 160 });
    await p.locator('#rma-panel-sheet label.rma-sort-pill').first().waitFor({ state: 'hidden', timeout: 4000 }).catch(() => {}); await hideCursor(); await sleep(150);
    let now1 = prev; for (let i = 0; i < 60; i++) { now1 = await sectionNames('Ana Yemek'); if (now1.length && JSON.stringify(now1.slice(0, 5)) !== JSON.stringify(prev.slice(0, 5))) break; await sleep(100); }
    if (JSON.stringify(now1.slice(0, 5)) === JSON.stringify(prev.slice(0, 5))) STOP(name + ' sıralaması listeyi değiştirmedi');
    await toAna(420); await sleep(100);
    mark('result_' + name, { list: now1.slice(0, 6), prevList: prev.slice(0, 6) }); await aud('s4_sonuc_' + name, []); prev = now1;
    await sleep(hold); mark('hold_end_' + name);
    if (back) { await toRow(400); mark('back_' + name); }
  }
  await sortCycle('En Az Karbonhidratlı', 'carb', 1500, true, 800);
  await sortCycle('En Proteinli', 'protein', 2000, true, 150);
  // aramaya geç: Kayseri Mantısı -> sepete
  await tap('#rma-search', 'arama2', { ms: 150 }); await sleep(60); await p.keyboard.type('mantı', { delay: 50 }); mark('typed:manti2');
  { let ok = false; for (let i = 0; i < 40 && !ok; i++) { const c = await cards(); ok = c.length === 1 && /Kayseri Mantısı/.test(c[0].n); if (!ok) await sleep(80); } if (!ok) STOP('ikinci arama süzülmedi'); }
  await p.evaluate(() => document.activeElement && document.activeElement.blur()); mark('search2_filtered');
  const km = p.locator('.rma-card[aria-label*="Kayseri Mantısı"]').first();
  await tap(km, 'kayseri_mantisi', { fy: .35, ms: 160 }); await p.locator('.rma-modal-close').first().waitFor({ state: 'visible', timeout: 4000 });
  await sleep(220); const add = p.locator('.qmo-add').first(); await add.scrollIntoViewIfNeeded().catch(() => {}); await sleep(100);
  await tap(add, 'sepet_manti', { ms: 160 }); await sleep(350); mark('manti_added', { toast: await p.evaluate(() => (document.getElementById('qmo-toast') || {}).innerText || '') });
  // ---- sahne 5: asistan (yanıt temsili) ----
  await at(B[4]); mark('scene5', { audio: B[4] });
  await closeModal('modal_kapat2'); await sleep(200);
  await tap('.gemini-chat-toggle-btn', 'asistan', { ms: 180 }); await p.locator('.gemini-chat-input').waitFor({ state: 'visible', timeout: 4000 }); mark('chat_open'); await aud('s5_asistan_acik', ['.gemini-chat-input', '.gemini-chat-send']); await sleep(200);
  await tap('.gemini-chat-input', 'asistan_input', { ms: 150 }); await typeHuman('Acısız bir ana yemek var mı?', 32); mark('typed:soru');
  await tap('.gemini-chat-send', 'asistan_gonder', { ms: 150 }); mark('chat_sent');
  const sep = p.locator('.gemini-urun-sepete').last(); await sep.waitFor({ state: 'visible', timeout: 8000 }); mark('chat_card', { box: await box(sep), barbox: await box('#qmo-bar') }); await aud('s5_asistan_cevap', ['.gemini-urun-sepete', '.gemini-chat-close']);
  { const cq = await p.evaluate(() => { const c = [...document.querySelectorAll('.gemini-quick-reply')].map(e => e.parentElement).find(e => e && e.scrollWidth > e.clientWidth + 8); if (!c) return null; c.setAttribute('data-rcq', '1'); return { sw: c.scrollWidth, cw: c.clientWidth }; });
    const chipState = pos => p.evaluate(pos => { const W = innerWidth; return [...document.querySelectorAll('.gemini-quick-reply')].map(e => { const q = e.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 30), pos, l: Math.round(q.left * 2), r: Math.round(q.right * 2), whole: q.left >= -0.5 && q.right <= W + 0.5 }; }); }, pos);
    await sleep(300); const P1 = await chipState(1); mark('chips_pos1', { chips: P1, scroll: cq }); await aud('s5_cipler_konum1', ['[data-rcq="1"]']); await sleep(1300); mark('chips_pos1_hold_end');
    let P2 = []; if (cq) { const bb = await box('[data-rcq="1"]'); await moveTo(bb.x + bb.w - 40, bb.y + bb.h / 2, 260); await p.evaluate(() => document.getElementById('rc-cur').classList.add('dn')); const mv = moveTo(bb.x + 40, bb.y + bb.h / 2, 520);
      await p.evaluate(() => new Promise(res => { const el = document.querySelector('[data-rcq="1"]'); const tgt = el.scrollWidth - el.clientWidth; const x0 = el.scrollLeft, dx = tgt - x0, s = performance.now(); (function st() { const u = Math.min(1, (performance.now() - s) / 520), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; el.scrollLeft = x0 + dx * e; if (u < 1) requestAnimationFrame(st); else res(); })(); })); await mv;
      await p.evaluate(() => document.getElementById('rc-cur').classList.remove('dn')); mark('swipe:cips'); await hideCursor(); await sleep(150);
      P2 = await chipState(2); mark('chips_pos2', { chips: P2 }); await aud('s5_cipler_konum2', ['[data-rcq="1"]']); await sleep(1300); mark('chips_hold_end'); }
    const tab = P1.map((c, i) => ({ t: c.t, konum1: c.whole, konum2: P2[i] ? P2[i].whole : null })); mark('chips_table', { tab });
    if (tab.some(c => !c.konum1 && !c.konum2)) FAIL.push('s5 çip hiçbir konumda bütün değil: ' + JSON.stringify(tab.filter(c => !c.konum1 && !c.konum2))); }
  await sleep(250); await tap(sep, 'asistan_sepete_ekle', { ms: 160 }); await sleep(450); mark('chat_added', { txt: await sep.innerText().catch(() => '') });
  // ---- sahne 6: çekmece hemen açılır (2 ürün · 430 ₺), kapanır, çubuk 430 ₺ kalır; sonra not + sipariş ----
  await at(B[5] - 0.9); mark('scene6', { audio: B[5] });
  await tap('.gemini-chat-close', 'asistan_kapat', { ms: 160 }); await p.locator('.gemini-chat-input').waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {}); mark('chat_closed');
  await sleep(120); mark('bar_before_drawer', { txt: await p.evaluate(() => (document.getElementById('qmo-bar') || {}).innerText || ''), box: await box('#qmo-bar') });
  await tap('#qmo-bar', 'sepet_cubugu', { ms: 160 }); await p.locator('#qmo-dr.qmo-on').waitFor({ timeout: 3000 }); await sleep(450);
  { const items = await p.evaluate(() => [...document.querySelectorAll('#qmo-list .qmo-it')].map(e => e.innerText.split('\n')[0]));
    const bt = await p.evaluate(() => (document.getElementById('qmo-bar') || {}).innerText || '');
    mark('drawer_geo', await p.evaluate(() => { const l = document.getElementById('qmo-list'); const its = [...document.querySelectorAll('#qmo-list .qmo-it')].map(e => { const q = e.getBoundingClientRect(); return { y: Math.round(q.top * 2) + 220, b: Math.round(q.bottom * 2) + 220 }; }); const lq = l.getBoundingClientRect(); return { listTop: Math.round(lq.top * 2) + 220, listBottom: Math.round(lq.bottom * 2) + 220, sh: Math.round(l.scrollHeight * 2), ch: Math.round(l.clientHeight * 2), its }; }));
    { const dg = await p.evaluate(() => { const l = document.getElementById('qmo-list'); const lq = l.getBoundingClientRect(); const its = [...l.querySelectorAll('.qmo-it')].map(e => e.getBoundingClientRect()); const need = Math.max(0, Math.round(its[its.length - 1].bottom - lq.bottom)); const vis = its.filter(q => q.top >= lq.top - 1 && q.bottom <= lq.bottom + 1).length; return { items: its.length, fullyVisible: vis, needCss: need, needPx: need * 2, maxScroll: Math.round(l.scrollHeight - l.clientHeight) }; });
      mark('drawer_fit', dg); await aud('s6_cekmece', ['#qmo-dr', '#qmo-send']);
      if (dg.needCss > 2) { await sleep(500); const lb = await box('#qmo-list'); const sc = Math.min(dg.needCss + 6, dg.maxScroll); await drag(240, lb.y + lb.h - 30, lb.y + 30, 650, '#qmo-list', sc); mark('drawer_scrolled', { sc, plan: 'aşağı ' + sc * 2 + ' px / 0.65 sn, bekle 1.3 sn, yukarı 0.45 sn' });
        await aud('s6_cekmece_kaydirilmis', ['#qmo-dr', '#qmo-send']); await sleep(1300); await drag(240, lb.y + 30, lb.y + lb.h - 30, 450, '#qmo-list', -sc); mark('drawer_back'); } } mark('drawer_open', { items, bar: bt, tot: await p.evaluate(() => (document.getElementById('qmo-tot') || {}).innerText), box: await box('#qmo-dr'), list: await box('#qmo-list') });
    if (!(items.length === 2 && items.some(x => /Kayseri Mantısı/.test(x)) && items.some(x => /Sebzeli Güveç/.test(x)))) STOP('çekmece iki ürünü göstermiyor: ' + JSON.stringify(items));
    if (!/\b2\b/.test(bt) || !/430/.test(bt)) STOP('çekmece açıkken çubuk 2 · 430 ₺ değil: ' + JSON.stringify(bt)); }
  await sleep(550);
  await tap('#qmo-x', 'sepet_kapat', { ms: 150 }); await p.locator('#qmo-dr.qmo-on').waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {}); await sleep(300);
  { const bt = await p.evaluate(() => (document.getElementById('qmo-bar') || {}).innerText || ''); mark('bar_after_close', { txt: bt, box: await box('#qmo-bar') });
    if (!/\b2\b/.test(bt) || !/430/.test(bt)) STOP('çekmece kapanınca çubuk 430 ₺ kalmadı: ' + JSON.stringify(bt)); }
  await tap('#qmo-bar', 'sepet_cubugu2', { ms: 150 }); await p.locator('#qmo-dr.qmo-on').waitFor({ timeout: 3000 }); await sleep(400); mark('drawer_open2', { box: await box('#qmo-dr'), list: await box('#qmo-list') });
  const note = p.locator('#qmo-list .qmo-it', { hasText: 'Kayseri Mantısı' }).locator('textarea.qmo-not');
  await at(T.chunks[14][0] - 0.45); mark('note_zoom', { box: await box(note) }); await tap(note, 'urun_notu', { ms: 160 }); await sleep(100); await typeHuman('acısız olsun', 55); mark('typed:not'); await p.evaluate(() => document.activeElement && document.activeElement.blur());
  await p.locator('#qmo-send').scrollIntoViewIfNeeded().catch(() => {}); await sleep(120); mark('send_box', { box: await box('#qmo-send') }); await aud('s6_siparis_formu', ['#qmo-send', 'textarea.qmo-not']);
  await at(T.chunks[15][0] + 0.15); await tap('#qmo-send', 'siparisi_gonder', { ms: 160 }); mark('order_clicked');
  { const tl = p.locator('#qmo-toast.qmo-on'); const ok = await tl.waitFor({ state: 'visible', timeout: 10000 }).then(() => true).catch(() => false);
    const txt = await p.evaluate(() => (document.getElementById('qmo-toast') || {}).innerText || ''); mark('order_toast', { txt, box: await box('#qmo-toast') }); await aud('s6_siparis_bildirimi', ['#qmo-toast']);
    if (!ok || !/mutfağa iletildi/.test(txt)) STOP('sipariş bildirimi gelmedi: ' + JSON.stringify(txt));
    await tl.waitFor({ state: 'hidden', timeout: 6000 }); await sleep(250); mark('order_toast_gone'); }
  // ---- sahne 7: garson + hesap (bildirimler üst üste binmez) ----
  await at(B[6]); mark('scene7', { audio: B[6] }); await hideCursor();
  const gBtn = p.locator('.qmo-cagri-bar [data-qmo-cagri]').filter({ hasText: 'Garson' }).first();
  const hBtn = p.locator('.qmo-cagri-bar [data-qmo-cagri]').filter({ hasText: 'Hesap' }).first();
  const tst = p.locator('.qmo-cagri-toast.is-acik');
  mark('bar_buttons', { g: await box(gBtn), h: await box(hBtn), bar: await box('.qmo-cagri-bar') }); await aud('s7_cubuk', ['.qmo-cagri-bar', '[data-qmo-cagri]']);
  await at(W.tek - 0.45); await tap(gBtn, 'garson_cagir', { ms: 180 });
  { const ok = await tst.waitFor({ state: 'visible', timeout: 6000 }).then(() => true).catch(() => false); mark('garson_toast', { ok, txt: await p.evaluate(() => (document.querySelector('.qmo-cagri-toast') || {}).innerText || ''), box: await box('.qmo-cagri-toast__kutu') });
    await aud('s7_garson_bildirimi', ['.qmo-cagri-toast__kutu']); await tst.waitFor({ state: 'hidden', timeout: 6000 }).catch(() => {}); await sleep(120); mark('garson_toast_gone'); }
  await tap(hBtn, 'hesap_iste', { ms: 150 });
  { const ok = await tst.waitFor({ state: 'visible', timeout: 6000 }).then(() => true).catch(() => false); mark('hesap_toast', { ok, txt: await p.evaluate(() => (document.querySelector('.qmo-cagri-toast') || {}).innerText || '') }); await aud('s7_hesap_bildirimi', ['.qmo-cagri-toast__kutu']); }
  await hideCursor();
  const panel = await p.locator('.qrm-bp').waitFor({ state: 'visible', timeout: 8000 }).then(() => true).catch(() => false);
  await sleep(500);
  mark(panel ? 'panel_open' : 'panel_YOK', panel ? { box: await box('.qrm-bp') } : {}); if (panel) await aud('s8_puanlama_paneli', ['.qrm-bp']);
  // ---- sahne 8: 5 kriter × 5 yıldız, DEVAM ET'e basılmaz ----
  if (!panel) STOP('puanlama paneli açılmadı');
  await at(B[7]); mark('scene8', { audio: B[7] });
  await p.evaluate(() => { const k = document.querySelector('.qrm-bp'); k.querySelectorAll('input[type=radio]').forEach(i => { if (i.value === '5') i.dataset.rc5 = '1'; }); });
  const fives = p.locator('.qrm-bp input[data-rc5="1"]'); const nf = await fives.count(); mark('stars', { n: nf, box: await box('.qrm-bp') });
  mark('rating_geo', await p.evaluate(() => { const bp = document.querySelector('.qrm-bp'); const sc = [bp, ...bp.querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)); const R = e => { if (!e) return null; const q = e.getBoundingClientRect(); return [Math.round(q.top * 2) + 220, Math.round(q.bottom * 2) + 220]; }; const btn = [...bp.querySelectorAll('button,a,[role=button]')].filter(e => /devam et/i.test(e.textContent)).pop(); return { scroller: sc ? sc.className.toString().slice(0, 40) : null, sh: sc ? Math.round(sc.scrollHeight * 2) : null, ch: sc ? Math.round(sc.clientHeight * 2) : null, st: sc ? Math.round(sc.scrollTop * 2) : null, devam: R(btn), rows: [...bp.querySelectorAll('input[data-rc5="1"]')].map(i => R(bp.querySelector('label[for="' + i.id + '"]'))) }; }));
  { const g = await p.evaluate(() => { const bp = document.querySelector('.qrm-bp'); const btn = [...bp.querySelectorAll('button,a,[role=button]')].filter(e => /devam et/i.test(e.textContent)).pop(); const bt = btn ? btn.getBoundingClientRect().top : innerHeight; const rows = [...bp.querySelectorAll('input[data-rc5="1"]')].map(i => { const q = bp.querySelector('label[for="' + i.id + '"]').getBoundingClientRect(); return { top: Math.round(q.top * 2) + 220, bot: Math.round(q.bottom * 2) + 220, ok: q.top >= 0 && q.bottom <= bt - 2 }; }); return { devamTop: Math.round(bt * 2) + 220, rows }; });
    mark('rating_fit', g); if (g.rows.length !== 5 || g.rows.some(r => !r.ok)) FAIL.push('s8 puanlama: 5 kriter DEVAM ET üstünde değil: ' + JSON.stringify(g)); }
  await at(W.puanlama - 0.25);
  for (let i = 0; i < nf; i++) {
    const id = await fives.nth(i).getAttribute('id'); const lab = p.locator(`.qrm-bp label[for="${id}"]`).first();
    const hit = async () => { const b = await lab.boundingBox(); if (!b) return false; return p.evaluate(([x, y, id]) => { const e = document.elementFromPoint(x, y); return !!e && !!e.closest('label[for="' + id + '"]'); }, [b.x + b.width / 2, b.y + b.height / 2, id]); };
    for (let k = 0; k < 4 && !(await hit()); k++) { const dy = await p.evaluate(id => { const l = document.querySelector('label[for="' + id + '"]'); const q = l.getBoundingClientRect(); const bp = document.querySelector('.qrm-bp'); const btn = [...bp.querySelectorAll('button,a,[role=button]')].filter(e => /devam et/i.test(e.textContent)).pop(); const lim = btn ? btn.getBoundingClientRect().top - 12 : innerHeight; return q.bottom > lim ? q.bottom - lim + 10 : 0; }, id); if (dy <= 0) break; const sc = await p.evaluate(() => { const bp = document.querySelector('.qrm-bp'); const e = [bp, ...bp.querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)); if (!e) return null; e.setAttribute('data-rcp', '1'); return '[data-rcp="1"]'; }); if (!sc) break; await drag(240, 380, 380 - Math.min(dy, 250), 400, sc, Math.min(dy, 250)); await sleep(150); }
    if (!(await hit())) STOP('yıldız satırı ' + (i + 1) + ' DEVAM ET / alt kenar altında kalıyor, dokunuş atlandı (504 px yükseklikte panel sığmıyor)');
    await tap(lab, 'yildiz5_' + (i + 1), { ms: 170 }); await sleep(120);
  }
  await hideCursor();
  const allFive = await p.evaluate(() => { const g = {}; document.querySelectorAll('.qrm-bp input[type=radio]').forEach(i => { (g[i.name] = g[i.name] || []).push(i); }); const v = Object.values(g); return { groups: v.length, full: v.filter(a => a.some(i => i.checked && i.value === '5')).length }; });
  mark('stars_full', allFive); await aud('s8_bes_yildiz', ['.qrm-bp']); if (allFive.groups !== 5 || allFive.full !== 5) STOP('5 kriterin hepsi 5 yıldız değil: ' + JSON.stringify(allFive));
  await sleep(2600); mark('end');
} catch (e) { mark('HATA', { msg: String(e && e.message || e).slice(0, 500) }); console.error(e); }
if (cdp) await cdp.send('Page.stopScreencast').catch(() => {});
await sleep(300);
{ const pe = await p.evaluate(() => [performance.now(), window.__fabLog || []]).catch(() => [0, []]); markers.push({ name: 'fab_log', tEnd: now(), perfEnd: pe[0], log: pe[1] }); }
markers.push({ name: 'footer_guard', t: now(), minGap: await p.evaluate(() => +(sessionStorage.getItem('__rc_ft') || 1e9)).catch(() => null) });
fs.writeFileSync(outDir + '/audit.json', JSON.stringify({ AUD, FAIL }, null, 1)); console.log('FAIL', JSON.stringify(FAIL));
fs.writeFileSync(outDir + '/markers.json', JSON.stringify({ mode, REC0, B, markers, frames, writes, log }, null, 1));
console.log('writes', writes); await browser.close();
