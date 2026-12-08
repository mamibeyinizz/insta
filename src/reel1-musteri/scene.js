/* Reel 1 – katman sahnesi (deterministik: window.frame(t)). Kayıt videosu ffmpeg'de bu katmanın ALTINA, ekran deliğine yerleşir.
   window.TIMING render.mjs tarafından timing.json'dan enjekte edilir. */
const SX = 0, SY = 220, SW = 960, SH = 1260, SR = 0;          // v3: arayüz bandı
const GOLD = '#c9a84c', GOLD_L = '#e8c978', GREEN = '#0d2b22';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const eo = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

/* ---------- arka plan + delik (statik) ---------- */
function drawBg() { return;
  /* v2 telefon çerçevesi – v3'te kullanılmaz */
  const c = document.getElementById('bg').getContext('2d');
  let g = c.createRadialGradient(540, 760, 80, 540, 900, 1250); g.addColorStop(0, '#1a4a3a'); g.addColorStop(.45, '#0f3428'); g.addColorStop(1, '#04130d');
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  g = c.createRadialGradient(540, 840, 0, 540, 840, 560); g.addColorStop(0, 'rgba(201,168,76,.16)'); g.addColorStop(1, 'rgba(201,168,76,0)');
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  // ince altın çizgi deseni
  c.strokeStyle = 'rgba(201,168,76,.07)'; c.lineWidth = 2;
  for (let i = -20; i < 40; i++) { c.beginPath(); c.moveTo(i * 70, 0); c.lineTo(i * 70 + 1100, 1920); c.stroke(); }
  // telefon gölgesi
  c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 60; c.shadowOffsetY = 22; c.fillStyle = '#000'; rr(c, 105, 86, 870, 1344, 76); c.fill(); c.restore();
  c.save(); rr(c, 107, 88, 866, 1340, 74); c.clip(); c.clearRect(0, 0, 1080, 1920); c.restore();
  // telefon çerçevesi (delikli)
  const p = document.getElementById('phone').getContext('2d');
  const bz = p.createLinearGradient(0, 0, 870, 1344); bz.addColorStop(0, '#2b302d'); bz.addColorStop(.5, '#121513'); bz.addColorStop(1, '#262a27');
  p.fillStyle = bz; rr(p, 0, 0, 870, 1344, 76); p.fill();
  p.strokeStyle = 'rgba(201,168,76,.55)'; p.lineWidth = 3; rr(p, 1.5, 1.5, 867, 1341, 74.5); p.stroke();
  p.strokeStyle = 'rgba(255,255,255,.08)'; p.lineWidth = 2; rr(p, 8, 8, 854, 1328, 68); p.stroke();
  p.save(); rr(p, 14, 14, SW, SH, SR); p.clip(); p.clearRect(0, 0, 870, 1344); p.restore();
  // yan tuşlar
  p.fillStyle = '#1b1f1c';
}
/* ---------- sahne 1: QR okutma animasyonu (temsili, gerçek çekim yok) ---------- */
const QR = (() => { // 25x25 sözde QR deseni (sabit tohum) + bulucu kareler
  let s = 20261205; const r = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const N = 25, m = []; for (let y = 0; y < N; y++) { m.push([]); for (let x = 0; x < N; x++) m[y].push(r() > .52 ? 1 : 0); }
  const fp = (ox, oy) => { for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) { const X = ox + x, Y = oy + y; if (X < 0 || Y < 0 || X >= N || Y >= N) continue;
    const d = Math.max(Math.abs(x - 3), Math.abs(y - 3)); m[Y][X] = (d === 3 || d <= 1) && x >= 0 && y >= 0 && x < 7 && y < 7 ? 1 : 0; } };
  fp(0, 0); fp(N - 7, 0); fp(0, N - 7); return m; })();
