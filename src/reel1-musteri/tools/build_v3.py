# Reel 1 v3 (D3) – tek oturum kaydını (960x1260 kareler = CSS 480x630 @2.0) sahne sürelerine oturtur ve TAM EKRAN 1080x1920 tabanı üretir.
# Taban: #0b1f17 zemin; arayüz (0,220)'e ölçeksiz; arayüz bandının üst/alt kenarında 1 px altın çizgi. Zoom penceresi arayüz bandı içinde kalır.
# kullanım: python3 build_v3.py <kayıtDizini> <timing.json> <çıktıDizini> [--plan-only]
# DURMA KOŞULLARI: kaynak zamanı monoton değil; çapa sırası monoton değil; senkron (karbonhidrat/protein ±0.3 sn) tutmuyor; zoom penceresi arayüz bandı dışında;
#                  başlık/halka kritik konumu güvenli bölge dışında; altyazı hiçbir adayda kritik öğeye değmeden yerleşemiyor.
import json, sys, os, bisect, subprocess, math, re
from PIL import Image, ImageDraw
rec, tim, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
M = json.load(open(rec + '/markers.json')); T = json.load(open(tim)); B = T['bounds']; W = T['words']; C = T['chunks']
FPS = 30; OW, OH = 1080, 1920; UX, UY, UW, UH = 0, 220, 960, 1260; XF = 0.25; DSF = 2.0; VW, VH = 480.0, 630.0
mk_all = {}
for m in M['markers']: mk_all.setdefault(m['name'], m)
def mk(n, off=0.0):
    if n not in mk_all: raise SystemExit('işaretçi yok: ' + n)
    return mk_all[n]['t'] + off
def mx(n): return mk_all[n]
def has_mk(n): return n in mk_all
if any(m['name'] == 'HATA' for m in M['markers']): raise SystemExit('kayıtta HATA var')
END_A = W['qrmenu'] - 0.4
_fg = [m for m in M['markers'] if m['name'] == 'footer_guard']
if not _fg or _fg[0].get('minGap') is None or _fg[0]['minGap'] <= 40: raise SystemExit('DUR: footer / işletme e-postası görünüm alanına yaklaştı')
print('footer koruması: en az %.0f px aşağıda' % _fg[0]['minGap'])
CFG = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'v3_plan.json')))
A = [(a, n, o) for a, n, o in CFG['anchors']]
DROPS = [(mk(a, ao), mk(b, bo)) for a, ao, b, bo in CFG['drops'] if has_mk(a) and has_mk(b)]
DROPS = [d for d in DROPS if d[1] - d[0] >= 0.3]
def ensure_mono(xs, what):
    for i in range(1, len(xs)):
        if xs[i] < xs[i - 1] - 1e-9: raise SystemExit('DERLEME DURDU: %s monoton değil (%d: %.3f -> %.3f)' % (what, i, xs[i - 1], xs[i]))
anchors = sorted([(a, mk(n, o), n) for a, n, o in A])
ensure_mono([x[0] for x in anchors], 'ses çapaları'); ensure_mono([x[1] for x in anchors], 'kayıt çapaları')
DROPS.sort()
for i in range(1, len(DROPS)):
    if DROPS[i][0] < DROPS[i - 1][1]: raise SystemExit('atılan aralıklar çakışıyor: %s %s' % (DROPS[i - 1], DROPS[i]))
def comp(r):
    d = 0.0
    for a, b in DROPS:
        if r >= b: d += b - a
        elif r > a: d += r - a
    return r - d
def uncomp(c):
    r = c
    for a, b in DROPS:
        if r >= a - 1e-9: r += b - a
    return r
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
plan = []; rs = []; cuts = []
for i in range(tot):
    ta = (i + 0.5) / FPS
    if ta < B[1]: plan.append(None); continue
    ta_e = min(ta, END_A); c = c_at(ta_e); r = uncomp(c)
    plan.append({'r': r, 'ta': ta, 'x': None}); rs.append((ta, r))
