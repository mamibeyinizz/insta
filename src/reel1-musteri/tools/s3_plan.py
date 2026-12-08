"""Sahne 3 planı: kayıttan kare eşlemesi (T0, kırpma+çapraz geçiş), halka/altyazı/zoom çizelgesi.
kullanım: python3 tools/s3_plan.py <live/log.json> <live dizini> <s2 son kare png> <çıktı plan.json>"""
import json,sys,numpy as np
from PIL import Image
LOG=json.load(open(sys.argv[1]));LD=sys.argv[2];S2LAST=sys.argv[3]
L=LOG['log'];t0=L[0]['ts'];TS=[e['ts']-t0 for e in L]
tap=LOG['evs'][1]['t']/1000-t0   # touchstart (kayıt zamanı)
LEAD=0.22;N=208;DUR=N/30
def g(k):return np.asarray(Image.open(f'{LD}/f{k:04d}.jpg').convert('L').resize((270,480)),np.float32)
def at(ts):
    k=0
    for i,t in enumerate(TS):
        if t<=ts:k=i
        else:break
    return k
# --- geçiş: son splash karesi (kA) ve menünün ilk tam çizimi (kB) ---
ks=at(tap-0.05);km=at(tap+0.9);S=g(ks);Mn=g(km)
cand=[(i,TS[i]) for i in range(len(L)) if tap-0.3<=TS[i]<=tap+1.2]
kA=None;kB=None;mid=[]
for i,t in cand:
    a=g(i);ds=float(np.abs(a-S).mean());dm=float(np.abs(a-Mn).mean())
    if ds<2.0 and t>=tap:kA=i
    elif dm<2.0 and kB is None:kB=i
    elif ds>=2.0 and dm>=2.0 and t>=tap:mid.append((i,round(t-tap,3),round(ds,1),round(dm,1)))
print('kA',kA,round(TS[kA]-tap,3),'kB',kB,round(TS[kB]-tap,3),'yarım/ara kareler',mid)
# --- T0: Sahne 2 son karesiyle (zoom 1.06) en iyi eşleşen kayıt zamanı; dokunuş sahne zamanı 0.97–1.17 (menüye 1.07 ±0.1) ---
ref=Image.open(S2LAST).convert('L')
def zoomed(k,z=1.06):
    im=Image.open(f'{LD}/f{k:04d}.jpg').convert('L');w,h=im.size
    cw,ch=w/z,h/z;box=((w-cw)/2,(h-ch)/2,(w+cw)/2,(h+ch)/2)
    return np.asarray(im.resize((w,h),Image.BICUBIC,box=box),np.float32)
R=np.asarray(ref,np.float32);bands=[(0,240),(1700,1920)]
best=[]
for i,t in enumerate(TS):
    if tap-1.17<=t<=tap-0.97:
        Z=zoomed(i);s=sum(float(np.abs(Z[a:b]-R[a:b]).mean()) for a,b in bands);best.append((s,i,t))
best.sort();s0,k0,T0=best[0]
# dokunuş sahne zamanı hedefi 1.07 (menüye); eşleşme çok kötüyse hedefe yakın olanı seç
tapS=tap-T0
print('T0',round(T0,3),'dokunuş sahne zamanı',round(tapS,3),'eşleşme skoru',round(s0,2),'(en kötü aday',round(best[-1][0],2),')')
sc=TS[kA]-T0           # çapraz geçiş başlangıcı (sahne sn)
sfull=sc+0.15          # menünün ilk tam çizimi (sahne sn)
# --- kare tablosu ---
frames=[]
for i in range(N):
    s=i/30
    if s<sc:srcA=at(T0+s);srcB=None;mix=0.0;srcts=TS[srcA]
    elif s<sfull:srcA=kA;srcB=kB;mix=(s-sc)/0.15;srcts=None
    else:srcA=at(TS[kB]+(s-sfull));srcB=None;mix=0.0;srcts=TS[srcA]
    frames.append({'i':i,'s':round(s,4),'A':srcA,'B':srcB,'mix':round(mix,3),'srcts':None if srcts is None else round(srcts,3)})
