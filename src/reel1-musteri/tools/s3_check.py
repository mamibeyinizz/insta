import json,sys,numpy as np
from PIL import Image
PLAN=json.load(open(sys.argv[1]));M=json.load(open(sys.argv[2]));VF=sys.argv[3];OUT=sys.argv[4]
def I(a,b):return a['x']<b['x']+b['w'] and a['x']+a['w']>b['x'] and a['y']<b['y']+b['h'] and a['y']+a['h']>b['y']
W=PLAN['words'];res={}
print('dokunuş sahne zamanı',round(PLAN['tap_scene'],3),'menüye',W['menüye'],'fark',round(PLAN['tap_scene']-W['menüye'],3))
rows=[]
first={};last={};simult=0
for f in M:
    simult=max(simult,len(f['hl']))
    for h in f['hl']:first.setdefault(h['i'],f['s']);last[h['i']]=f['s']
for i,h in enumerate(PLAN['hl']):
    rows.append({'cerceve':h['ad'],'kelime':h['kelime'],'kelime_sahne':h['kelime_sahne'],'baslangic':round(first[i],3),'fark':round(first[i]-h['kelime_sahne'],3),'gorunur':round(last[i]-first[i]+1/30,3)})
    print(rows[-1])
ov=[(a['i'],b['i']) for f in M for a in f['hl'] for b in f['hl'] if a['i']<b['i']]
print('aynı anda en çok çerçeve',simult,'; örtüşme',ov or 'YOK','; sıra',[round(first[i],2) for i in range(3)])
# plaka kesişimleri
conf=[];bands=set();lines=set();capfr=0
for f in M:
    for c in f['caps']:
        capfr+=1;lines.add((c['i'],c['lines']));bands.add((c['i'],round(c['y']),round(c['y']+c['h'])))
        if I(c,f['fab']):conf.append((f['i'],'FAB',c['i']))
        for h in f['hl']:
            if I(c,h):conf.append((f['i'],'cerceve'+str(h['i']),c['i']))
        if f['touch'] and I(c,f['touch']):conf.append((f['i'],'dokunus',c['i']))
print('plaka-kare',capfr,'satır',sorted(lines),'bantlar',sorted(bands));print('KESİŞİM:',conf or 'YOK')
# bant seçimi tablosu: cue2 için aday konumlar (plaka yüksekliği 170.4, genişlik 920 → x 80–1000)
cand={'istenen y1240-1440 (1240–1410)':1240,'üst bant y245-440 (245–415)':245,'boşluk y745 (745–915)':745}
tab={}
for n,y in cand.items():
    cf=set();fabc=0
    for f in M:
        if not any(c['i']==1 and c['a']>0.5 for c in f['caps']):continue
        p={'x':80,'y':y,'w':920,'h':170.4}
        # zoom altında plaka sabit (kaplama); çerçeveler ve FAB zoomlu
        for h in f['hl']:
            if I(p,h):cf.add(('cerceve'+str(h['i'])))
        if I(p,f['fab']):fabc+=1
    tab[n]={'kesisen_cerceveler':sorted(cf),'FAB_kesisen_kare':fabc}
print('BANT TABLOSU',json.dumps(tab,ensure_ascii=False))
# kadraj: çerçevelerin x ≤ 960 durumu
xs=[];
for f in M:
    for h in f['hl']:xs.append((h['i'],round(h['x']+h['w'],1),round(h['x'],1),round(h['y'],1),round(h['y']+h['h'],1)))
for i in range(3):
    mx=max(x[1] for x in xs if x[0]==i);mn=min(x[2] for x in xs if x[0]==i);print('çerçeve',i,'en sağ x',mx,'en sol x',mn,'→ x≤960:',mx<=960)
# kontrast
def lum(c):
    c=[v/255 for v in c];c=[v/12.92 if v<=0.03928 else ((v+0.055)/1.055)**2.4 for v in c];return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
def cr(a,b):
    la,lb=lum(a),lum(b);return round((max(la,lb)+0.05)/(min(la,lb)+0.05),2)
cont=[]
for ci in (0,1):
    best=None
    for f in M:
        cc=[x for x in f['caps'] if x['i']==ci and x['a']>=0.99]
        if cc:best=(f,cc[0]);break
    f,c0=best;a=np.asarray(Image.open(f"{VF}/f{f['i']+1:04d}.png").convert('RGB')).astype(int)
    x0,x1=int(c0['x'])+40,int(c0['x']+c0['w'])-40
    strip=np.concatenate([a[int(c0['y'])+3:int(c0['y'])+14,x0:x1].reshape(-1,3),a[int(c0['y']+c0['h'])-14:int(c0['y']+c0['h'])-3,x0:x1].reshape(-1,3)])
    L=0.2126*strip[:,0]+0.7152*strip[:,1]+0.0722*strip[:,2];bg=strip[int(L.argmax())].tolist()
    cont.append((ci,cr([255,255,255],bg),cr([227,201,122],bg),bg))
print('kontrast (beyaz, #e3c97a) en parlak plaka pikseli:',cont)
json.dump({'rows':rows,'conf':conf,'tab':tab,'cont':cont},open(OUT,'w'),ensure_ascii=False)
