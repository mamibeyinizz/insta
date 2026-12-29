/* seek(t): karenin tamamı zamandan hesaplanır, durum tutulmaz. Sahne zamanları varlik/ses.mp3'teki kelime başlarından. */
const W = 1080, H = 1920, SURE = 27, $ = id => document.getElementById(id);
const S = [0, 3.04, 6.68, 11.32, 14.84, 18.36, 21.0, SURE];                       // sahne = cümle başı
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mx = (a, b, x) => a + (b - a) * x;
const yum = x => x * x * (3 - 2 * x), cik = x => 1 - Math.pow(1 - x, 4), gir = x => x * x * x;
const ramp = x => x < .5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2;          // hız rampası: yavaş-çok hızlı-yavaş
const KALICI = new URLSearchParams(location.search).has('kalici');          // 2. sürüm: yıl ve konfeti yok, yılbaşı başlığı yok
const B0 = 91 / 30, B1 = B0 + 1;                                                   // patlama: tam 1 sn (30 kare)
const yay = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(9 * x);
const p = (t, a, d, e = cik) => e(cl((t - a) / d));
const lerpA = (a, b, k) => a.map((v, i) => mx(v, b[i], k));
let tohum = 7; const rnd = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;

const DUNYA = $('dunya'), YAZI = $('yazi');
const el = (ust, cls, html = '', css = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.cssText = css; ust.appendChild(e); return e; };
function set(e, o, x = 0, y = 0, s = 1, r = 0, ek = '') {
  if (o <= .001) { e.style.visibility = 'hidden'; return; }
  e.style.visibility = ''; e.style.opacity = cl(o); e.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${s}) ${ek}`;
}
function kutu(e, o, [x, y, w, h], r = 34) {                                       // kartın yeri ve boyu (morph)
  if (o <= .001) { e.style.visibility = 'hidden'; return; }
  Object.assign(e.style, { visibility: '', opacity: cl(o), transform: `translate(${x}px,${y}px)`, width: w + 'px', height: h + 'px', borderRadius: r + 'px' });
}
const gor = (e, o, dy = 0, s = 1) => { e.style.opacity = cl(o); e.style.visibility = o <= .001 ? 'hidden' : ''; e.style.transform = dy || s !== 1 ? `translateY(${dy}px) scale(${s})` : ''; };

const IK = {
  kilit: n => `<svg width="${n}" height="${n}" viewBox="0 0 24 24"><path class="kl" d="M8 11V7.5a4 4 0 0 1 8 0V11"/><rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor"/></svg>`,
  zil: n => `<svg width="${n}" height="${n}" viewBox="0 0 24 24"><path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 20a2.2 2.2 0 0 0 4 0"/></svg>`,
  ara: n => `<svg width="${n}" height="${n}" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>`,
  sepet: n => `<svg width="${n}" height="${n}" viewBox="0 0 24 24"><path d="M3 4h2.2l2.3 11h10.2l2.3-8H6.4"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="16.5" cy="19.5" r="1.4"/></svg>`,
  tik: n => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" style="stroke-width:3"><path d="M5 13l4.5 4.5L19 7"/></svg>`,
  gonder: n => `<svg width="${n}" height="${n}" viewBox="0 0 24 24"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg>`,
};
const qrSvg = (n, renk = '#111827') => { const m = QR.length; let d = ''; QR.forEach((r, y) => [...r].forEach((v, x) => { if (v === '1') d += `M${x} ${y}h1v1h-1z`; }));
  return `<svg class="qr" width="${n}" height="${n}" viewBox="0 0 ${m} ${m}" style="stroke:none"><path d="${d}" fill="${renk}"/></svg>`; };
const foto = (ad, ust = DUNYA) => { const i = new Image(); i.src = `varlik/foto/${ad}.jpg`; i.className = 'foto'; ust.appendChild(i); return i; };
const tl = v => '₺' + Math.round(v);

/* ---------- başlıklar (yakınlaşmaz, bulanmaz) ---------- */
const bas = (satirlar, a, b) => ({ e: el(YAZI, 'bas', satirlar.map(s => `<span>${s}</span>`).join('')), a, b });
const BAS = [
  { ...bas(['Yeniden baskı <b>yok</b>'], B0, S[2] - .2), anlik: true },
  bas(['Fiyat panelden.', '<b>QR aynı.</b>'], S[2], S[3] - .2),
  bas(['Masadan <b>sipariş.</b>'], S[3], S[4] - .2),
  bas(['Yanına <b>önerir.</b>'], S[4], S[5] - .2),
  bas(['Ne aradıklarını', '<b>görün.</b>'], S[5], S[6] - .2),
];
const cipPro = el(YAZI, 'cip', VERI.siparisPaketi + ' pakette', 'top:366px'), cipPlus = el(YAZI, 'cip', 'AI öneri: Plus pakette', 'top:366px');

