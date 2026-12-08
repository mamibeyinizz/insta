"""Sahne 2 v2 doğrulama: halka sırası/senkron (meta + video pikseli), altyazı bandı/kesişim/kontrast, kadraj."""
import json,sys,numpy as np
from PIL import Image
PLAN=json.load(open(sys.argv[1]));M=json.load(open(sys.argv[2]));VF=sys.argv[3];SRC=sys.argv[4]  # SRC: kaplamasız canlı kare yolu şablonu {k}
out={}
R=PLAN['rings'];N=len(M);FPS=30
# ---- 1) halka zamanları (meta) ----
first={};last={};simult=0;ov=[]
for f in M:
    ids=[r['i'] for r in f['rects']]
    simult=max(simult,len(ids))
    for r in f['rects']:
        first.setdefault(r['i'],f['t']);last[r['i']]=f['t']
rows=[]
for i,r in enumerate(R):
    rows.append({'ikon':r['ikon'],'kelime':r['kelime'],'kelime_sahne':r['kelime_sahne'],'halka_baslangic_meta':round(first[i],3),'fark':round(first[i]-r['kelime_sahne'],3),'gorunur':round(last[i]-first[i]+1/FPS,3),'cx':r['cx']})
# sosyal satırı örtüşme: ardışık halkaların görünür aralıkları
for i in range(len(R)-1):
    o=last[i]+1/FPS-first[i+1]
    if o>0.001:ov.append((R[i]['ikon'],R[i+1]['ikon'],round(o,3)))
# sıra: soldan sağa mı (ilk dört + sosyal beş), hiçbiri atlanmadı mı
order_ok=all(first[i]<first[i+1] for i in range(len(R)-1))
xs=[R[i]['cx'] for i in range(4)];xs2=[R[i]['cx'] for i in range(4,9)]
lr=xs==sorted(xs) and xs2==sorted(xs2)
print('halka sayısı',len(first),'/ 9; zaman sırası artan:',order_ok,'; x soldan sağa:',lr,'; aynı anda en çok',simult)
print('örtüşmeler (≤0.1 olmalı):',ov)
# ---- 2) video pikselinden doğrulama (altın halka kuşağı) ----
def gold(a):
    r,g,b=a[...,0].astype(int),a[...,1].astype(int),a[...,2].astype(int)
    return ((abs(r-201)<30)&(abs(g-168)<30)&(abs(b-76)<42))
pix=[]
yy,xx=np.mgrid[0:1920,0:1080]
for i,r in enumerate(R):
    cnt=[]
    for k in range(N):
        z=M[k]['z'];cx=540+(r['cx']-540)*z;cy=960+(r['cy']-960)*z;rr=(r['d']+20)*z/2
        y0,y1,x0,x1=int(cy-rr-30),int(cy+rr+30),int(cx-rr-30),int(cx+rr+30)
        a=np.asarray(Image.open(f'{VF}/f{k+1:04d}.png').convert('RGB'))[y0:y1,x0:x1]
        dist=np.hypot(xx[y0:y1,x0:x1]-cx,yy[y0:y1,x0:x1]-cy)
        ann=(dist>rr-9)&(dist<rr+3)   # halka kuşağı (hold konumu); giriş/çıkış anlarında daha zayıf
        cnt.append(int((gold(a)&ann).sum()))
    base=np.median(cnt[:15]);on=[k for k,c in enumerate(cnt) if c>base+80]
    pix.append((r['ikon'],round(on[0]/FPS,3) if on else None,round((on[-1]+1)/FPS,3) if on else None))