function scene1(t) {
  const cv = document.getElementById('s1'), c = cv.getContext('2d'); const S = SW / 520, K = 2 * S; c.setTransform(K, 0, 0, K, 0, 0);
  const W = 520, H = SH / S; c.clearRect(0, 0, W, H);
  if (t > 4.6) { cv.style.opacity = 0; return; }
  cv.style.opacity = 1 - ss(4.2, 4.5, t);
  // kamera görüntüsü: masa yüzeyi (bulanık ahşap)
  const zoom = 1 + .1 * ss(.2, 1.6, t), sh = 6 * Math.sin(t * 2.1) * (1 - ss(1.2, 1.8, t));
  c.save(); c.translate(W / 2 + sh, H / 2); c.scale(zoom, zoom); c.translate(-W / 2, -H / 2);
  let g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3b2a1c'); g.addColorStop(.5, '#5a3f28'); g.addColorStop(1, '#2a1c11'); c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120);
  c.globalAlpha = .12; c.strokeStyle = '#1a0f07'; c.lineWidth = 9; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(-60, i * 50 - 40); c.bezierCurveTo(W * .3, i * 50 - 10, W * .6, i * 50 - 70, W + 60, i * 50 - 30); c.stroke(); } c.globalAlpha = 1;
  // masa kartı (stand)
  c.save(); c.translate(W / 2, H * .5); c.rotate(-0.05);
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 40; c.shadowOffsetY = 18; c.fillStyle = GREEN; rr(c, -175, -255, 350, 510, 26); c.fill(); c.shadowColor = 'transparent';
  c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, -163, -243, 326, 486, 18); c.stroke();
  c.fillStyle = GOLD_L; c.font = '700 22px Manrope'; c.textAlign = 'center'; c.fillText('MENÜ İÇİN OKUTUN', 0, -200);
  c.fillStyle = '#fff'; rr(c, -130, -170, 260, 260, 14); c.fill();
  const N = 25, cs = 236 / N; c.fillStyle = '#0d1a14'; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (QR[y][x]) c.fillRect(-118 + x * cs, -158 + y * cs, cs + .4, cs + .4);
  c.fillStyle = '#fff'; c.font = '800 34px Manrope'; c.fillText('Bahçe 6', 0, 150); c.fillStyle = 'rgba(239,230,204,.8)'; c.font = '500 20px Manrope'; c.fillText('QR Menu Official', 0, 190);
  c.restore(); c.restore();
  // kamera arayüzü
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, W, 92); c.fillRect(0, H - 170, W, 170);
  c.fillStyle = '#fff'; c.font = '700 20px Manrope'; c.textAlign = 'center'; c.fillText('FOTOĞRAF', W / 2, H - 120);
  c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(W / 2, H - 66, 34, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(W / 2, H - 66, 27, 0, 7); c.fill();
  // odak köşeleri
  const lock = ss(1.1, 1.7, t), bw = 330 - 50 * lock, cx = W / 2, cy = H * .5 - 40 * zoom;
  c.strokeStyle = lock > .99 ? GOLD_L : 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.lineCap = 'round';
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = cx + sx * bw / 2, y = cy + sy * bw / 2; c.beginPath(); c.moveTo(x, y - sy * 40); c.lineTo(x, y); c.lineTo(x - sx * 40, y); c.stroke(); }
  if (t > .5 && t < 2.1) { const u = ((t - .5) / .8) % 1, y = cy - bw / 2 + u * bw; const lg = c.createLinearGradient(0, y - 30, 0, y); lg.addColorStop(0, 'rgba(232,201,120,0)'); lg.addColorStop(1, 'rgba(232,201,120,.7)'); c.fillStyle = lg; c.fillRect(cx - bw / 2 + 10, y - 30, bw - 20, 30); }
  // bağlantı çipi
  const ch = eo((t - 1.9) / .35); if (t > 1.9) {
    const y = 110 - 60 * (1 - ch); c.globalAlpha = ch; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 18; c.fillStyle = 'rgba(250,248,240,.97)'; rr(c, 40, y, W - 80, 74, 37); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = GOLD; c.beginPath(); c.arc(84, y + 37, 20, 0, 7); c.fill(); c.fillStyle = GREEN; c.font = '800 20px Manrope'; c.fillText('QR', 84, y + 44);
    c.textAlign = 'left'; c.fillStyle = '#152019'; c.font = '700 22px Manrope'; c.fillText('plus.qrmenuofficial.com', 118, y + 33); c.fillStyle = '#5b6660'; c.font = '500 17px Manrope'; c.fillText('Menüyü aç', 118, y + 58); c.textAlign = 'center'; c.globalAlpha = 1;
    // dokunma
    if (t > 2.8) { const tp = ss(2.8, 3.1, t); const tx = W / 2, ty = y + 37; c.fillStyle = `rgba(255,255,255,${.6 * (1 - ss(3.2, 3.5, t))})`; c.beginPath(); c.arc(tx, ty, 16 - 3 * ss(3.1, 3.2, t), 0, 7); c.fill();
      if (t > 3.15) { const k = ss(3.15, 3.7, t); c.strokeStyle = `rgba(232,201,120,${1 - k})`; c.lineWidth = 4; c.beginPath(); c.arc(tx, ty, 16 + 40 * k, 0, 7); c.stroke(); } void tp; }
  }
  // açılış: siyaha
  const f = ss(3.6, 4.2, t); if (f > 0) { c.fillStyle = `rgba(10,10,10,${f})`; c.fillRect(0, 0, W, H); }
}
/* ---------- altyazı ---------- */
let CAPS = null;
function buildCaps() { return window.TIMING.caps; }
let curCap = -1, curSeg = -1;
function caption(t) {
  const el = document.getElementById('capin'), box = document.getElementById('cap'); const k = CAPS.findIndex(c => t >= c.show && t < c.hide);
  if (k !== curSeg) {
    const same = k >= 0 && curSeg >= 0 && CAPS[k].words === CAPS[curSeg].words;
    curSeg = k; el.parentElement.style.display = k < 0 ? 'none' : 'flex';
    if (k >= 0) { box.style.top = CAPS[k].y + 'px'; if (!same || !el.children.length) { el.innerHTML = CAPS[k].words.map(w => `<span>${w.w}</span>`).join(' '); const ln = Math.round(el.getBoundingClientRect().height / (56 * 1.2)); if (ln > 2) console.error('CAP_LINES', ln, CAPS[k].words.map(w => w.w).join(' ')); } }
    else el.innerHTML = '';
  }
  if (k < 0) return; const sp = el.children;
  CAPS[k].words.forEach((w, i) => { if (sp[i]) sp[i].className = t >= w.b ? 'p' : (t >= w.a - 0.04 ? 'on' : ''); });
}
function ringsAt(t) {
  const host = document.getElementById('rings'); const R = window.TIMING.rings || []; host.innerHTML = '';
  for (const r of R) { const u = (t - r.t) / 0.35; if (u < 0 || u >= 1) continue; const e = 1 - Math.pow(1 - u, 2); const d = 64 + 56 * e; const i = document.createElement('i');
    i.style.cssText = `left:${r.x - d / 2}px;top:${r.y - d / 2}px;width:${d}px;height:${d}px;opacity:${0.6 * (u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3)}`; host.appendChild(i); }
}
/* ---------- kare ---------- */
window.frame = function (t) {
  const T = window.TIMING, B = T.bounds;
  scene1(t);
  caption(t); ringsAt(t);
  { const g = T.tag; document.getElementById('tag').style.opacity = g && t >= g.on && t < g.off ? 1 : 0; }   // sohbet açıkken görünür, kapanınca aynı karede kalkar
  const endA = T.words.qrmenu - 0.4; document.getElementById('end').style.opacity = ss(endA, endA + .45, t);
  const intro = eo(t / .5); document.body.style.setProperty('--i', intro);
  return true;
};
(async () => {
  while (!window.TIMING) await new Promise(r => setTimeout(r, 20));
  await document.fonts.load('800 56px Manrope'); await document.fonts.load('500 20px Manrope'); await document.fonts.load('700 20px Manrope');
  await document.fonts.load('800 20px Manrope', 'ğşİı'); await new Promise(r => { const im = document.querySelector('#end img'); im.complete ? r() : im.onload = r; });
  drawBg(); CAPS = buildCaps(); window.ready = true;
})();
