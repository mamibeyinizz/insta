# Kayıt karelerini sahne sürelerine oturtur: işaretçi->ses zamanı çapalarıyla parça parça doğrusal eşleme.
# Hız (kayıt sn / ses sn) 0.8–1.5 aralığında tutulur; 0.8'in altı gerekiyorsa 0.8 oynatılıp son kare dondurulur.
# kullanım: python3 build_screen.py <kayıtDizini> <timing.json> <çıktıDizini>   -> screen.mp4 (520x1126, 30fps) + edit_report.json
import json, sys, os, subprocess, bisect
rec, tim, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
M = json.load(open(rec + '/markers.json')); T = json.load(open(tim)); B = T['bounds']; W = T['words']; C = T['chunks']
FPS = 30
report = []
def mk(name, seg):
    xs = [m['t'] for m in M['markers'] if m['name'] == name and m.get('seg') == seg]
    if not xs: raise KeyError(name)
    return xs[0]
# Sahne planı: (sahne, kayıt parçası, [(işaretçi, ses zamanı), ...]) ; parça sonu sonraki sahnenin başıdır.
PLAN = [
 (2, 'A', [('scene2', B[1]), ('hl:wifi', W['wifi']), ('hl:sosyal', W['sosyal']), ('tap:menuye_git', W['menuye'])]),
 (3, 'A', [('scene3', B[2]), ('tap:bayrak', W['dokunup']), ('scene3_end', B[3])]),
 (4, 'B', [('scene4', B[3]), ('tap:adana_kebap', 24.0), ('tap:arama', C[7][0] + 0.13), ('tap:filtrele', C[8][0] + 0.15),
           ('sel:carb', W['karbonhidrat'] - 0.12), ('sel:protein', W['protein'] - 0.05), ('tap:uygula', W['protein'] + 1.85), ('tap:sepet_manti', 36.40)]),
 (5, 'B', [('scene5', B[4]), ('tap:asistan', 37.75), ('chat_sent', 39.9), ('tap:asistan_sepete_ekle', 41.95)]),
 (6, 'B', [('scene6', B[5]), ('tap:sepet_cubugu', 43.95), ('tap:urun_notu', 44.72), ('typed:not', 45.42), ('tap:siparisi_gonder', 45.95)]),
 (7, 'B', [('tap:garson_cagir', W['tek'] - 0.05), ('tap:hesap_iste', W['bir'] - 0.05)]),
 (8, 'B', [('tap:yildiz5_1', W['puanlama'] + 0.02)]),
]
# sahne 6/7 sınırı: sipariş yanıtı geç geldiği için sahne 6 sonu = garson dokunuşundan 0.65 sn önce (kayıt), sahne 7 başı oradan
cut67 = mk('tap:garson_cagir', 'B') - 0.65
PLAN[4][2].append((None, B[6], cut67)); PLAN[5][2].insert(0, (None, B[6], cut67))
# sahne 7: betikteki locator beklemesi garson ile hesap arasında 30 sn durağan boşluk bıraktı -> garsondan 1.64 sn sonra kes, hesaptan 0.45 sn önceye bağla
g = mk('tap:garson_cagir', 'B'); h = mk('tap:hesap_iste', 'B'); ja = W['bir'] - 0.05 - 0.45
PLAN[5][2].append((None, ja, g + (ja - (W['tek'] - 0.05)))); PLAN[5][2].append((None, ja + 1e-4, h - 0.45))
report.append({'scene': 7, 'cut': 'garson sonrası durağan bekleme kesildi', 'rec_from': round(g + (ja - (W['tek'] - 0.05)), 2), 'rec_to': round(h - 0.45, 2)})
# sahne 7 sonu: hesap dokunuşu + (B7 - ses çapası) ; puanlama paneli kayıtta 66.9'da açılıyor
# sahne 8: betikteki bekleme hatası yüzünden panel 30 sn durağan kaldı; bu boşluk kesilir (iki parça).
segs = []  # (ses_a, ses_b, seg, kayıt_a, kayıt_b, not)
for si, (sc, seg, anc) in enumerate(PLAN):
    pts = []
    for a in anc:
        if a[0] is None: pts.append((a[1], a[2]))
        else: pts.append((a[1], mk(a[0], seg)))
    pts.sort()
    a_end = B[sc]; a_start = B[sc - 1]
    if sc == 8: a_end = W['qrmenu'] - 0.4   # kapanış kartı bu andan itibaren ekranı kaplar
    # başa çapa yoksa 1x geriye uzat; sona çapa yoksa 1x ileri uzat
    if pts[0][0] > a_start + 1e-6: pts.insert(0, (a_start, pts[0][1] - (pts[0][0] - a_start)))
    if pts[-1][0] < a_end - 1e-6: pts.append((a_end, pts[-1][1] + (a_end - pts[-1][0])))
    for (a0, r0), (a1, r1) in zip(pts, pts[1:]):
        if a1 - a0 < 1e-6: continue
        segs.append([a0, a1, seg, r0, r1, sc])
