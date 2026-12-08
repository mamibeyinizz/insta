"""Sahne 3 v2 denetimi: python3 tools/s3v2_check.py plan.json frames/meta.json vf_dir live_dir out.json"""
import json,sys,numpy as np
from PIL import Image
PLAN=json.load(open(sys.argv[1]));M=json.load(open(sys.argv[2]));VF=sys.argv[3];LD=sys.argv[4];OUT=sys.argv[5]
def I(a,b):return a['x']<b['x']+b['w'] and a['x']+a['w']>b['x'] and a['y']<b['y']+b['h'] and a['y']+a['h']>b['y']
def R(b):return {'x':b[0],'y':b[1],'w':b[2]-b[0],'h':b[3]-b[1]}
rep={}
W=PLAN['words'];print('dokunuş sahne zamanı',round(PLAN['tap_scene'],3),'menüye',W['menüye'],'fark',round(PLAN['tap_scene']-W['menüye'],3))
rep['tap']={'sahne':PLAN['tap_scene'],'kelime':W['menüye'],'fark':PLAN['tap_scene']-W['menüye']}
# halka
ring=[(f['i'],f['s'],round(f['touch']['D'],1)) for f in M if f['touch']];print('halka kareleri',len(ring),ring[0],ring[-1])
# çerçeveler
first={};last={};simult=0
for f in M:
    simult=max(simult,len(f['hl']))
    for h in f['hl']:first.setdefault(h['i'],f['s']);last[h['i']]=f['s']
rows=[]
for i,h in enumerate(PLAN['hl']):
    rows.append({'cerceve':h['ad'],'kelime':h['kelime'],'kelime_sahne':h['kelime_sahne'],'baslangic':round(first[i],3),'fark':round(first[i]-h['kelime_sahne'],3),'gorunur':round(last[i]-first[i]+1/30,3)});print(rows[-1])
ov=[(a['i'],b['i']) for f in M for a in f['hl'] for b in f['hl'] if a['i']<b['i']]
print('aynı anda en çok çerçeve',simult,'; örtüşme',ov or 'YOK');rep['hl']=rows;rep['simult']=simult
# yasak kutular ve plaka kesişimleri (her kare)
FS={k:R(v) for k,v in PLAN['forb'].items()};CP={k:R(v) for k,v in PLAN['cardparts'].items()}
conf=[];capfr=0;lines={};widths={}
for f in M:
    z=f['z']
    for c in f['caps']:
        capfr+=1;lines[c['i']]=c['lines'];widths[c['i']]=max(widths.get(c['i'],0),round(c['w'],1))
        if c['a']<0.01:continue
        for k,r in FS.items():
            if f['s']<PLAN['sc']:continue      # menü henüz çizilmedi (karşılama ekranı); yine de kayıt dışı bırakmıyoruz aşağıda ayrıca
            if I(c,r):conf.append((f['i'],k,c['i']))
        if c['i']==1:
            for k,r in CP.items():
                if I(c,r):conf.append((f['i'],k,c['i']))
        for h in f['hl']:
            if I(c,h):conf.append((f['i'],'vurgu'+str(h['i']),c['i']))
        if f['touch'] and I(c,f['touch']):conf.append((f['i'],'dokunus',c['i']))
        if f['touch'] and I(c,R(PLAN['cta_box'])):conf.append((f['i'],'CTA',c['i']))
# karşılama ekranı karelerinde de FAB zoomlu konumu (menü yokken FAB görünmez; bilgi amaçlı sayıldı)
print('plaka-kare',capfr,'satır',lines,'genişlik',widths);print('KESİŞİM:',conf or 'YOK');rep['conf']=conf;rep['lines']=lines;rep['widths']=widths
# plaka konumları ve değişimler
for c in PLAN['cues']:print('parça',c['i'],c['pos'],'y',c['y'],'giriş',c['in0'],c['in1'],'çıkış',c['out0'],c['out1'],'kayma',c['dy'])
# başlık/alt çubuk kırpılma: menü karelerinde z=1.0 ve kutular kadrajda
zs=[f['z'] for f in M if f['s']>=PLAN['sc']];print('menü karelerinde zoom min/maks',min(zs),max(zs))
F=PLAN['forb'];ok=True
for k in ['başlık: bayrak','başlık: logo','başlık: tema anahtarı','başlık: menü düğmesi','alt çubuk']:
    b=F[k];inside=b[0]>=-0.5 and b[1]>=-0.5 and b[2]<=1080.5 and b[3]<=1920.5;ok&=inside;print('  ',k,[round(v,1) for v in b],'kadrajda' if inside else 'KIRPILIYOR')
