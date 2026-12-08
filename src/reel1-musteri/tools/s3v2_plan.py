"""Sahne 3 v2 planı: kayıttan kare eşlemesi (T0, kırpma+çapraz geçiş), halka/altyazı/zoom çizelgesi.
kullanım: python3 tools/s3v2_plan.py <live/log.json> <live dizini> <s2 son kare png> <çıktı plan.json>"""
import json,sys,numpy as np
from PIL import Image
LOG=json.load(open(sys.argv[1]));LD=sys.argv[2];S2LAST=sys.argv[3]
L=LOG['log'];t0=L[0]['ts'];TS=[e['ts']-t0 for e in L]
tap=LOG['evs'][1]['t']/1000-t0   # touchstart (kayıt zamanı)
LEAD=0.22;N=225;DUR=N/30;SIZES=json.load(open(sys.argv[5]))  # plaka boyutları (s3v2_measure.mjs)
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
    if tap-1.18<=t<=tap-0.98:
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
# banner: etkin slayt, vurgu penceresi boyunca ölçülen (50 ms örnekleme); pencerede sabit olmalı
_ws=2.92+LEAD;_bs=[b for b in LOG['bs'] if _ws-0.1<=b[0]/1000-t0-T0<=_ws+0.8+0.1]
assert _bs,'banner örneği yok'
_xs=[b[1] for b in _bs];print('banner x aralığı (css) vurgu penceresinde',round(min(_xs),2),round(max(_xs),2),'örnek',len(_bs))
assert max(_xs)-min(_xs)<0.6,'DUR: vurgu penceresinde carousel hareket ediyor'
_b=_bs[len(_bs)//2];m['slide']={'x':_b[1],'y':_b[2],'w':_b[3],'h':_b[4]}
slide=px(m['slide']);title=px(m['title']);c1,c2=m['cards'][0],m['cards'][1]
cards=[px(c1),px(c2)]
chips=m['chips'];chiprow=[min(c['x'] for c in chips)*X,min(c['y'] for c in chips)*X,min(432,max(c['x']+c['w'] for c in chips))*X,max(c['y']+c['h'] for c in chips)*X]
oner=[min(title[0],cards[0][0]),title[1],max(title[2],cards[1][2]),cards[1][3]]
fab=px(m['fab'])
OUT12=12
def grow(b):return [b[0]-OUT12,b[1]-OUT12,b[2]+OUT12,b[3]+OUT12]
W0={'menüye':0.86,'geçer':2.06,'Kampanyalar':2.92,'önerilen':3.94,'ürünler':4.42,'kategoriler':5.06}   # whisper kelime başlangıçları (ses zamanı)
WS={k:round(v+LEAD,3) for k,v in W0.items()}
HL=[{'ad':'Kampanyalar → üstteki kampanya bannerı (.qmo-banner-slide.is-active)','kelime':'Kampanyalar','kelime_sahne':WS['Kampanyalar'],'start':WS['Kampanyalar'],'box':slide},
    {'ad':'önerilen ürünler → "Öneriler" başlığı + ilk iki kart (.rma-section-title, .rma-card×2)','kelime':'önerilen','kelime_sahne':WS['önerilen'],'start':WS['önerilen'],'box':oner},
    {'ad':'kategoriler → kategori çipi satırı (#rma-nav .rma-nav-btn)','kelime':'kategoriler','kelime_sahne':WS['kategoriler'],'start':WS['kategoriler'],'box':chiprow}]
for h in HL:h['frame']=grow(h['box'])
HLW=0.8
# ---- yasak kutular (video px, zoom 1.0 menü) ----
hd=m['hdr'];bar=m['bar'];cp=m['cardparts']
FORB_STATIC={'arama+Filtrele':px(m['toolbar']),'kategori çipi satırı':px(m['nav']),'FAB':fab,'alt çubuk':px(bar['fixed']),
  'başlık: bayrak':px(hd['flag']),'başlık: logo':px(hd['logo']),'başlık: tema anahtarı':px(hd['tema']),'başlık: menü düğmesi':px(hd['menu'])}
for k,r in (m.get('panels') and {f'panel{i}':px(p) for i,p in enumerate(m['panels'])} or {}).items():FORB_STATIC[k]=r
CARDPARTS={}
for ci,c in enumerate(cp):
    for bi,b in enumerate(c['badges']):CARDPARTS[f'kart{ci+1} rozet{bi+1}']=px(b)
    CARDPARTS[f'kart{ci+1} fiyat']=px(c['price']);CARDPARTS[f'kart{ci+1} dk']=px(c['prep']);CARDPARTS[f'kart{ci+1} ok']=px(c['arrow'])
cta=[LOG['cta']['x']*X,LOG['cta']['y']*X,(LOG['cta']['x']+LOG['cta']['width'])*X,(LOG['cta']['y']+LOG['cta']['height'])*X]
tx,ty=LOG['cta']['cx']*X,LOG['cta']['cy']*X
TOUCHBOX=[min(cta[0],tx-60),min(cta[1],ty-60),max(cta[2],tx+60),max(cta[3],ty+60)]
# ---- altyazı parçaları, zaman çizelgesi ----
TXT=['Bu ekrandan <em>menüye</em> tek dokunuşla geçer.','<em>Kampanyalar,</em>','<em>önerilen ürünler</em>','ve <em>kategoriler</em> hemen karşısında.']
SPEECH_END=7.0+LEAD
SCH=[ # (in0,in1,out0,out1)
 (0.23,0.38,2.74,2.94),
 (WS['Kampanyalar']-0.10,WS['Kampanyalar']+0.10,WS['önerilen']-0.20,WS['önerilen']),
 (WS['önerilen'],WS['önerilen']+0.20,5.03,5.18),
 (5.03,5.18,SPEECH_END,SPEECH_END+0.15)]
POS={'UST':250,'ALT':1240}
def inter(a,b):return a[0]<b[2] and a[2]>b[0] and a[1]<b[3] and a[3]>b[1]
def active_hl(t0,t1):return [i for i,h in enumerate(HL) if h['start']<t1 and h['start']+HLW>t0]
def tap_active(t0,t1):return tap_scene_ < t1 and tap_scene_+0.35 > t0
tap_scene_=tapS
cues=[];prev=None;TABLE=[]
# ORTA: boş şerit var mı (içerik kutuları arası en büyük boşluk, y 440–1240)
content=[slide,px(m['toolbar']),px(m['nav']),title,cards[0],cards[1]]
iv=sorted([(b[1],b[3]) for b in content]);gap=0;last=440;gaps=[]
for a_,b_ in iv:
    if a_>last:gaps.append((round(last,1),round(a_,1),round(a_-last,1)))
    last=max(last,b_)
ORTA_MAXGAP=max([g[2] for g in gaps if g[0]>=440-1 and g[1]<=1240+250]+[0])
for i,txt in enumerate(TXT):
    w,h=SIZES[i]['w'],SIZES[i]['h'];x0=(1080-w)/2
    in0,in1,out0,out1=SCH[i];t0,t1=in0,out1
    forb=dict(FORB_STATIC)
    for hi in active_hl(t0,t1):forb[f'vurgu çerçevesi {hi}']=[v-3 for v in HL[hi]['frame'][:2]]+[v+3 for v in HL[hi]['frame'][2:]]
    if tap_active(t0,t1):forb['dokunulan "Menüye Git" + halka']=TOUCHBOX
    if i==1:forb.update(CARDPARTS)       # b: kartların rozet/fiyat/dk alanları
    order=([prev] if prev else [])+[p for p in ('UST','ALT') if p!=prev]+['ORTA']
    res={}
    for p in order:
        if p=='ORTA':res[p]={'uygun':ORTA_MAXGAP>=h,'neden':f'boş şerit yok (en büyük boşluk {ORTA_MAXGAP:.0f} px < plaka {h:.0f} px)','kesisen':[]};continue
        y=POS[p];dy=0 if p==prev or i==0 or SCH[i][0]==SCH[i-1][0] else 0
        rects=[[x0,y,x0+w,y+h]]
        if p!=prev and i>0:                              # konum değişiminde giriş kayması: 40 px
            sgn=-1 if p=='ALT' else 1                    # UST→ALT iner (başlangıç y−40), ALT→UST çıkar (başlangıç y+40)
            rects.append([x0,y+sgn*40,x0+w,y+sgn*40+h])
        bad=[k for k,r in forb.items() if any(inter(q,r) for q in rects)]
        extra=[]
        if p=='UST' and y<220:extra.append('Reels üst katmanı')
        res[p]={'uygun':not bad,'kesisen':bad,'rect':rects[0]}
    choice=next((p for p in order if res[p]['uygun']),None)
    if choice is None:print('DUR: kesişimsiz aday yok, cue',i,res);raise SystemExit(4)
    TABLE.append({'parca':i,'metin':txt,'boyut':[round(w,1),round(h,1)],'once':prev,'secilen':choice,'adaylar':res,'forb_sayisi':len(forb)})
    chg=(prev is not None and choice!=prev) or (prev is None)
    dyv=0 if (prev is None or choice==prev) else (-40 if choice=='ALT' else 40)
    cues.append({'i':i,'html':txt,'pos':choice,'y':POS[choice],'in0':in0,'in1':in1,'out0':out0,'out1':out1,'dy':dyv,'w':w,'h':h})
    prev=choice
words={'menüye':W0['menüye']}
plan={'N':N,'DUR':DUR,'LEAD':LEAD,'T0':T0,'tap_rec':tap,'tap_scene':tapS,'tap_px':[tx,ty],'cta_box':cta,
 'kA':kA,'kB':kB,'ts_A':TS[kA],'ts_B':TS[kB],'cut_a':TS[kA],'cut_b':TS[kB],'sc':sc,'sfull':sfull,'frames':frames,'hl':HL,'fab':fab,'words':WS,'words_audio':W0,
 'cues':cues,'table':TABLE,'forb':FORB_STATIC,'cardparts':CARDPARTS,'orta_gaps':gaps,'hlw':HLW,'chiprow':chiprow,'oner':oner,'slide':slide}
json.dump(plan,open(sys.argv[4],'w'),ensure_ascii=False,indent=1)
print('sc',round(sc,3),'sfull',round(sfull,3),'tap_px',[round(v,1) for v in plan['tap_px']],'kırpma kaynak dokunuşa göre',round(TS[kA]-tap,3),'→',round(TS[kB]-tap,3))
for h in HL:print(h['ad'],'kutu',[round(v,1) for v in h['box']],'çerçeve',[round(v,1) for v in h['frame']],'başlangıç',h['start'])
for t in TABLE:print(t['parca'],t['metin'],'→',t['secilen'],{p:(r['uygun'],r.get('kesisen') or r.get('neden')) for p,r in t['adaylar'].items()})
print('ORTA boşluklar',gaps)
