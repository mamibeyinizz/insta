"""Sahne 4 planı: python3 tools/s4_plan.py <live/log.json> <live dizini> <S3 son kare png> <plan.json>"""
import json,sys,numpy as np
from PIL import Image
LOG=json.load(open(sys.argv[1]));LD=sys.argv[2];S3LAST=sys.argv[3]
L=LOG['log'];t0=L[0]['ts'];TS=[e['ts']-t0 for e in L]
ev=[(e['n'],e['t']/1000-t0) for e in LOG['evs']]
ts_=[t for n,t in ev if n=='touchstart'];tap1=ts_[1];tap2=ts_[-1];swipes=[(a-t0,b-t0) for a,b in LOG['sw']]
N=171;DUR=N/30;LEAD=0.23;X=2.5
def at(t):
    k=0
    for i,v in enumerate(TS):
        if v<=t:k=i
        else:break
    return k
def g(k):return np.asarray(Image.open(f'{LD}/f{k:04d}.jpg').convert('L'),np.float32)
R=np.asarray(Image.open(S3LAST).convert('L'),np.float32)
cand=[(float(np.abs(g(at(t))-R).mean()),i,t) for i,t in enumerate(np.arange(tap1-0.50,tap1-0.40,1/60.))]
cand.sort();s0,_,T0=cand[0];tap1s=tap1-T0
print('T0',round(T0,3),'tap1 sahne',round(tap1s,3),'S3 son kare eşleşme farkı',round(s0,2),'en kötü',round(cand[-1][0],2))
# kapanış: panel bölgesinin üst satırı (Türkçe) var/yok
def panel(k):return g(k)[170:260,25:425]
Pop=panel(at(tap2-0.1))
ks=[i for i,t in enumerate(TS) if tap2<=t<=tap2+0.6]
d=[(i,round(TS[i]-tap2,3),float(np.abs(panel(i)-Pop).mean())) for i in ks]
kO=max([i for i,t,v in d if v<14 and t<0.2],default=None)
kC=min([i for i,t,v in d if i>kO and v>=14])
print('kapanış: son açık kare',kO,round(TS[kO]-tap2,3),'ilk kapalı',kC,round(TS[kC]-tap2,3));print([x for x in d if x[0]>=kO-1][:6])
tap2s=tap2-T0
CF0=tap2s+0.03;CF1=CF0+0.25
frames=[]
for i in range(N):
    s=i/30;k=at(T0+s)
    if s>=CF0 and CF0<CF1:
        mix=min(1,(s-CF0)/0.25);frames.append({'i':i,'s':round(s,4),'A':kO,'B':k,'mix':round(mix,3),'srcts':None})
    else:frames.append({'i':i,'s':round(s,4),'A':k,'B':None,'mix':0,'srcts':round(TS[k],3)})
seq=[TS[f['A']] if f['B'] is None else TS[f['B']] for f in frames];assert all(seq[i]<=seq[i+1]+1e-9 for i in range(len(seq)-1)),'kaynak zamanı azaldı: DUR'
S=LOG['S'];pn=S['open']['panel'];r0=S['sw2']['items'][0]['r'] if S['sw2'].get('items') else S['open']['items'][0]['r']
def px(r):return [r['x']*X,r['y']*X,(r['x']+r['w'])*X,(r['y']+r['h'])*X]
box_list=px(pn);box_tr=px(S['sw2']['items'][0]['r'])
def grow(b):return [b[0]-12,b[1]-12,b[2]+12,b[3]+12]
W0={'Dil':0.0,'seçeneğine':0.22,'dokunan':0.82,'müşteri':1.26,'29':1.72,'farklı':2.34,'dil':3.06,'arasından':3.28,'kendi':3.84,'dilini':4.26,'seçer':4.68}
WS={k:round(v+LEAD,3) for k,v in W0.items()}
HL=[{'ad':'29 farklı dil → listenin tamamı (.qrmenu-options-panel)','kelime':'29','kelime_sahne':WS['29'],'start':WS['29'],'box':box_list},
    {'ad':'kendi dilini → seçili dil satırı (Türkçe)','kelime':'kendi','kelime_sahne':WS['kendi'],'start':WS['kendi'],'box':box_tr}]
for h in HL:h['frame']=grow(h['box'])
fx,fy=LOG['flag']['fx']*X,LOG['flag']['fy']*X
plan={'N':N,'DUR':DUR,'LEAD':LEAD,'T0':T0,'tap1_rec':tap1,'tap2_rec':tap2,'taps':[{'s':tap1s,'x':fx,'y':fy},{'s':tap2s,'x':fx,'y':fy}],'flagbox':px({'x':LOG['flag']['x'],'y':LOG['flag']['y'],'w':LOG['flag']['width'],'h':LOG['flag']['height']}),
 'swipes_scene':[(a-T0,b-T0) for a,b in swipes],'kO':kO,'kC':kC,'cf':[CF0,CF1],'frames':frames,'hl':HL,'words':WS,'words_audio':W0,'panel_px':box_list,'ts_first':seq[0],'ts_last':seq[-1]}
json.dump(plan,open(sys.argv[4],'w'),ensure_ascii=False,indent=1)
print('tap2 sahne',round(tap2s,3),'çapraz geçiş',round(CF0,3),round(CF1,3),'kaydırmalar (sahne)',[(round(a,3),round(b,3)) for a,b in plan['swipes_scene']])
for h in HL:print(h['ad'],[round(v,1) for v in h['box']],'çerçeve',[round(v,1) for v in h['frame']],'başlangıç',h['start'])
print('kaynak zamanı',round(seq[0],3),'→',round(seq[-1],3),'bayrak px',round(fx,1),round(fy,1))
