# Reel 1 v2 – tek oturum kaydını (1170x1830 kareler) sahne sürelerine oturtur, punch-in zoom uygular, 842x1316 ekran videosu üretir.
# kullanım: python3 build_v2.py <kayıtDizini> <timing.json> <çıktıDizini> [--dry]
#  - çapalar: (ses sn, işaretçi[, ofset]) ; kayıt zamanı ve ses zamanı ikisi de monoton artmalı
#  - DROPS: kayıttan atılan aralıklar (yükleme beklemesi / geri kaydırma); 0.25 sn çapraz geçişle birleştirilir
#  - kaynak zamanı (kare başına) monoton artmıyorsa DERLEME DURUR
import json, sys, os, bisect, subprocess, math
from PIL import Image
rec, tim, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
M = json.load(open(rec + '/markers.json')); T = json.load(open(tim)); B = T['bounds']; W = T['words']; C = T['chunks']
FPS = 30; OW, OH = 842, 1316; XF = 0.25
mk_all = {}
for m in M['markers']: mk_all.setdefault(m['name'], m)
def mk(n, off=0.0):
    if n not in mk_all: raise SystemExit('işaretçi yok: ' + n)
    return mk_all[n]['t'] + off
def mx(n): return mk_all[n]
def has_mk(n): return n in mk_all
if any(m['name'] == 'HATA' and 'DRY_SONU' not in m.get('msg', '') for m in M['markers']): raise SystemExit('kayıtta HATA var')
END_A = W['qrmenu'] - 0.4
_fg = [m for m in M['markers'] if m['name'] == 'footer_guard']
if not _fg or _fg[0].get('minGap') is None or _fg[0]['minGap'] <= 40: raise SystemExit('DUR: footer / işletme e-postası görünüm alanına yaklaştı: %s' % (_fg[0].get('minGap') if _fg else 'ölçüm yok'))
print('footer koruması: e-posta/footer görünüm alanının en az %.0f px altında kaldı' % _fg[0]['minGap'])

CFG = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'v2_plan.json')))
A = [(a, n, o) for a, n, o in CFG['anchors']]
DROPS = [(mk(a, ao), mk(b, bo)) for a, ao, b, bo in CFG['drops'] if has_mk(a) and has_mk(b)]
DROPS = [d for d in DROPS if d[1] - d[0] >= 0.3]
def ensure_mono(xs, what):
    for i in range(1, len(xs)):
        if xs[i] < xs[i - 1] - 1e-9: raise SystemExit('DERLEME DURDU: %s monoton değil (%d: %.3f -> %.3f)' % (what, i, xs[i - 1], xs[i]))
anchors = sorted([(a, mk(n, o), n) for a, n, o in A])
ensure_mono([x[0] for x in anchors], 'ses çapaları'); ensure_mono([x[1] for x in anchors], 'kayıt çapaları (çapa sırası kayıt zamanıyla uyuşmuyor)')
DROPS.sort(); 
for i in range(1, len(DROPS)):
    if DROPS[i][0] < DROPS[i - 1][1]: raise SystemExit('atılan aralıklar çakışıyor')
def comp(r):  # kayıt zamanı -> sıkıştırılmış zaman (atılan aralıklar çıkarılmış)
    d = 0.0
    for a, b in DROPS:
        if r >= b: d += b - a
        elif r > a: d += r - a
    return r - d
def uncomp(c):  # sıkıştırılmış -> kayıt (atılan aralığın başında ileri atlar)
    r = c
    for a, b in DROPS:
        if r >= a - 1e-9: r += b - a
    return r
# ---- ses -> sıkıştırılmış kayıt zamanı (parça parça doğrusal) ----
pts = [(a, comp(r)) for a, r, n in anchors]
if pts[0][0] > B[1]: pts.insert(0, (B[1], pts[0][1] - (pts[0][0] - B[1])))
if pts[-1][0] < END_A: pts.append((END_A, pts[-1][1] + (END_A - pts[-1][0])))
pieces = []
for (a0, c0), (a1, c1) in zip(pts, pts[1:]):
    if a1 - a0 < 1e-6: continue
    pieces.append({'a0': a0, 'a1': a1, 'c0': c0, 'c1': c1, 'speed': (c1 - c0) / (a1 - a0)})