ensure_mono([r for _, r in rs], 'kaynak kare zamanı (kare başına)')
for a, b in DROPS:
    ta_cut = None
    for i, p in enumerate(plan):
        if p and p['r'] >= b - 1e-6: ta_cut = p['ta']; ix = i; break
    if ta_cut is None: continue
    cuts.append({'rec_from': round(a, 2), 'rec_to': round(b, 2), 'audio': round(ta_cut, 2)})
    for j in range(ix, min(tot, ix + int(XF * FPS))):
        p = plan[j]
        if p is None: continue
        dt = p['ta'] - ta_cut; al = dt / XF; al = al * al * (3 - 2 * al)
        p['x'] = {'pre': min(a + max(0, dt), b - 1e-3), 'alpha': 1 - al}
def ta_of(r):
    for p in plan:
        if p and p['r'] >= r - 1e-6: return p['ta']
    return None
if '--plan-only' in sys.argv:
    for p in pieces:
        a0, a1 = round(p['a0'], 2), round(p['a1'], 2)
        nm = [n for a, r, n in anchors if abs(a - a0) < 1e-3]
        print((nm[0] if nm else '-').ljust(26), [a0, a1], 'hız', round(p['speed'], 2), '  <<' if p['speed'] > 1.8 or p['speed'] < 0.8 else '')
    print('drops', [(round(a, 2), round(b - a, 2)) for a, b in DROPS])
    for nm in ('result_carb', 'result_protein'):
        if has_mk(nm): print(nm, 'çıktı', ta_of(mk(nm)))
    sys.exit(0)
# ---------------- zoom (CSS 480x630); pencere arayüz bandı içinde kalır ----------------
CX, CY = VW / 2, VH / 2
K = [(0.0, 1.0, CX, CY)]; WIN = []
def kf(t, z, cx=CX, cy=CY): K.append((t, z, cx, cy))
def zwin(t0, t1, z, cx, cy, ramp=0.25):
    if WIN and t0 - ramp < WIN[-1][1] + 0.02: raise SystemExit('DUR: zoom pencereleri çakışıyor %s' % [WIN[-1], (t0, t1)])
    WIN.append((t0 - ramp, t1 + ramp, z)); kf(t0 - ramp, 1.0); kf(t0, z, cx, cy); kf(t1, z, cx, cy); kf(t1 + ramp, 1.0)
def cbox(b): return b['x'] + b['w'] / 2, b['y'] + b['h'] / 2
BARTOP = 565.0   # çubuk üst kenarı ~570 CSS; bildirim zoom penceresi çubuğu içermez (çubukta zoom yok)
if has_mk('search_filtered'):
    cx, cy = cbox(mx('search_filtered')['box']); zwin(mk('search_filtered') - 0.05, mk('search_hold_end'), 1.45, 240, min(cy + 40, VH - VH / 1.45 / 2))
for nm in ('carb', 'protein'):
    if has_mk('result_' + nm): zwin(mk('result_' + nm) - 0.1, mk('hold_end_' + nm), 1.45, 240, 300)
def toast_win(t0, t1, box, z=1.4):
    ch = VH / z; cy = BARTOP - ch / 2; zwin(t0, t1, z, 240, cy)
if has_mk('order_toast'): toast_win(mk('order_toast') - 0.1, mk('order_toast_gone') - 0.35, mx('order_toast')['box'])
if has_mk('garson_toast'): toast_win(mk('garson_toast') - 0.1, mk('garson_toast_gone') - 0.35, mx('garson_toast')['box'])
if has_mk('hesap_toast'): toast_win(mk('hesap_toast') - 0.1, mk('panel_open') - 0.5, mx('garson_toast')['box'])
K.sort(key=lambda k: k[0]); ensure_mono([k[0] for k in K], 'zoom anahtarları'); KT = [k[0] for k in K]
def zoom_at(r):
    if r <= K[0][0]: return K[0][1:]
    i = bisect.bisect_right(KT, r) - 1
    if i >= len(K) - 1: return K[-1][1:]
    a, b = K[i], K[i + 1]; u = (r - a[0]) / max(1e-6, b[0] - a[0]); u = u * u * (3 - 2 * u)
    return tuple(a[j] + (b[j] - a[j]) * u for j in (1, 2, 3))