/* ---------- 1 · uyarı ---------- */
const dur = el(YAZI, 'dur', 'DUR!'), durAlt = el(YAZI, 'alt', 'Yeni menü bastırmayın', 'top:584px;font-size:66px;line-height:84px;font-weight:800;letter-spacing:-1.5px');
const KG = [240, 712, 600, 700];
const kagit = el(DUNYA, 'k kagit', `<h3>MENÜ</h3><hr>` + [['Adana Kebap', 320], ['Kayseri Mantısı', 260], ['Limonata', 90], ['Künefe', 170]].map(([a, f], i) => `<p style="top:${214 + i * 108}px"><span>${a}</span><span>₺${f}</span></p>`).join(''), `width:${KG[2]}px;height:${KG[3]}px`);
kagit.dataset.ortu = '1';
const damga = el(DUNYA, 'k damga', 'BASMA'); damga.dataset.ortu = '1';

/* ---------- 2 · 2027 ve telefondaki menü ---------- */
const yil = el(YAZI, 'k yil', `<i>2</i><i>0</i><i>2</i><i><u>6<br>7</u></i>`);
const TEL = [270, 500, 540, 960];
const tel = el(DUNYA, 'k tel', '', `width:${TEL[2]}px;height:${TEL[3]}px`), telE = el(tel, 'ekran');
el(telE, '', 'Menü', 'left:0;right:0;top:40px;text-align:center;font-size:54px;font-weight:800');
el(telE, '', '', 'left:40px;right:40px;top:128px;height:4px;background:#C9A84C');
const telSatir = [['kayseri-mantisi', 'Kayseri Mantısı', 260], ['ev-yapimi-limonata', 'Limonata', 90], ['kunefe', 'Künefe', 170]].map(([f, a, y], i) => {
  const s = el(telE, '', '', `left:20px;top:${352 + i * 184}px;width:470px;height:164px;border-bottom:3px solid #e5e7eb`); const im = foto(f, s); im.style.cssText = 'left:14px;top:14px;width:132px;height:132px;border-radius:24px;box-shadow:none';
  el(s, '', a, 'position:absolute;left:170px;top:28px;font-size:42px;font-weight:700;letter-spacing:-1px'); el(s, '', tl(y), 'position:absolute;left:170px;top:86px;font-size:44px;font-weight:800'); return s; });

/* ---------- ortak kart: ürün → sipariş → yemek (fotoğraf hiç kaybolmaz) ---------- */
const ROW = [303, 670, 474, 164], EDIT = [140, 540, 800, 350], ORD = [140, 510, 800, 360], DISH = [330, 488, 420, 346];
const ana = el(DUNYA, 'k kart');
const icSatir = el(ana, 'ic', `<div style="left:170px;top:28px;font-size:42px;font-weight:700;letter-spacing:-1px">Adana Kebap</div><div style="left:170px;top:86px;font-size:44px;font-weight:800">₺${VERI.eski}</div>`);
const icEdit = el(ana, 'ic', `<div style="left:330px;top:30px;font-size:42px;font-weight:700;color:var(--muted)">Ürün düzenle</div><div style="left:330px;top:90px;font-size:60px;font-weight:800;letter-spacing:-1.5px">Adana Kebap</div>`);
const alan = el(icEdit, '', '', 'left:330px;top:182px;width:430px;height:136px;border:4px solid #e5e7eb;border-radius:24px;overflow:hidden');
const fEski = el(alan, '', tl(VERI.eski), 'position:absolute;left:30px;top:2px;font-size:96px;font-weight:800;line-height:124px');
const fYeni = el(alan, '', tl(VERI.yeni), 'position:absolute;left:30px;top:2px;font-size:96px;font-weight:800;line-height:124px');
const imlec = el(alan, '', '', 'position:absolute;top:24px;width:6px;height:82px;background:#C9A84C');
const etiket = icEdit.firstElementChild;
const icOrd = el(ana, 'ic', `<div style="left:280px;top:30px;font-size:42px;font-weight:700;color:var(--muted)">Masa 5</div><div style="left:280px;top:88px;font-size:56px;font-weight:800;letter-spacing:-1.5px">Adana Kebap</div><div style="left:280px;top:160px;font-size:56px;font-weight:800">${tl(VERI.yeni)}</div>`);
const siparisD = el(icOrd, 'dugme', '', 'left:40px;top:250px;width:720px;height:86px;font-size:48px');
const icDish = el(ana, 'ic', `<div style="left:0;right:0;top:272px;text-align:center;font-size:46px;font-weight:800;letter-spacing:-1px">Adana Kebap</div>`);
const anaFoto = foto('adana-kebap');

/* ---------- 3 · QR ---------- */
const QRK = [330, 940, 420, 500];
const qrK = el(DUNYA, 'k kart', '', `width:${QRK[2]}px;height:${QRK[3]}px`);
el(qrK, '', qrSvg(340), 'position:absolute;left:40px;top:36px');
el(qrK, '', 'Masadaki QR', 'position:absolute;left:0;right:0;top:404px;text-align:center;font-size:44px;line-height:60px;font-weight:800');
const kilit = el(DUNYA, 'k', IK.kilit(84), 'width:148px;height:148px;border-radius:99px;background:#C9A84C;color:#0D2B22;display:flex;align-items:center;justify-content:center;box-shadow:0 18px 40px #02100b80'); const kilitKol = kilit.querySelector('.kl');