def c_at(ta):
    for p in pieces:
        if p['a0'] <= ta < p['a1'] + 1e-9:
            sp = p['speed']
            return p['c0'] + (ta - p['a0']) * sp if sp >= 0.8 else max(p['c0'], p['c1'] - (p['a1'] - ta) * 0.8)
    return pieces[-1]['c1'] if ta >= pieces[-1]['a1'] else pieces[0]['c0']
FR = sorted((f['t'], f['name']) for f in M['frames']); FT = [x[0] for x in FR]
def frame_name(r): return FR[max(0, bisect.bisect_right(FT, r) - 1)][1]
tot = round(B[8] * FPS)
plan = []   # her çıktı karesi için (r, r_pre, alpha) ; r_pre: çapraz geçişte çıkış karesinin kayıt zamanı
rs = []
cuts = []
for i in range(tot):
    ta = (i + 0.5) / FPS
    if ta < B[1]: plan.append(None); continue
    ta_e = min(ta, END_A); c = c_at(ta_e); r = uncomp(c)
    plan.append({'r': r, 'ta': ta, 'x': None}); rs.append((ta, r))
ensure_mono([r for _, r in rs], 'kaynak kare zamanı (kare başına)')
# çapraz geçiş: atılan aralıkların başladığı çıktı zamanı
for a, b in DROPS:
    ca = comp(a); ta_cut = None
    for i, p in enumerate(plan):
        if p and p['r'] >= b - 1e-6: ta_cut = p['ta']; ix = i; break
    if ta_cut is None: continue
    cuts.append({'rec_from': round(a, 2), 'rec_to': round(b, 2), 'audio': round(ta_cut, 2)})
    for j in range(ix, min(tot, ix + int(XF * FPS))):
        p = plan[j]
        if p is None: continue
        dt = p['ta'] - ta_cut; al = dt / XF; al = al * al * (3 - 2 * al)
        p['x'] = {'pre': min(a + max(0, dt) * max(0.8, 1.0), b - 1e-3), 'alpha': 1 - al}
if '--plan-only' in sys.argv:
    for r in [{'audio': [round(p['a0'], 2), round(p['a1'], 2)], 'speed': round(p['speed'], 2)} for p in pieces]: print(r, '  <<' if r['speed'] > 1.8 or r['speed'] < 0.8 else '')
    print('drops', [(round(a, 2), round(b - a, 2)) for a, b in DROPS]); sys.exit(0)
# ---- zoom anahtar kareleri (kayıt zamanı, z, cx, cy) CSS px (390x610) ----
CX, CY = 195.0, 305.0
K = [(0.0, 1.0, CX, CY)]
def kf(t, z, cx=CX, cy=CY): K.append((t, z, cx, cy))
def has(n): return n in mk_all
def cz(bx, z):  # kutu merkezi (z oranına göre ekrana sığacak şekilde sıkıştırılır)
    return bx['x'] + bx['w'] / 2, bx['y'] + bx['h'] / 2
for nm in ('carb', 'protein'):
    if not has('sheet_' + nm): continue
    sh = mx('sheet_' + nm); pill = sh['pill']; uy = sh['uy']
    t_sheet = mk('sheet_' + nm); t_sel = mk('tap:sel:' + nm); t_uy = mk('tap:uygula_' + nm)
    pcx = pill['x'] + pill['w'] / 2; pcy = pill['y'] + pill['h'] / 2 + 140; ucy = uy['y'] + uy['h'] / 2 - 160
    kf(mk('tap:filtrele_' + nm) - 0.05, 1.0); kf(t_sheet + 0.2, 1.4, pcx, pcy)
    kf(t_sel + 0.05, 1.4, pcx, pcy)
    kf(t_uy - 0.25, 1.4, 195, ucy); kf(t_uy + 0.05, 1.4, 195, ucy); kf(t_uy + 0.5, 1.0)