# kaynak zamanı monoton (A için; çapraz geçiş aralığı kA→kB)
seq=[];
for f in frames:
    seq.append(TS[f['A']] if f['B'] is None else TS[f['B']])
assert all(seq[i]<=seq[i+1]+1e-9 for i in range(len(seq)-1)),'kaynak zamanı azaldı: DUR'
m=LOG['meas'];X=2.5
def px(r):return [r['x']*X,r['y']*X,(r['x']+r['w'])*X,(r['y']+r['h'])*X]
slide=px(m['slide']);title=px(m['title']);c1,c2=m['cards'][0],m['cards'][1]
cards=[px(c1),px(c2)]
chips=m['chips'];chiprow=[min(c['x'] for c in chips)*X,min(c['y'] for c in chips)*X,min(432,max(c['x']+c['w'] for c in chips))*X,max(c['y']+c['h'] for c in chips)*X]
oner=[min(title[0],cards[0][0]),title[1],max(title[2],cards[1][2]),cards[1][3]]
fab=px(m['fab'])
OUT12=12
def grow(b):return [b[0]-OUT12,b[1]-OUT12,b[2]+OUT12,b[3]+OUT12]
HL=[{'ad':'Kampanyalar → banner (.qmo-banner-slide.is-active)','kelime':'Kampanyalar','kelime_ses':2.88,'kelime_sahne':round(2.88+LEAD,3),'start':round(2.88+LEAD,3),'box':slide},
    {'ad':'öneriler → başlık + ilk iki kart (.rma-section-title, .rma-card×2)','kelime':'öneriler','kelime_ses':3.83,'kelime_sahne':round(3.83+LEAD,3),'start':round(3.83+LEAD-0.05,3),'box':oner},
    {'ad':'kategoriler → çip satırı (#rma-nav .rma-nav-btn)','kelime':'kategoriler','kelime_ses':4.52,'kelime_sahne':round(4.52+LEAD,3),'start':round(4.52+LEAD+0.11,3),'box':chiprow}]
for h in HL:h['frame']=grow(h['box'])
words={'menüye':0.85,'geçer':2.02,'Kampanyalar':2.88,'öneriler':3.83,'kategoriler':4.52}
plan={'N':N,'DUR':DUR,'LEAD':LEAD,'T0':T0,'tap_rec':tap,'tap_scene':tapS,'tap_px':[LOG['cta']['cx']*X,LOG['cta']['cy']*X],'cta_box':[LOG['cta']['x']*X,LOG['cta']['y']*X,(LOG['cta']['x']+LOG['cta']['width'])*X,(LOG['cta']['y']+LOG['cta']['height'])*X],
 'kA':kA,'kB':kB,'ts_A':TS[kA],'ts_B':TS[kB],'cut_a':TS[kA],'cut_b':TS[kB],'sc':sc,'sfull':sfull,'frames':frames,'hl':HL,'fab':fab,'words':{k:round(v+LEAD,3) for k,v in words.items()},
 'speech':[(0.06+LEAD,2.45+LEAD),(2.88+LEAD,6.41+LEAD)],'chiprow':chiprow,'oner':oner,'slide':slide,'zoom_end':1.05}
json.dump(plan,open(sys.argv[4],'w'),ensure_ascii=False,indent=1)
print('sc',round(sc,3),'sfull',round(sfull,3),'tap_px',plan['tap_px'],'kırpma kaynak',round(TS[kA]-tap,3),'→',round(TS[kB]-tap,3),'(dokunuşa göre)')
for h in HL:print(h['ad'],'kutu',[round(v,1) for v in h['box']],'çerçeve',[round(v,1) for v in h['frame']],'başlangıç',h['start'],'kelime',h['kelime_sahne'])
print('FAB',[round(v,1) for v in fab])