/* ---------- 4 · sipariş ---------- */
const PT = [230, 920, 620, 500];
const ptel = el(DUNYA, 'k tel', '', `width:${PT[2]}px;height:${PT[3]}px`), ptE = el(ptel, 'ekran');
el(ptE, '', 'Servis Paneli', 'left:40px;top:40px;font-size:48px;font-weight:800;color:#0D2B22');
const zil = el(ptE, '', IK.zil(72), 'right:34px;top:30px;color:#0D2B22');
const satir = (ust, masa, urun, hap, css) => el(ust, 'satir', `<div style="left:28px;top:8px;font-size:42px;font-weight:800">${masa}</div><div style="left:28px;top:66px;font-size:42px;font-weight:600;color:var(--muted)">${urun}</div><div style="right:20px;top:8px;font-size:42px;font-weight:800;color:#84691d">${hap}</div>`, css);
const yeniS = satir(ptE, 'Masa 5', '1× Adana Kebap', 'Yeni', 'position:absolute;left:68px;top:136px');
const eskiS = satir(ptE, 'Masa 2', '2× Limonata', 'Hazır', 'position:absolute;left:68px;top:136px');
const yeniHap = yeniS.lastElementChild;
const ucan = el(DUNYA, 'k kart', '', 'width:150px;height:150px;border:8px solid #C9A84C;border-radius:40px'); ucan.dataset.ucan = '1';
const ucanF = foto('adana-kebap', ucan); ucanF.style.cssText = 'left:0;top:0;width:134px;height:134px;border-radius:0;box-shadow:none';
const dalga = el(DUNYA, 'k', '', 'width:120px;height:120px;border-radius:99px;border:8px solid #0D2B22');
const parmak = el(DUNYA, 'k', `<svg width="190" height="250" viewBox="0 0 76 100" style="stroke:#0D2B22;stroke-width:3;fill:#F4F1E8"><path d="M24 8c0-8 13-8 13 0v34c2-6 12-5 12 2 2-5 11-4 11 3 3-4 11-2 11 5v18c0 17-11 28-27 28-14 0-20-7-27-19L6 62c-4-7 5-13 11-6l7 9z"/></svg>`, 'filter:drop-shadow(0 16px 20px #0006)');

parmak.dataset.ucan = '1';

/* ---------- 5 · öneri ve sepet ---------- */
const soz = el(DUNYA, 'k kart', `<div class="ic"><div style="left:44px;top:14px;font-size:42px;font-weight:800;color:#84691d">Menü Asistanı</div><div style="left:44px;top:66px;font-size:46px;font-weight:700;letter-spacing:-.8px">Yanında limonata ve</div><div style="left:44px;top:122px;font-size:46px;font-weight:700;letter-spacing:-.8px">künefe ister misiniz?</div></div>`, 'width:640px;height:194px');
const yanK = [['ev-yapimi-limonata', 'Limonata', VERI.limonata], ['kunefe', 'Künefe', VERI.kunefe]].map(([f, a, y]) => {
  const e = el(DUNYA, 'k kart', `<div class="ic"><div style="left:0;right:0;top:152px;text-align:center;font-size:44px;font-weight:800">${a} · ${tl(y)}</div></div>`, 'width:370px;height:218px'); const im = foto(f, e); im.style.cssText = 'left:12px;top:12px;width:346px;height:134px;border-radius:24px;box-shadow:none'; return e; });
const SEPET = [140, 1300, 800, 164], ARAMA = [140, 510, 800, 140];
const bar = el(DUNYA, 'k kart');
const icBar = el(bar, 'ic', `<div style="left:40px;top:44px;color:#0D2B22">${IK.sepet(76)}</div>`);
const barF = ['adana-kebap', 'ev-yapimi-limonata', 'kunefe'].map((f, i) => { const im = foto(f, icBar); im.style.cssText = `position:absolute;left:${150 + i * 112}px;top:32px;width:100px;height:100px;border-radius:22px;box-shadow:none`; return im; });
const toplam = el(icBar, '', '', 'right:44px;top:30px;font-size:84px;font-weight:800;letter-spacing:-2px;font-variant-numeric:tabular-nums');

/* ---------- 6 · arama ve panel ---------- */
const icAra = el(bar, 'ic', `<div style="left:40px;top:34px;color:#84691d">${IK.ara(72)}</div>`);
const yazilan = el(icAra, '', '', 'left:144px;top:30px;font-size:62px;font-weight:700;letter-spacing:-1px');
const yok = el(DUNYA, 'k kart'), icYok = el(yok, 'ic', `<div style="left:0;right:0;top:56px;text-align:center;font-size:76px;font-weight:800;color:#b3261e">Sonuç yok</div><div style="left:0;right:0;top:166px;text-align:center;font-size:42px;font-weight:600;color:var(--muted)">Menüde eşleşen ürün bulunamadı</div>`);
const icPan = el(yok, 'ic', `<div style="left:44px;top:42px;font-size:54px;font-weight:800;letter-spacing:-1.5px">Aranıp bulunamayan</div>`);
const veriCip = el(icPan, '', 'Örnek veri', 'left:44px;top:126px;font-size:42px;font-weight:700;color:#84691d;background:#f8f4e9;border-radius:99px;padding:2px 24px 6px');
const panS = VERI.aramalar.map(([a, n], i) => { const s = el(icPan, '', `<div style="position:absolute;left:0;top:0;font-size:50px;font-weight:700">${a}</div><div class="n" style="position:absolute;right:0;top:0;font-size:56px;font-weight:800"></div><div style="position:absolute;left:0;right:0;top:80px;height:22px;border-radius:20px;background:#eef0f2"><i style="display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,#C9A84C,#f0d084)"></i></div>`, `left:44px;top:${232 + i * 160}px;width:712px;height:110px`); return { s, n, sy: s.querySelector('.n'), c: s.querySelector('i') }; });