if has('chat_card'):
    t_add = mk('tap:asistan_sepete_ekle'); kf(t_add - 0.6, 1.0); kf(t_add - 0.15, 1.5, 195, 262)     # çubuk (2 · 220 ₺) kadraj dışında
    kf(mk('tap:sepet_cubugu') + 0.02, 1.5, 195, 262)
    kf(mk('tap:sepet_cubugu') + 0.4, 1.3, 235, 375)                       # çekmece: iki ürün + toplam (430 ₺) birlikte görünür
    kf(mk('tap:sepet_kapat') - 0.1, 1.3, 235, 375); kf(mk('tap:sepet_kapat') + 0.35, 1.0)
    kf(mk('tap:sepet_cubugu2') + 0.1, 1.0); kf(mk('tap:sepet_cubugu2') + 0.55, 1.3, 235, 375)
    nb = mx('note_zoom')['box']; ncy = nb['y'] + nb['h'] / 2 + 10
    kf(mk('tap:urun_notu') - 0.25, 1.3, 235, 375); kf(mk('tap:urun_notu') + 0.1, 1.7, 150, ncy)
    kf(mk('typed:not') + 0.1, 1.7, 150, ncy); kf(mk('tap:siparisi_gonder') - 0.35, 1.4, 235, 470); kf(mk('tap:siparisi_gonder') + 0.5, 1.4, 235, 470)
    kf(mk('order_toast') if has('order_toast') else mk('tap:siparisi_gonder') + 1.2, 1.0)
# puanlama paneli: satırlar tam genişlikte (kriter adı solda, 5 yıldız sağda) -> 1.4x yakınlaştırma 5. yıldızı ya da kriter adlarını keser; panel 1.0x kalır
K.sort(key=lambda k: k[0]); ensure_mono([k[0] for k in K], 'zoom anahtarları')
KT = [k[0] for k in K]
def zoom_at(r):
    if r <= K[0][0]: return K[0][1:]
    i = bisect.bisect_right(KT, r) - 1
    if i >= len(K) - 1: return K[-1][1:]
    a, b = K[i], K[i + 1]; u = (r - a[0]) / max(1e-6, b[0] - a[0]); u = u * u * (3 - 2 * u)
    return tuple(a[j] + (b[j] - a[j]) * u for j in (1, 2, 3))
def crop(img, r):
    z, cx, cy = zoom_at(r); w, h = img.size; sx = w / 390.0
    cw, ch = 390.0 / z, 610.0 / z; x0 = min(max(0, cx - cw / 2), 390 - cw); y0 = min(max(0, cy - ch / 2), 610 - ch)
    return img.crop((round(x0 * sx), round(y0 * sx), round((x0 + cw) * sx), round((y0 + ch) * sx))).resize((OW, OH), Image.LANCZOS), (x0, y0, cw, ch, z)
# çubuk gizleme denetimi: chat_added ile çekmece açılışı arasında çubuk (2 · 220 ₺) kadrajda olmamalı
barbox = mx('bar_before_drawer')['box']; viol = []
t_bad0, t_bad1 = mk('tap:asistan_sepete_ekle'), mk('tap:sepet_cubugu')
for p in plan:
    if p and t_bad0 <= p['r'] <= t_bad1:
        z, cx, cy = zoom_at(p['r']); cw, ch = 390 / z, 610 / z; y0 = min(max(0, cy - ch / 2), 610 - ch); y1 = y0 + ch
        if y1 > barbox['y'] - 4: viol.append((round(p['ta'], 2), round(y1, 1)))
if viol: raise SystemExit('DUR: 2 · 220 ₺ çubuğu kadrajda kalıyor: %s' % viol[:5])
# ---- kareleri üret ----
dry = '--dry' in sys.argv
first = next(p for p in plan if p)
enc = subprocess.Popen(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (OW, OH), '-r', str(FPS), '-i', '-',
  '-vf', 'format=yuv420p', '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-t', '%.3f' % B[8], out + '/screen.mp4'], stdin=subprocess.PIPE)
