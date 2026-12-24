// Yerleşim denetimi: 30 kare/sn'de DOM ölçümü. kullanım: node kontrol.mjs
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto(pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 'index.html')).href + '?render'); await p.waitForFunction(() => window.ready);
console.log(JSON.stringify(await p.evaluate(() => {
	const R = { telefonAlt: 0, telefonUst: 1e9, sohbetAlt: 0, sagMax: 0, solMin: 1e9, baslikUst: 1e9, baslikAlt: 0, enKucukYazi: {}, fontlar: new Set(), altiCizili: 0, tasan: new Set() };
	const vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility === 'visible' && getComputedStyle(e).display !== 'none';
	const texts = [...document.querySelectorAll('#stage *')].filter((e) => !e.closest('style') && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()));
	for (const e of texts) { const c = getComputedStyle(e); R.fontlar.add(c.fontFamily); if (c.textDecorationLine !== 'none') R.altiCizili++; const z = parseFloat(c.fontSize); if (z < 44) R.enKucukYazi[e.textContent.trim().slice(0, 30)] = z; }
	const q = (s) => document.querySelector(s), box = (s) => q(s).getBoundingClientRect();
	const log = [];
	for (let f = 0; f < Math.round(DURATION * FPS); f++) {
		seek(f / FPS);
		const h = box('h1'), rg = document.createRange(); rg.selectNodeContents(q('h1')); const tr = [...rg.getClientRects()];
		R.baslikUst = Math.min(R.baslikUst, h.top); R.baslikAlt = Math.max(R.baslikAlt, h.bottom); R.sagMax = Math.max(R.sagMax, ...tr.map((r) => r.right)); R.solMin = Math.min(R.solMin, ...tr.map((r) => r.left));
		if (vis(q('#phone'))) {
			const a = box('#phone'); R.telefonAlt = Math.max(R.telefonAlt, a.bottom); R.telefonUst = Math.min(R.telefonUst, a.top); R.sohbetAlt = Math.max(R.sohbetAlt, box('#chat').bottom); R.sagMax = Math.max(R.sagMax, a.right);
			document.querySelectorAll('.msg,.prod p,.sum p span,#phead,#ok p,.btn').forEach((e) => { if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') R.tasan.add(e.textContent); });
		}
		for (const e of [...document.querySelectorAll('.q')].filter(vis)) for (const c of e.querySelectorAll('text,.chk')) { const x = c.getBoundingClientRect(); if (vis(c) && x.left < 1000 && (f / FPS < 2.32 || f / FPS > 2.72 && f / FPS < 8.4 || f / FPS > 8.8)) R.isaretSag = Math.max(R.isaretSag || 0, x.right); }
		for (const s of ['#bubble span', '#wait b', '#wait circle']) if (vis(q(s))) { const g = document.createRange(); g.selectNodeContents(q(s)); const w = s.endsWith('circle') ? box(s) : g.getBoundingClientRect(); R.sagMax = Math.max(R.sagMax, w.right); }
		if (vis(q('#cta'))) R.sagMax = Math.max(R.sagMax, box('#url').right);
	}
	for (const s of ['.sum', '.btn', '#ok p', '#url', '#nt', '#lg img', '#phone', 'h1']) { seek(s === '.sum' || s === '.btn' ? 17.7 : s === '#ok p' || s === '#phone' ? 19 : 27); const r = box(s); log.push(`${s}: y ${Math.round(r.top)}–${Math.round(r.bottom)}, x ${Math.round(r.left)}–${Math.round(r.right)} (orta ${((r.left + r.right) / 2).toFixed(1)})`); }
	const pr = (s) => [...document.querySelectorAll(s)].map((e) => parseInt(e.textContent.match(/(\d+) ₺/)?.[1])); const n = pr('.sum p');
	return { ...R, fontlar: [...R.fontlar], tasan: [...R.tasan], olculer: log, toplam: `${n[0]}+${n[1]}=${n[0] + n[1]} (ekranda ${n[2]})` };
}), null, 1)); await b.close();