/* ---------- 7 · kapanış ---------- */
const logo = el(YAZI, 'k', '<img class="logo" src="varlik/logo-white.svg" alt="">');
const son = el(YAZI, 'son', (KALICI ? ['Menüyü yeniden', 'basmayın,', '<b>QR menüye geçin</b>'] : ['Yeni yıla yeni', 'menüyle değil,', '<b>QR menüyle</b>', '<b>girin</b>']).map(s => `<span>${s}</span>`).join(''), KALICI ? 'top:596px' : '');
const btn = el(YAZI, 'k dugme', 'DM’den DEMO yazın', 'width:760px;height:138px;font-size:62px;letter-spacing:-1px;box-shadow:0 26px 60px #02100b99');
const kutuM = el(DUNYA, 'k kart mesaj'), icM = el(kutuM, 'ic', '');
const mYaz = el(icM, '', '', 'left:54px;top:28px;font-size:66px;font-weight:800;letter-spacing:4px');
const mIpucu = el(icM, '', 'Mesaj yazın', 'left:54px;top:36px;font-size:50px;font-weight:600;color:var(--muted)');
const mImlec = el(icM, '', '', 'top:36px;width:6px;height:70px;background:#C9A84C');
const mGonder = el(icM, '', IK.gonder(62), 'right:20px;top:18px;width:108px;height:108px;border-radius:99px;display:flex;align-items:center;justify-content:center');

/* ---------- parçacıklar (yazının arkasında) ---------- */
const AR = $('arka').getContext('2d'), TZ = $('toz').getContext('2d');
const ALTIN = ['#f0d084', '#C9A84C', '#ffe9ad', '#a9862f'];
const TOZ = []; for (let gy = 0; gy < 38; gy++) for (let gx = 0; gx < 32; gx++) {
  const x = KG[0] + (gx + rnd() * .8) * KG[2] / 32, y = KG[1] + (gy + rnd() * .8) * KG[3] / 38;
  const kenar = rnd() < .55; let tx = TEL[0] + rnd() * TEL[2], ty = TEL[1] + rnd() * TEL[3];
  if (kenar) { if (rnd() < .64) tx = TEL[0] + (rnd() < .5 ? 8 : TEL[2] - 8); else ty = TEL[1] + (rnd() < .5 ? 8 : TEL[3] - 8); }
  TOZ.push({ x, y, tx, ty, vx: (x - 540) * (.5 + rnd()) + (rnd() - .5) * 260, vy: (y - 1060) * (.35 + rnd() * .6) - rnd() * 240, g: rnd() * .12, b: 6 + rnd() * 12, c: ALTIN[rnd() * 4 | 0], f: rnd() * 6.28 }); }
const KONF = Array.from({ length: 170 }, () => ({ x: 540 + (rnd() - .5) * 200, y: 900, vx: (rnd() - .5) * 1500, vy: -500 - rnd() * 1300, w: 14 + rnd() * 16, h: 8 + rnd() * 10, s: 4 + rnd() * 12, f: rnd() * 6, c: ['#f0d084', '#C9A84C', '#F4F1E8', '#2f8f63', '#63c795'][rnd() * 5 | 0] }));
const FIS = [[260, 620, B0 - .06], [830, 520, B0 + .14], [540, 1180, B0 + .32], [220, 1330, B0 + .48], [860, 1150, B0 + .6]].map(([x, y, a], i) => ({ x, y, a, c: i % 2 ? '#F4F1E8' : '#f0d084', n: Array.from({ length: 46 }, (_, j) => ({ u: j / 46 * 6.283 + rnd() * .1, v: 260 + rnd() * 240 })) }));
const KAR = Array.from({ length: 130 }, () => ({ x: rnd() * W, y: rnd() * H, v: 60 + rnd() * 130, r: 2 + rnd() * 6, f: rnd() * 6.28, o: .25 + rnd() * .55 }));