print('piksel ilk görünür:',pix)
# ---- 3) altyazı: bant/kesişim ----
ZON=dict(PLAN['zones']);ZON['ikonlar']=[0,990,1080,1180];ZON['menuye_git']=[0,1245,1080,1385];ZON['sosyal_satir']=[0,1555,1080,1670]
conf=[];bandviol=[];lines=set();maxw=0;capfr=0
for f in M:
    z=f['z']
    for c in f['caps']:
        capfr+=1;lines.add(c['lines']);maxw=max(maxw,c['w'])
        if c['y']<245 or c['y']+c['h']>440 or c['w']>920.5:bandviol.append((f['i'],round(c['y']),round(c['y']+c['h']),round(c['w'])))
        for n,(xa,ya,xb,yb) in ZON.items():
            ya2,yb2=960+(ya-960)*z,960+(yb-960)*z;xa2,xb2=540+(xa-540)*z,540+(xb-540)*z
            if c['y']<yb2 and c['y']+c['h']>ya2 and c['x']<xb2 and c['x']+c['w']>xa2:conf.append((f['i'],n))
        for r in f['rects']:
            if c['y']<r['y']+r['h'] and c['y']+c['h']>r['y'] and c['x']<r['x']+r['w'] and c['x']+c['w']>r['x']:conf.append((f['i'],'halka'+str(r['i'])))
print('altyazı plakası kare-örnek sayısı',capfr,'; satır sayıları',sorted(lines),'; en geniş plaka px',round(maxw,1))
print('bant dışı:',bandviol[:3] or 'YOK','; kesişim:',conf[:5] or 'YOK')
# ---- 4) kadraj: halka ve ikon x ≤ 960, kare içinde ----
xmax=0;ymin=1e9;ymax=0;xmin=1e9
for f in M:
    z=f['z']
    for r in f['rects']:xmax=max(xmax,r['x']+r['w']);xmin=min(xmin,r['x']);ymin=min(ymin,r['y']);ymax=max(ymax,r['y']+r['h'])
for r in R:
    z=PLAN['zoom_end'];xr=540+(r['cx']+r['d']/2-540)*z;xmax=max(xmax,xr)
print('halka/ikon en sağ x',round(xmax,1),'(≤960?)',xmax<=960,'; halka x_min',round(xmin,1),'y',round(ymin,1),round(ymax,1))
# ---- 5) kontrast (en parlak plaka pikseli, kenar şeritlerinden) ----
def lum(c):
    c=[v/255 for v in c];c=[v/12.92 if v<=0.03928 else ((v+0.055)/1.055)**2.4 for v in c];return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
def cr(a,b):
    la,lb=lum(a),lum(b);return (max(la,lb)+0.05)/(min(la,lb)+0.05)
cont=[]
for ci,c in enumerate(PLAN['cues']):
    best=None
    for f in M:
        cc=[x for x in f['caps'] if x['i']==ci and x['a']>=0.99]
        if cc:best=(f,cc[0]);break
    if not best:cont.append((ci,None));continue
    f,c0=best;a=np.asarray(Image.open(f"{VF}/f{f['i']+1:04d}.png").convert('RGB')).astype(int)
    # plaka metin dışı şerit: üst 10 px ve alt 10 px, köşe yuvarlaklarından 40 px içeride
    x0,x1=int(c0['x'])+40,int(c0['x']+c0['w'])-40;strip=np.concatenate([a[int(c0['y'])+3:int(c0['y'])+14,x0:x1].reshape(-1,3),a[int(c0['y']+c0['h'])-14:int(c0['y']+c0['h'])-3,x0:x1].reshape(-1,3)])
    L=(0.2126*strip[:,0]+0.7152*strip[:,1]+0.0722*strip[:,2]);j=int(L.argmax());bg=strip[j].tolist()
    cont.append((ci,[round(cr([255,255,255],bg),2),round(cr([227,201,122],bg),2)],bg))
print('kontrast (beyaz, #e3c97a) en parlak plaka pikseli üzerinde:',cont)
json.dump({'rows':rows,'ov':ov,'pix':pix,'conf':conf,'cont':cont,'xmax':xmax},open(sys.argv[5],'w'),ensure_ascii=False)
for r in rows:print(r)