def cropwin(r):
    z, cx, cy = zoom_at(r); cw, ch = VW / z, VH / z
    x0 = min(max(0, cx - cw / 2), VW - cw); y0 = min(max(0, cy - ch / 2), VH - ch)
    return x0, y0, cw, ch, z
BASE = Image.new('RGB', (OW, OH), (11, 31, 23)); bd = ImageDraw.Draw(BASE); LINE = (87, 86, 44)
bd.line([(0, UY - 1), (UW - 1, UY - 1)], fill=LINE); bd.line([(0, UY + UH), (UW - 1, UY + UH)], fill=LINE)
def compose(img, r):
    x0, y0, cw, ch, z = cropwin(r); w, h = img.size; sx = w / VW
    c = img.crop((round(x0 * sx), round(y0 * sx), round((x0 + cw) * sx), round((y0 + ch) * sx))).resize((UW, UH), Image.LANCZOS)
    fr = BASE.copy(); fr.paste(c, (UX, UY)); return fr, (x0, y0, cw, ch, z)
def to_out(x, y, r):   # kayıt CSS konumu -> çıktı px (zoom dahil)
    x0, y0, cw, ch, z = cropwin(r); return (x - x0) * (UW / cw) + UX, (y - y0) * (UH / ch) + UY
# ---------------- kareleri üret ----------------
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
zlog = []; zwin_by_frame = []
for i, p in enumerate(plan):
    if p is None: p = first
    img, g = compose(load(p['r']), p['r'])
    if p.get('x'):
        img2, _ = compose(load(p['x']['pre']), p['x']['pre']); img = Image.blend(img, img2, p['x']['alpha'])
    enc.stdin.write(img.tobytes()); zlog.append(round(g[4], 2))
enc.stdin.close(); enc.wait()
mp = [(p['ta'], p['r']) for p in plan if p]
def r_at(ta):
    for p in plan:
        if p and p['ta'] >= ta - 1e-6: return p['r']
    return plan[-1]['r']
# ---------------- dokunuş halkaları ----------------
rings = []
for m in M['markers']:
    if m['name'].startswith('tap:') and 'x' in m:
        ta = ta_of(m['t'])
        if ta is None or ta >= END_A: continue
        mx_, my_ = m['x'], m['y']
        if my_ < 0: mx_, my_ = 449.0, 82.0          # modal kapat X: kayıtta tıklama öncesi playwright scrollIntoView ile üste sıçradı; halka X'in ekrandaki yerine konur
        ox, oy = to_out(mx_, my_, m['t'])
        if not (0 <= ox <= 960 and 220 <= oy <= 1480): raise SystemExit('DUR: dokunuş halkası güvenli bölge dışında: %s (%.0f,%.0f)' % (m['name'], ox, oy))
        rings.append({'t': round(ta, 3), 'x': round(ox, 1), 'y': round(oy, 1), 'n': m['name']})
# ---------------- altyazılar: bölme + konum (kritik öğeye asla bindirme) ----------------
phr = T['phrases']; wl = T['word_list']; caps0 = []; wi = 0
for i, ph in enumerate(phr):
    n = len(ph.split()); ws = wl[wi:wi + n]; wi += n
    chunks = []; cur = []; L = 0
    for w in ws:
        add = len(w['w']) + (1 if cur else 0)
        if cur and L + add > 44: chunks.append(cur); cur = []; L = 0; add = len(w['w'])
        cur.append(w); L += add
    if cur: chunks.append(cur)
    if len(chunks) > 1 and len(chunks[-1]) == 1: chunks[-2].append(chunks[-1].pop(0)) if False else None
    caps0.append((i, chunks))
caps = []
for i, chunks in caps0:
    for j, ch in enumerate(chunks):
        a = ch[0]['a']; b = ch[-1]['b']; caps.append({'ph': i, 'words': ch, 'a': a, 'b': b})