cache = {}
def load(r):
    n = frame_name(r)
    if n not in cache:
        if len(cache) > 12: cache.pop(next(iter(cache)))
        cache[n] = Image.open(rec + '/frames/' + n).convert('RGB')
    return cache[n]
lastimg = None
zlog = []
for i, p in enumerate(plan):
    if p is None: p = first
    img, g = crop(load(p['r']), p['r'])
    if p.get('x'):
        img2, _ = crop(load(p['x']['pre']), p['x']['pre']); img = Image.blend(img, img2, p['x']['alpha'])
    enc.stdin.write(img.tobytes()); zlog.append(round(g[4], 2))
enc.stdin.close(); enc.wait()
# ---- etiket ("Temsili") zamanı + katman zamanlaması ----
def ta_of(r, first=True):
    for p in plan:
        if p and p['r'] >= r - 1e-6: return p['ta']
    return None
def chat_gone_time():   # sohbet panelinin kayıtta kaybolduğu ilk kare (kapat dokunuşundan sonra, son kareyle benzeşen ilk kare)
    from PIL import ImageChops
    t0 = mk('tap:asistan_kapat'); fr = [f for f in M['frames'] if t0 <= f['t'] <= t0 + 1.2]
    ref = Image.open(rec + '/frames/' + fr[-1]['name']).convert('L').resize((130, 203))
    for f in fr:
        im = Image.open(rec + '/frames/' + f['name']).convert('L').resize((130, 203))
        d = sum(ImageChops.difference(im, ref).tobytes()) / (130 * 203)
        if d < 80: return f['t']
    return t0 + 0.2
t_on = ta_of(mk('chat_open') + 0.125);   # sohbet paneli işaretçiden ~0.12 sn sonra görünür
t_off = ta_of(chat_gone_time())
T2 = dict(T); T2['tag'] = {'on': round(t_on, 3), 'off': round(t_off, 3)}
json.dump(T2, open(out + '/timing_v2.json', 'w'), ensure_ascii=False)
print('tag', T2['tag'])
# ---- rapor ----
rows = []
for p in pieces:
    inter = [(max(a, 0), b) for a, b in DROPS]
    rows.append({'audio': [round(p['a0'], 2), round(p['a1'], 2)], 'comp': [round(p['c0'], 2), round(p['c1'], 2)], 'speed': round(p['speed'], 2), 'flag': 'HIZ>1.8' if p['speed'] > 1.8 else ('HIZ<0.8' if p['speed'] < 0.8 else '')})
# kayıt->ses eşlemesi (make_audio için): kare başına örnek -> doğrusal parçalar
segs = []
prev = None
for p in plan:
    if not p: continue
    r = p['r']
    if prev and abs((r - prev['r1']) - (p['ta'] - prev['a1'])*prev['sp']) < 0.05 and prev['sp'] > 0 and (p['x'] is None):
        prev['r1'] = r; prev['a1'] = p['ta']
    else:
        if prev: segs.append(prev)
        prev = {'r0': r, 'r1': r, 'a0': p['ta'], 'a1': p['ta'], 'sp': 1.0}
        if len(segs) or True:
            pass
if prev: segs.append(prev)
# eşleme: ardışık kare çiftlerinden hız çıkar
mp = [(p['ta'], p['r']) for p in plan if p]
json.dump({'pieces': rows, 'cuts': cuts, 'drops': [[round(a, 2), round(b, 2)] for a, b in DROPS], 'map': [[round(a, 3), round(r, 3)] for a, r in mp[::3]],
           'zoom_max': max(zlog), 'monoton': True, 'bar_check': 'çubuk (2·220 ₺) kadraj dışı: ' + str(not viol)}, open(out + '/edit_report.json', 'w'), ensure_ascii=False, indent=1)
for r in rows: print(r)
print('cuts', cuts)
