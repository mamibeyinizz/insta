# Geçiş / kesme anlarını 8 fps kareyle gösterir (kesme: kayıttan atılan aralık sonrası çapraz geçiş; sahne sınırları).
# kullanım: python3 transition_sheet.py <video> <edit_report.json> <timing.json> <çıktıDizini>
import sys, json, subprocess, os
from PIL import Image, ImageDraw
v, er, tim, out = sys.argv[1:5]; os.makedirs(out, exist_ok=True)
E = json.load(open(er)); T = json.load(open(tim)); B = T['bounds']
rows = [('kesme %d (kayıt %.1f→%.1f sn)' % (i + 1, c['rec_from'], c['rec_to']), c['audio']) for i, c in enumerate(E['cuts'])]
rows += [('sahne sınırı S%d|S%d' % (i, i + 1), B[i]) for i in range(2, 8)]
rows += [('sohbet etiketi açılış', T['tag']['on']), ('sohbet etiketi kapanış', T['tag']['off'])]
rows.sort(key=lambda r: r[1])
N, tw, th = 8, 150, 267
def sheet(rs, name):
    im = Image.new('RGB', (N * tw + 190, len(rs) * th), (24, 24, 24)); d = ImageDraw.Draw(im)
    for ri, (lab, t0) in enumerate(rs):
        d.text((6, ri * th + 6), lab, fill=(255, 220, 120)); d.text((6, ri * th + 24), 't0=%.2f sn' % t0, fill=(200, 200, 200))
        for k in range(N):
            t = max(0, t0 - 0.25 + k * 0.125)
            subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-ss', '%.3f' % t, '-i', v, '-frames:v', '1', '-vf', 'scale=%d:%d' % (tw, th), '/tmp/_tr.png'], check=True)
            fr = Image.open('/tmp/_tr.png').convert('RGB'); im.paste(fr, (190 + k * tw, ri * th)); d.text((190 + k * tw + 3, ri * th + 3), '%.3f' % t, fill=(255, 255, 255))
    im.save(out + '/' + name, quality=88); print(name)
per = 8
for i in range(0, len(rows), per): sheet(rows[i:i + per], 'gecis_8fps_%d.jpg' % (i // per))