for k, c in enumerate(caps):
    c['show'] = c['a'] - 0.12
    nxt = caps[k + 1]['a'] - 0.12 if k + 1 < len(caps) else T['video_duration']
    c['hide'] = min(nxt, c['b'] + 0.9) if (k + 1 < len(caps) and caps[k + 1]['ph'] != c['ph']) else nxt
# kritik dikdörtgenler (çıktı px, zoom'suz arayüz koordinatı değil: ekran koordinatı) – zaman aralıklı
def R(x0, y0, x1, y1): return (x0, y0, x1, y1)
def ui_rect(b, r, pad=0):   # CSS kutu -> çıktı px (zoom'lu, r anında)
    x0, y0 = to_out(b['x'], b['y'], r); x1, y1 = to_out(b['x'] + b['w'], b['y'] + b['h'], r); return (x0 - pad, y0 - pad, x1 + pad, y1 + pad)
CRIT = []   # (rec_t0, rec_t1, label, fn(r)->rect)
for m in M['markers']:
    if m['name'].startswith('tap:') and 'x' in m:
        CRIT.append((m['t'] - 0.2, m['t'] + 0.3, m['name'], (lambda m: lambda r: (lambda o: (o[0] - 70, o[1] - 50, o[0] + 70, o[1] + 50))(to_out(m['x'], m['y'], r)))(m)))
def span(a0, a1, label, boxfn):
    if has_mk(a0) and has_mk(a1): CRIT.append((mk(a0), mk(a1), label, boxfn))
for nm in ('carb', 'protein'):
    if has_mk('sheet_' + nm):
        sh = mx('sheet_' + nm)
        span('tap:filtrele_' + nm, 'tap:uygula_' + nm, 'pill_' + nm, (lambda sh: lambda r: ui_rect(sh['pill'], r, 10))(sh))
        span('tap:filtrele_' + nm, 'tap:uygula_' + nm, 'uygula_' + nm, (lambda sh: lambda r: ui_rect(sh['uy'], r, 10))(sh))
if has_mk('chat_card'):
    span('chat_card', 'tap:asistan_sepete_ekle', 'sepete_ekle', lambda r: ui_rect(mx('chat_card')['box'], r, 10))
    span('chat_open', 'chat_closed', 'sohbet_giris', lambda r: (0, 1330, 960, 1480))      # giriş satırı (alt)
    span('chats_pos1' if False else 'chips_pos1', 'chips_hold_end', 'cipler', lambda r: (0, 1000, 960, 1250))
if has_mk('drawer_open'):
    span('tap:sepet_cubugu', 'tap:sepet_kapat', 'cekmece', lambda r: ui_rect(mx('drawer_open')['box'], r))
if has_mk('drawer_open2'):
    span('tap:sepet_cubugu2', 'order_clicked', 'cekmece2', lambda r: ui_rect(mx('drawer_open2')['box'], r))
for nm in ('order_toast', 'garson_toast'):
    if has_mk(nm): span(nm, nm + '_gone' if has_mk(nm + '_gone') else nm, nm, (lambda nm: lambda r: ui_rect(mx(nm)['box'], r, 10))(nm))
if has_mk('bar_buttons'):
    span('scene7', 'hesap_toast', 'cubuk', lambda r: ui_rect(mx('bar_buttons')['bar'], r, 6))
if has_mk('rating_fit'):
    rf = mx('rating_fit'); span('panel_open', 'stars_full', 'yildizlar', lambda r: (0, rf['rows'][0]['top'] - 10, 960, rf['rows'][-1]['bot'] + 10))
CAND = [1270, 228, 560, 900]    # altyazı üst y (alt bant 1250–1460 / üst bant / orta)
CAPH = 2 * 56 * 1.2 + 24
def overlap(a, b): return not (a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1])
def allowed_at(ta):
    r = r_at(min(ta, END_A - 0.01)); ok = []
    for y in CAND:
        box = (60, y, 940, y + CAPH); bad = []
        for (t0, t1, lab, fn) in CRIT:
            if r < t0 or r > t1: continue
            try: rect = fn(r)
            except Exception: continue
            if overlap(box, rect): bad.append(lab)
        if not bad: ok.append(y)
    return ok
