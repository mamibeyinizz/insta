import json,sys,numpy as np
from PIL import Image
PLAN=json.load(open('work/s4/plan.json'));M=json.load(open('work/s4/frames/meta.json'));LOG=json.load(open('work/s4/live/log.json'))
W=PLAN['words'];tp=PLAN['taps']
print('TABLO kelime–olay (fark ≤0.3)')
first={};last={}
for f in M:
    for h in f['hl']:first.setdefault(h['i'],f['s']);last[h['i']]=f['s']
t1=next(f['s'] for f in M if any(t['i']==0 for t in f['touch']));t2=next(f['s'] for f in M if any(t['i']==1 for t in f['touch']))
rows=[('bayrak dokunuşu 1','seçeneğine',W['seçeneğine'],tp[0]['s']),('liste çerçevesi','29',W['29'],first[0]),('Türkçe satır çerçevesi','kendi',W['kendi'],first[1]),('kapanış dokunuşu','ses sonu−0.3',5.7-0.3,tp[1]['s'])]
for n,k,wt,ev in rows:print(f'{n:28s} kelime/ref {k:14s} {wt:.3f}  olay {ev:.3f}  fark {ev-wt:+.3f}')
print('çerçeve görünürlük',[(i,round(first[i],3),round(last[i]-first[i]+1/30,3)) for i in first])
ov=[(a['i'],b['i']) for f in M for a in f['hl'] for b in f['hl'] if a['i']<b['i']];print('çerçeve örtüşme',ov or 'YOK','aynı anda en çok',max(len(f['hl']) for f in M))
print('kaydırma sahne',[(round(a,3),round(b,3)) for a,b in PLAN['swipes_scene']],'"29 farklı dil" penceresi',W['29'],W['arasından'])
print('zoom',set(f['z'] for f in M))
# başlık/alt çubuk kırpılma: çıktı vs kaynak (başlık 0–178 hariç bayrak halkası/çerçeveler; alt çubuk 1745–1920)
LD='work/s4/live';mx=[0,0]
for f in M:
    if f['B'] is not None:continue
    a=np.asarray(Image.open(f"work/s4/vf/f{f['i']+1:04d}.png").convert('RGB'),np.float32);s=np.asarray(Image.open(f"{LD}/f{f['A']:04d}.jpg").convert('RGB'),np.float32)
    r=np.asarray(Image.open(f"work/s4/frames/f{f['i']:04d}.png").convert('RGB'),np.float32)
    d1=np.abs(r[140:178,200:1080]-s[140:178,200:1080]).mean();d2=np.abs(r[1745:1920]-s[1745:1920]).mean()
    mx=[max(mx[0],d1),max(mx[1],d2)]
print('render–kaynak fark maks (başlık alt şeridi, alt çubuk)',[round(float(v),2) for v in mx])
c=np.abs(np.asarray(Image.open('work/s3v2/vf/f0225.png').convert('L'),np.float32)-np.asarray(Image.open('work/s4/vf/f0001.png').convert('L'),np.float32)).mean();print('S3 son kare – S4 ilk kare fark',round(float(c),2))
# Reels katmanları
def I(a,b):return a[0]<b[2] and a[2]>b[0] and a[1]<b[3] and a[3]>b[1]
LAY={'üst':(0,0,1080,220),'alt':(0,1480,1080,1920),'sağ':(960,820,1080,1480)}
fb=PLAN['flagbox'];print('bayrak düğmesi',[round(v,1) for v in fb],{n:I(fb,b) for n,b in LAY.items()},'tam üst katman altında:',fb[3]<=220)
for t in M:
    pass
ring=[(x['x'],x['y'],x['x']+x['w'],x['y']+x['h']) for f in M for x in f['touch']];print('halka kutusu maks',[round(v,1) for v in (min(r[0] for r in ring),min(r[1] for r in ring),max(r[2] for r in ring),max(r[3] for r in ring))],'üst katmanda tamamen:',max(r[3] for r in ring)<=220)
pp=PLAN['panel_px'];print('liste paneli',[round(v) for v in pp],'üst katmanla kesişim y 158–220 (62 px)',I(pp,LAY['üst']))
for i,h in enumerate(PLAN['hl']):
    xs=[(x['x'],x['y'],x['x']+x['w'],x['y']+x['h']) for f in M for x in f['hl'] if x['i']==i];b=(min(q[0] for q in xs),min(q[1] for q in xs),max(q[2] for q in xs),max(q[3] for q in xs))
    print('çerçeve',i,[round(v,1) for v in b],{n:I(b,L) for n,L in LAY.items()},'x≤960',b[2]<=960)
tr=PLAN['hl'][1]['frame'];print('Türkçe satırı',[round(v) for v in PLAN['hl'][1]['box']],'üst katman altında kısmen:',PLAN['hl'][1]['box'][1]<220)