# sahne 8 boşluk kesimi: ilk yıldızdan 0.5 sn önceye kadar olan kısmı, panelin açıldığı ana bağla
p_open = 66.9
for s in segs:
    if s[5] == 8 and s[3] < p_open + 2.4 and s[4] > p_open + 3:   # sahne 8 başı 30 sn'lik boşluğa uzanıyorsa böl
        pass
s8 = [s for s in segs if s[5] == 8]
if s8 and s8[0][3] < mk('tap:hesap_iste', 'B') + 10:
    pass
else:
    # sahne 8 ilk parçası: sahne 7'nin bittiği kayıt anından 1x devam, sonra yıldız çapasına kesme
    s7_end = [s for s in segs if s[5] == 7][-1][4]; first = s8[0]; star_a, star_r = W['puanlama'] + 0.02, mk('tap:yildiz5_1', 'B')
    gap_a = star_a - 0.5
    segs = [s for s in segs if s[5] != 8]
    segs.append([B[7], gap_a, 'B', s7_end, s7_end + (gap_a - B[7]), 8])
    segs.append([gap_a, W['qrmenu'] - 0.4, 'B', star_r - 0.5, star_r - 0.5 + (W['qrmenu'] - 0.4 - gap_a), 8])
    report.append({'scene': 8, 'cut': 'panel açık-durağan bekleme kesildi', 'rec_from': round(s7_end + (gap_a - B[7]), 2), 'rec_to': round(star_r - 0.5, 2)})
segs.sort(key=lambda s: s[0])
# hız sınırı
FR = {}
for f in M['frames']: FR.setdefault(f['seg'], []).append((f['t'], f['name']))
for k in FR: FR[k].sort()
def frame_at(seg, t):
    L = FR[seg]; i = bisect.bisect_right([x[0] for x in L], t) - 1; return L[max(0, i)][1]
lines = []; tot = round(B[8] * FPS); last = None
rows = []
for s in segs:
    a0, a1, seg, r0, r1, sc = s; sp = (r1 - r0) / (a1 - a0); frz = 0.0
    if sp < 0.8: frz = (a1 - a0) - (r1 - r0) / 0.8; sp_use = 0.8
    else: sp_use = sp
    rows.append({'scene': sc, 'audio': [round(a0, 2), round(a1, 2)], 'rec': [seg, round(r0, 2), round(r1, 2)], 'speed': round(sp, 3), 'freeze_s': round(frz, 2), 'flag': ('KESME' if a1 - a0 < 0.01 else 'HIZ>1.5') if sp > 1.5 else ''})
plan = []
for i in range(tot):
    ta = (i + 0.5) / FPS
    if ta < B[1]: plan.append(None); continue                      # sahne 1: animasyon (katmanda)
    s = next((x for x in segs if x[0] <= ta < x[1]), None)
    if s is None: plan.append(last); continue                      # kapanış kartı altı: son kare
    a0, a1, seg, r0, r1, sc = s; sp = (r1 - r0) / (a1 - a0)
    r = r0 + (ta - a0) * sp if sp >= 0.8 else max(r0, r1 - (a1 - ta) * 0.8)   # yavaş parçada dondurma başta
    last = (seg, frame_at(seg, r)); plan.append(last)
# ffmpeg concat listesi
first_real = next(p for p in plan if p)
lst = []
for p in plan:
    p = p or first_real; lst.append("file '%s'\nduration %.6f" % (os.path.abspath(rec + '/frames/' + p[1]), 1 / FPS))
lst.append("file '%s'" % os.path.abspath(rec + '/frames/' + (plan[-1] or first_real)[1]))
open(out + '/screen.txt', 'w').write('\n'.join(lst) + '\n')
subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', out + '/screen.txt',
                '-vf', 'fps=30,scale=520:1126:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-t', '%.3f' % B[8], out + '/screen.mp4'], check=True)
json.dump({'segments': rows, 'cuts': report}, open(out + '/edit_report.json', 'w'), ensure_ascii=False, indent=1)
for r in rows: print(r)
print(report)