cap_log = []; segs_all = []
for c in caps:
    ts = []; t = c['show']
    while t < c['hide'] - 1e-6: ts.append(t); t += 0.1
    prev = None; ys = []; bad_t = []
    for t in ts:
        ok = allowed_at(t)
        if prev in ok: y = prev
        elif ok: y = ok[0]
        else: y = prev if prev else CAND[0]; bad_t.append(round(t, 2))
        ys.append(y); prev = y
    segs = []
    for t, y in zip(ts, ys):
        if segs and segs[-1]['y'] == y: segs[-1]['hide'] = t + 0.1
        else: segs.append({'show': t, 'hide': t + 0.1, 'y': y})
    segs[-1]['hide'] = c['hide']
    for sg in segs: sg['words'] = c['words']; segs_all.append(sg)
    cap_log.append({'t': [round(c['show'], 2), round(c['hide'], 2)], 'y': [sg['y'] for sg in segs], 'konum_degisimi': len(segs) - 1, 'ihlal_sn': bad_t, 'ihlal': bad_t})
caps = segs_all
viol = [x for x in cap_log if x['ihlal']]
# etiket ("Temsili") zamanı
def chat_gone_time():
    from PIL import ImageChops
    t0 = mk('tap:asistan_kapat'); fr = [f for f in M['frames'] if t0 <= f['t'] <= t0 + 1.2]
    ref = Image.open(rec + '/frames/' + fr[-1]['name']).convert('L').resize((120, 158))
    for f in fr:
        im = Image.open(rec + '/frames/' + f['name']).convert('L').resize((120, 158))
        if sum(ImageChops.difference(im, ref).tobytes()) / (120 * 158) < 80: return f['t']
    return t0 + 0.2
t_on = ta_of(mk('chat_open') + 0.125); t_off = ta_of(chat_gone_time())
# ---------------- senkron denetimi ----------------
sync = []
for nm, word, w in (('result_carb', 'karbonhidrat', W['karbonhidrat']), ('result_protein', 'protein', W['protein'])):
    ta = ta_of(mk(nm)); end = ta_of(mk('hold_end_' + nm.split('_')[1])) if has_mk('hold_end_' + nm.split('_')[1]) else ta
    ok = (ta <= w + 0.3) and (end >= w - 0.3)
    sync.append({'kelime': word, 'kelime_sn': w, 'sirali_liste_gorunur': round(ta, 2), 'liste_gorunur_son': round(end, 2), 'fark': round(ta - w, 2), 'tamam': ok})
# ---- ek denetimler: çip bekleme, sipariş bildirimi, FAB çakışma kareleri ----
holds = {}
for a, b, nm in (('chips_pos1', 'chips_pos1_hold_end', 'konum1'), ('chips_pos2', 'chips_hold_end', 'konum2')):
    holds[nm] = round(ta_of(mk(b)) - ta_of(mk(a)), 2)
holds['siparis_bildirimi'] = round(ta_of(mk('order_toast_gone')) - ta_of(mk('order_toast')), 2)
holds['yildizlar_dolu'] = round(END_A - ta_of(mk('stars_full')), 2)
if holds['konum1'] < 1.2 or holds['konum2'] < 1.2: raise SystemExit('DUR: çipler bütünken bekleme <1.2 sn: %s' % holds)
if holds['siparis_bildirimi'] < 1.5: raise SystemExit('DUR: sipariş bildirimi tam görünür süresi <1.5 sn: %s' % holds)
if holds['yildizlar_dolu'] < 1.2: raise SystemExit('DUR: 5 kriter dolu bekleme <1.2 sn: %s' % holds)
def span_t(a0, a1): return (mk(a0), mk(a1)) if has_mk(a0) and has_mk(a1) else None
OCC = [x for x in (span_t('tap:filtrele_carb', 'result_carb'), span_t('tap:filtrele_protein', 'result_protein'), span_t('tap:adana_kebap', 'tap:modal_kapat'), span_t('tap:kayseri_mantisi', 'tap:modal_kapat2'),
       span_t('chat_open', 'chat_closed'), span_t('tap:sepet_cubugu', 'tap:sepet_kapat'), span_t('tap:sepet_cubugu2', 'order_clicked'), span_t('panel_open', 'end'), span_t('tap:bayrak', 'tap:bayrak_kapat')) if x]