function parcacik(t) {
  AR.clearRect(0, 0, W, H); TZ.clearRect(0, 0, W, H);
  if (!KALICI && t >= B0 && t < B1) {
    const son2 = 1 - p(t, B1 - .18, .18, yum);
    for (const f of FIS) { const u = t - f.a; if (u < 0 || u > .9) continue; const a = (1 - u / .9) * son2;
      for (const n of f.n) { const r = n.v * (1 - Math.exp(-4 * u)) / 2.2, x = f.x + Math.cos(n.u) * r, y = f.y + Math.sin(n.u) * r + 140 * u * u;
        AR.strokeStyle = f.c; AR.globalAlpha = a; AR.lineWidth = 5; AR.beginPath(); AR.moveTo(x, y); AR.lineTo(x - Math.cos(n.u) * 34 * (1 - u), y - Math.sin(n.u) * 34 * (1 - u)); AR.stroke(); } }
    const u = t - (B0 - .04);
    if (u > 0) for (const k of KONF) { const d = (1 - Math.exp(-2.2 * u)) / 2.2, x = k.x + k.vx * d, y = k.y + k.vy * d + 620 * u * u;
      AR.save(); AR.globalAlpha = son2; AR.translate(x, y); AR.rotate(k.f + u * k.s); AR.fillStyle = k.c; AR.fillRect(-k.w / 2, -k.h / 2 * Math.abs(Math.cos(u * k.s + k.f)), k.w, k.h * Math.abs(Math.cos(u * k.s + k.f)) + 2); AR.restore(); }
  }
  if (t > 2.86 && t < 4.75) {
    const u = t - 2.86;
    for (const z of TOZ) { const d = (1 - Math.exp(-3 * u)) / 3, sac = KALICI ? 1.9 : 1, ax = z.x + z.vx * d * sac, ay = z.y + z.vy * d * sac + 90 * u * u;   // kalıcı sürümde patlama yalnız bunlar: daha geniş saçılır
      const k = ramp(cl((t - 3.82 - z.g) / .68)), x = mx(ax, z.tx, k) + Math.sin(u * 5 + z.f) * 10 * (1 - k), y = mx(ay, z.ty, k);
      TZ.globalAlpha = p(t, 2.86, .1) * (1 - p(t, 4.34, .26, yum)) * (1 - (KALICI ? 0 : .45) * p(t, 3.3, .3) * (1 - k)); TZ.fillStyle = z.c; const b = z.b * (1 - .35 * k); TZ.fillRect(x - b / 2, y - b / 2, b, b); }
  }
  if (t > S[6] - .25) {                                                            // kar: giderek yavaşlar
    const u = t - (S[6] - .25), yol = .28 * u + .72 * 1.7 * (1 - Math.exp(-u / 1.7)), a = p(t, S[6] - .25, .5);
    for (const k of KAR) { const y = (k.y + k.v * yol * 2.2) % H, x = k.x + Math.sin(yol * 1.6 + k.f) * 26;
      AR.globalAlpha = a * k.o; AR.fillStyle = k.r > 5.5 ? '#f0d084' : '#C9A84C'; AR.beginPath(); AR.arc(x, y, k.r, 0, 6.29); AR.fill(); }
  }
  AR.globalAlpha = TZ.globalAlpha = 1;
}