# piksel: başlık+alt çubuk bölgesi (kaynak ile çıktı)
mx=0;mxi=None
for f in M:
    if f['s']<PLAN['sfull'] or f['B'] is not None:continue
    a=np.asarray(Image.open(f"{VF}/f{f['i']+1:04d}.png").convert('RGB'),np.float32)
    s=np.asarray(Image.open(f"{LD}/f{f['A']:04d}.jpg").convert('RGB').resize((1080,1920)),np.float32)
    d=max(np.abs(a[0:178]-s[0:178]).mean(),np.abs(a[1745:1920]-s[1745:1920]).mean())
    if d>mx:mx,mxi=d,f['i']
print('başlık(0–178)/alt çubuk(1745–1920) bölgesi çıktı–kaynak ort. mutlak fark maks',round(mx,2),'kare',mxi);rep['hdrdiff']=[mx,mxi]
# x≤960 ve Reels sağ katmanı (x 960–1080, y 820–1480)
for i,h in enumerate(PLAN['hl']):
    xs=[(x['x']+x['w']) for f in M for x in f['hl'] if x['i']==i];ys=[(x['y'],x['y']+x['h']) for f in M for x in f['hl'] if x['i']==i]
    y0=min(v[0] for v in ys);y1=max(v[1] for v in ys);print('çerçeve',i,'en sağ x',round(max(xs),1),'x≤960',max(xs)<=960,'y',round(y0),round(y1),'sağ katman (y820–1480)',max(xs)>960 and y1>820 and y0<1480)
# Reels katmanları: plaka / çerçeve / dokunulan düğme
LAY={'üst':(0,0,1080,220),'alt':(0,1480,1080,1920),'sağ':(960,820,1080,1480)}
lay=[]
for nm,(x0,y0,x1,y1) in LAY.items():
    L={'x':x0,'y':y0,'w':x1-x0,'h':y1-y0}
    pc={c['i'] for f in M for c in f['caps'] if c['a']>0.5 and I(c,L)};hc={h['i'] for f in M for h in f['hl'] if I(h,L)}
    lay.append((nm,sorted(pc),sorted(hc)))
print('Reels katmanı altında: (katman, plaka parçaları, çerçeveler)',lay)
tp=PLAN['cta_box'];print('dokunulan düğme y',round(tp[1]),round(tp[3]),'alt katman (y≥1480)?',tp[3]>1480,'sağ?',tp[2]>960 and tp[3]>820 and tp[1]<1480)
# kontrast
def lum(c):
    c=[v/255 for v in c];c=[v/12.92 if v<=0.03928 else ((v+0.055)/1.055)**2.4 for v in c];return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
def cr(a,b):
    la,lb=lum(a),lum(b);return round((max(la,lb)+0.05)/(min(la,lb)+0.05),2)
cont=[]
for ci in range(len(PLAN['cues'])):
    best=None
    for f in M:
        cc=[x for x in f['caps'] if x['i']==ci and x['a']>=0.99]
        if cc:best=(f,cc[0]);break
    f,c0=best;a=np.asarray(Image.open(f"{VF}/f{f['i']+1:04d}.png").convert('RGB')).astype(int)
    x0,x1=int(c0['x'])+30,int(c0['x']+c0['w'])-30
    strip=np.concatenate([a[int(c0['y'])+3:int(c0['y'])+14,x0:x1].reshape(-1,3),a[int(c0['y']+c0['h'])-14:int(c0['y']+c0['h'])-3,x0:x1].reshape(-1,3)])
    L=0.2126*strip[:,0]+0.7152*strip[:,1]+0.0722*strip[:,2];bg=strip[int(L.argmax())].tolist()
    cont.append((ci,f['i'],cr([255,255,255],bg),cr([227,201,122],bg),bg))
print('kontrast (parça, kare, beyaz, #e3c97a, en parlak plaka pikseli):',cont);rep['cont']=cont
json.dump(rep,open(OUT,'w'),ensure_ascii=False,default=float)