fabm = [m for m in M['markers'] if m['name'] == 'fab_log']; fabl = []
if fabm:
    fm = fabm[0]; ev = [(fm['tEnd'] - (fm['perfEnd'] - t) / 1000.0, k) for t, k in fm['log']]
    for i, (t, k) in enumerate(ev):
        t1 = ev[i + 1][0] if i + 1 < len(ev) else t + 0.1
        if not k: continue
        ta0, ta1 = ta_of(t), ta_of(min(t1, plan[-1]['r']))
        if ta0 is None or ta1 is None or ta0 >= END_A: continue
        occ = any(a <= t <= b for a, b in OCC)
        fabl.append({'kare': [int(ta0 * FPS), int(ta1 * FPS)], 'sn': [round(ta0, 2), round(ta1, 2)], 'metin': k, 'panel_ortulu': occ})
T2 = dict(T); T2['tag'] = {'on': round(t_on, 3), 'off': round(t_off, 3)}; T2['rings'] = rings
T2['caps'] = [{'show': round(c['show'], 3), 'hide': round(c['hide'], 3), 'y': c['y'], 'words': c['words']} for c in caps]
json.dump(T2, open(out + '/timing_v3.json', 'w'), ensure_ascii=False)
# sahne tablosu
scn = []
for s in range(1, 9):
    a0, a1 = B[s - 1] if s > 1 else 0.0, B[s]
    ps = [p for p in plan if p and a0 <= p['ta'] < a1]
    zs = [zlog[round(p['ta'] * FPS - 0.5)] for p in ps] if ps else [1.0]
    cps = sorted(set(c['y'] for c in caps if c['show'] < a1 and c['hide'] > a0))
    scn.append({'sahne': s, 'ses': [round(a0, 2), round(a1, 2)], 'kaynak_kayit': [round(min(p['r'] for p in ps), 2), round(max(p['r'] for p in ps), 2)] if ps else None,
                'zoom': [min(zs), max(zs)], 'altyazi_y': cps})
json.dump({'pieces': [{'audio': [round(p['a0'], 2), round(p['a1'], 2)], 'speed': round(p['speed'], 2)} for p in pieces], 'cuts': cuts, 'drops': [[round(a, 2), round(b, 2)] for a, b in DROPS],
           'map': [[round(a, 3), round(r, 3)] for a, r in mp[::3]], 'zoom_max': max(zlog), 'monoton': True, 'senkron': sync, 'sahne_tablosu': scn, 'altyazi': cap_log, 'halkalar': len(rings), 'beklemeler': holds, 'fab_cakisma': fabl,
           'zoom_pencereleri': [[round(a, 2), round(b, 2), z] for a, b, z in WIN]}, open(out + '/edit_report.json', 'w'), ensure_ascii=False, indent=1)
for p in pieces: print('hız', round(p['speed'], 2), [round(p['a0'], 2), round(p['a1'], 2)], '  <<' if p['speed'] > 1.8 or p['speed'] < 0.8 else '')
print('SENKRON', json.dumps(sync, ensure_ascii=False))
print('altyazı ihlal', viol)
if not all(s['tamam'] for s in sync): raise SystemExit('DUR: senkron ±0.3 sn tutmuyor: %s' % sync)
if viol: raise SystemExit('DUR: altyazı kritik öğeye biniyor: %s' % viol[:3])
print('tamam; zoom_max', max(zlog), 'halka', len(rings), 'tag', T2['tag'])