/* ---------- kare ---------- */
const gecis = (t, i) => p(t, S[i] - .22, .3, ramp);                                  // 0,3 sn morph penceresi
const cikan = (t, i) => 1 - p(t, S[i] - .21, .1, yum), gelen = (t, i) => p(t, S[i] - .11, .12, yum);
window.seek = function (t) {
  t = cl(t, 0, SURE - 1e-3);
  parcacik(t);

  /* zemin: siyah-kırmızı → marka yeşili */
  $('yesil').style.opacity = p(t, 2.9, .45, yum);
  const vurus = a => t < a ? 0 : Math.exp(-(t - a) * 4.2) * p(t, a, .06);
  $('kirmizi').style.opacity = (cl(.22 + vurus(-.05) * .8 + vurus(.82) + vurus(2.08) * .7)) * (1 - p(t, 2.9, .35, yum));
  const supurler = [1.3, 4.6, 7.9, 10.3, 13.3, 16.9, 19.8, 22.4, 25.2];
  const sp = supurler.find(a => t >= a && t < a + .9);
  $('supur').style.opacity = sp === undefined ? 0 : 1;
  if (sp !== undefined) $('supur').style.transform = `translateX(${mx(-900, 900, yum((t - sp) / .9))}px)`;

  /* yavaş kamera yaklaşması + vurgu anında kısa itiş */
  const si = S.findIndex((a, i) => t >= a - .22 && t < S[i + 1] - .22), k = Math.max(0, si), ilk = k ? S[k] - .22 : 0;
  const zoom = .962 + .033 * cl((t - ilk) / (S[k + 1] - ilk)) + .005 * [8.45, 12.8, 17.0].reduce((s, a) => s + (t > a ? Math.exp(-(t - a) * 7) * p(t, a, .08) : 0), 0);
  const sars = t > 2.1 && t < 2.6 ? Math.exp(-(t - 2.1) * 9) : 0;
  DUNYA.style.transformOrigin = '540px 960px';
  DUNYA.style.transform = `translate(${Math.sin(t * 93) * 30 * sars}px,${Math.cos(t * 117) * 22 * sars}px) scale(${zoom})`;

  /* 1 */
  const s1 = 1 - p(t, 2.8, .16, yum);
  set(dur, s1, Math.sin(t * 93) * 14 * sars, Math.cos(t * 117) * 10 * sars, 1 + .06 * vurus(.82) + .05 * vurus(-.02));
  set(durAlt, s1, 0, 0, 1 + .09 * (t > 1.3 ? Math.exp(-(t - 1.3) * 5) * p(t, 1.3, .12) : 0));
  set(kagit, 1 - p(t, 2.84, .16, yum), KG[0], KG[1] + Math.sin(t * 2.1) * 8, 1 + .03 * p(t, 1.0, 1.0, yum), -3 + 1.6 * p(t, .8, 1.2, yum), 'rotateX(7deg)');
  const dk = p(t, 1.92, .18, gir);
  damga.style.marginLeft = '-' + damga.offsetWidth / 2 + 'px';
  set(damga, p(t, 1.92, .07) * (1 - p(t, 2.84, .16, yum)), 540, 985, mx(1.3, 1, dk), mx(-28, -13, dk));

  /* 2 */
  set(yil, !KALICI && t >= B0 ? 1 - p(t, B1 - .12, .12, yum) : 0, 140, 730, mx(.7, 1, yay((t - B0) / .5)));
  yil.querySelector('u').style.transform = `translateY(${-320 * p(t, 3.4, .36, ramp)}px)`;
  const telA = p(t, 4.32, .34, yum), telC = gecis(t, 2);
  set(tel, telA * cikan(t, 2), TEL[0], TEL[1] + 700 * telC, mx(.99, 1, telA) + .012 * p(t, 4.7, 1.7, yum), 0, `rotateY(${mx(-16, -4, p(t, 4.32, 1.6))}deg)`);
  const sira = [5.15, 5.7, 6.15];
  telSatir.forEach((e, i) => { e.style.background = t > sira[i] - .02 && t < sira[i] + .4 ? '#f5ecd2' : ''; });
  telE.querySelectorAll('img.foto').forEach((im, i) => im.style.transform = `scale(${1 + .1 * (t > sira[i] ? Math.exp(-(t - sira[i]) * 5) * p(t, sira[i], .1) : 0)})`);

  /* ortak kart */
  const g3 = gecis(t, 2), g4 = gecis(t, 3), g5 = gecis(t, 4), g6 = gecis(t, 5);
  const anaR = g5 > 0 ? lerpA(ORD, DISH, g5) : g4 > 0 ? lerpA(EDIT, ORD, g4) : lerpA(ROW, EDIT, g3);
  const anaO = telA * (1 - p(t, S[5] - .22, .18, yum));
  const egim = g3 < 1 ? mx(-4, 0, g3) : 3.2 * Math.sin(t * .9) * (1 - g6);
  kutu(ana, anaO, anaR); ana.style.transform += ` rotateY(${egim}deg)`;
  const fr = g6 > 0 ? lerpA([346, 504, 388, 250], [190, 540, 80, 80], g6)
    : g5 > 0 ? lerpA([180, 550, 210, 210], [346, 504, 388, 250], g5)
      : g4 > 0 ? lerpA([165, 570, 280, 280], [180, 550, 210, 210], g4)
        : lerpA([ROW[0] + 14, ROW[1] + 16, 132, 132], [165, 570, 280, 280], g3);
  Object.assign(anaFoto.style, { left: fr[0] + 'px', top: fr[1] + 'px', width: fr[2] + 'px', height: fr[3] + 'px', borderRadius: '28px' });
  gor(anaFoto, telA * (1 - p(t, S[5] - .18, .12)));
  gor(icSatir, cikan(t, 2)); gor(icEdit, gelen(t, 2) * cikan(t, 3)); gor(icOrd, gelen(t, 3) * cikan(t, 4)); gor(icDish, gelen(t, 4) * cikan(t, 5));

  /* 3 · fiyat */
  const fk = p(t, 8.3, .34, ramp);
  fEski.style.transform = `translateY(${-132 * fk}px)`; fYeni.style.transform = `translateY(${132 * (1 - fk)}px)`;
  const sec = p(t, 7.6, .2) * (1 - p(t, 9.3, .3));
  alan.style.borderColor = sec > .5 ? '#C9A84C' : '#e5e7eb'; alan.style.background = `rgba(240,208,132,${.34 * (t > 8.45 ? Math.exp(-(t - 8.45) * 3) : 0)})`;
  imlec.style.left = '260px'; imlec.style.opacity = t > 7.6 && t < 8.25 && (t * 2.6 % 1) < .6 ? 1 : 0;
  etiket.innerHTML = t < 8.95 ? 'Ürün düzenle' : '<span style="display:flex;align-items:center;gap:10px;color:#147d3b">' + IK.tik(40) + 'Kaydedildi</span>';
  const qa = p(t, S[2] - .06, .34), qg = p(t, S[3] - .22, .3, ramp);
  set(qrK, qa * (1 - p(t, S[3] - .22, .11, yum)), QRK[0], QRK[1] + 260 * (1 - qa) + 120 * qg, (1 + .045 * (t > 10.3 ? Math.exp(-(t - 10.3) * 3) * p(t, 10.3, .15) : 0)) * 1, 0, `rotateY(${3 * Math.sin(t * .9)}deg)`);
  const kk = p(t, 9.5, .2);
  set(kilit, p(t, 7.1, .2) * cikan(t, 3), 666, 876, mx(.5, 1, yay((t - 7.1) / .5)) * (1 + .22 * (t > 9.7 ? Math.exp(-(t - 9.7) * 6) * p(t, 9.7, .08) : 0)));
  kilitKol.style.transform = `translateY(${-3 * (1 - p(t, 9.55, .16, gir))}px)`; kilit.style.background = kk > .5 ? '#C9A84C' : '#F4F1E8';

  /* 4 · sipariş */
  const ga = p(t, S[3] - .1, .34), gc = gecis(t, 4);
  set(ptel, ga * (1 - p(t, S[4] - .24, .14, yum)), PT[0], PT[1] + 420 * (1 - ga) + 600 * gc - 24 * p(t, 13.45, .3, ramp), 1 + .06 * p(t, 13.45, .3, ramp), 0, 'rotateX(5deg)');
  const bas2 = 11.95;
  siparisD.innerHTML = t < bas2 + .1 ? 'Sipariş ver' : IK.tik(48) + 'Sipariş gönderildi';
  siparisD.style.transform = `scale(${1 - .07 * (t > bas2 ? Math.exp(-Math.abs(t - bas2 - .06) * 16) : 0)})`;
  const pa = p(t, 11.4, .48, ramp), pc = p(t, 12.12, .3, yum);
  set(parmak, p(t, 11.4, .12) * (1 - p(t, 12.2, .18)), mx(900, 646, pa) + 90 * pc, mx(1180, 806, pa) + 130 * pc + (t > bas2 ? 14 * Math.exp(-Math.abs(t - bas2) * 14) : 0), 1, -18);
  const du = cl((t - bas2) / .45);
  set(dalga, t > bas2 && du < 1 ? (1 - du) * .7 : 0, 620, 743, .4 + du * 2);
  const uk = p(t, 12.22, .52, ramp);
  set(ucan, t > 12.22 ? 1 - p(t, 12.66, .08) : 0, mx(560, 340, uk) + Math.sin(uk * Math.PI) * 170, mx(740, 1050, uk), mx(.7, 1, Math.sin(uk * Math.PI * .5)), Math.sin(uk * Math.PI) * 12);
  const in_ = p(t, 12.52, .24, ramp);
  eskiS.style.transform = `translateY(${152 * in_}px)`;
  set(yeniS, t > 12.72 ? p(t, 12.72, .08) : 0, 0, 0, mx(1.12, 1, yay((t - 12.74) / .55)));
  yeniS.style.background = t < 13.45 ? '#fdf3d6' : '#e2f4e9'; yeniS.style.borderColor = t < 13.45 ? '#C9A84C' : '#63c795';
  yeniHap.textContent = t < 13.45 ? 'Yeni' : 'Alındı'; yeniHap.style.color = t < 13.45 ? '#84691d' : '#147d3b';
  const zu = t - 12.82;
  zil.style.transformOrigin = '50% 10%'; zil.style.transform = zu > 0 && zu < 1.1 ? `rotate(${Math.sin(zu * 34) * 24 * (1 - zu / 1.1)}deg) scale(${1 + .25 * Math.exp(-zu * 4)})` : '';
  zil.style.color = zu > 0 && zu < 1.1 ? '#C9A84C' : '#0D2B22';

  /* 5 · öneri */
  const so = yay((t - 15.0) / .55);
  set(soz, p(t, 15.0, .16) * cikan(t, 5), 220, mx(880, 852, so), mx(.85, 1, so));
  const U = [[S[4] - .02, 16.22, -520, 150], [15.3, 16.72, 1180, 560]];
  yanK.forEach((e, i) => { const [a, ucu, x0, x1] = U[i], gk = p(t, a, .42, ramp), f = p(t, ucu, .4, ramp);
    set(e, t > a && f < 1 ? 1 - p(t, ucu + .32, .08) : 0, mx(mx(x0, x1, gk), 250 + i * 112 - 135, f), mx(1062, 1272, f) - 70 * Math.sin(f * Math.PI), mx(1, .28, f), mx((i ? 9 : -9) * (1 - gk), 0, f)); gor(e.querySelector('.ic').firstElementChild, p(t, a + .24, .16) * (1 - p(t, ucu, .08)));
    const zem = 1 - p(t, ucu, .1); e.style.background = `rgba(255,255,255,${zem})`; e.style.boxShadow = zem < 1 ? 'none' : ''; });
  const sepA = p(t, S[4] - .09, .34);
  const barR = g6 > 0 ? lerpA(SEPET, ARAMA, g6) : SEPET;
  gor(toplam, p(t, S[4] + .14, .14)); kutu(bar, sepA * (1 - p(t, 19.62, .2, yum)), [barR[0], barR[1] + 300 * (1 - sepA), barR[2], barR[3]], 46);
  gor(icBar, cikan(t, 5)); gor(icAra, gelen(t, 5));
  gor(barF[0], t > S[4] + .2 ? 1 : 0, 0, t > S[4] + .2 ? yay((t - S[4] - .2) / .5) : 0);
  [16.62, 17.12].forEach((a, i) => gor(barF[i + 1], t > a - .02 ? 1 : 0, 0, mx(.4, 1, yay((t - a) / .45))));
  const top_ = VERI.yeni + VERI.limonata * p(t, 16.6, .32, yum) + VERI.kunefe * p(t, 17.1, .42, yum);
  toplam.textContent = tl(top_); toplam.style.color = (t > 16.6 && t < 17.9) ? '#147d3b' : '#111827';
  toplam.style.transform = `scale(${1 + .16 * (t > 17.5 ? Math.exp(-(t - 17.5) * 5) * p(t, 17.5, .1) : 0)})`; toplam.style.transformOrigin = '100% 50%';

  /* 6 · arama */
  const q = 'vegan burger', n = Math.floor(cl((t - 18.4) / .66) * q.length + 1e-6);
  yazilan.innerHTML = q.slice(0, n) + `<span style="display:inline-block;width:6px;height:62px;margin-left:6px;vertical-align:-10px;background:#C9A84C;opacity:${t < 19.1 || (t * 2.4 % 1) < .55 ? 1 : 0}"></span>`;
  const ya = yay((t - 19.1) / .45), pm = p(t, 19.6, .3, ramp), s7 = gecis(t, 6);
  const PAN = [140, 510, 800, 720], SON = [140, 510, 800, 280], MSG = [140, 1224, 800, 144];
  const yr = s7 > 0 ? lerpA(PAN, MSG, s7) : lerpA([140, 690, 800, 280], PAN, pm);
  kutu(yok, p(t, 19.1, .14) * (t < S[6] - .08 ? 1 : 0), [yr[0], yr[1] + (1 - ya) * 40 * (1 - pm), yr[2], yr[3]], mx(34, 72, s7));
  gor(icYok, 1 - p(t, 19.6, .12)); gor(icPan, p(t, 19.72, .16) * cikan(t, 6));
  panS.forEach((s, i) => { const a = p(t, 19.82 + i * .12, .4); gor(s.s, a, 30 * (1 - a)); s.c.style.width = (s.n / VERI.aramalar[0][1] * 100 * p(t, 19.9 + i * .12, .5)) + '%'; s.sy.textContent = Math.round(s.n * p(t, 19.9 + i * .12, .5)); });
  panS[0].s.style.filter = t > 20.3 ? 'drop-shadow(0 0 18px #f0d084)' : '';

  /* başlıklar */
  BAS.forEach(b => { const a = b.anlik ? +(t >= b.a) : p(t, b.a - .08, .2), c = p(t, b.b, .12, yum); set(b.e, a * (1 - c), 0, 46 * (1 - a) - 40 * c, b.anlik ? 1 + .08 * (1 - p(t, b.a, .35)) : 1); });
  for (const [e, a, i] of [[cipPro, 11.5, 4], [cipPlus, 15.1, 5]]) { const y = yay((t - a) / .5); e.style.opacity = cl(p(t, a, .18) * cikan(t, i)); e.style.visibility = +e.style.opacity > .001 ? '' : 'hidden'; e.style.transform = `translateX(-50%) scale(${mx(.7, 1, y)})`; }

  /* 7 */
  const la = p(t, S[6] - .06, .36);
  set(logo, la, 210, 262 + 40 * (1 - la), 1);
  [...son.children].forEach((s, i) => { const a = p(t, S[6] + .06 + i * .13, .34); gor(s, a, 40 * (1 - a)); });
  son.style.visibility = t > S[6] - .06 ? '' : 'hidden';
  const bk = yay((t - 22.36) / .6);
  set(btn, p(t, 22.36, .18), 160, 990, mx(.6, 1, bk) * (1 + .035 * [23.95].reduce((s, a) => s + (t > a && t < a + .5 ? Math.sin((t - a) / .5 * Math.PI) : 0), 0)));
  kutu(kutuM, t >= S[6] - .08 ? 1 : 0, yr, 72);
  gor(icM, gelen(t, 6));
  const harf = t < 23.28 ? 0 : 1 + Math.min(3, Math.floor((t - 23.28) / .19));
  mYaz.textContent = 'DEMO'.slice(0, harf); mIpucu.style.visibility = harf ? 'hidden' : '';
  mImlec.style.left = (harf ? 54 + mYaz.offsetWidth + 8 : 44) + 'px'; mImlec.style.opacity = t < 24.1 && ((t * 2.4 % 1) < .55 || (harf > 0 && harf < 4)) ? 1 : 0;
  mGonder.style.background = harf === 4 ? '#C9A84C' : '#eef0f2'; mGonder.style.color = harf === 4 ? '#0D2B22' : '#5d6470';
  mGonder.style.transform = `scale(${1 + .18 * (t > 24.05 ? Math.exp(-(t - 24.05) * 6) * p(t, 24.05, .08) : 0)})`;
};
window.ready = false;
Promise.all([...document.images].map(i => i.decode()).concat(document.fonts.load('800 40px Manrope', 'ığşİ₺'), document.fonts.load('600 40px Manrope', 'ığşİ₺'))).then(() => document.fonts.ready).then(() => {
  seek(0); window.ready = true;
  if (!location.search.includes('render')) { const b = performance.now(), f = n => { seek((n - b) / 1000 % SURE); requestAnimationFrame(f); }; requestAnimationFrame(f); }
}).catch(e => { window.hata = String(e); });
