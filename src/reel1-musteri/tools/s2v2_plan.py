"""Sahne 2 v2 planı: ses kelime zamanları (whisper kelime damgası + enerji vadisi) -> sahne zamanı, halka ve altyazı çizelgesi.
kullanım: python3 tools/s2v2_plan.py <live/log.json> <start.json> <çıktı plan.json>"""
import json,sys
LEAD=0.19; DUR=374/30           # ses başına eklenen sessizlik; sahne süresi = kare sayısı/30 (= ses süresi)
log=json.load(open(sys.argv[1])); st=json.load(open(sys.argv[2]))
M=log['meas0']
# --- ses (özgün ses zamanı) ---  blok başları/sonları: enerji eşiği -40 dB; "iletişime" için enerji vadisi sonrası (3.64 vadi, 3.66 başlangıç)
W={'Müşteriyi':0.09,'Tek':3.02,'iletişime':3.66,'rezervasyon':5.04,'yorumunu':6.50,'wifi':7.69,'Sosyal':9.47}
BLOCKS=[(0.09,2.57),(3.02,4.77),(5.04,6.21),(6.50,7.41),(7.69,9.05),(9.47,11.99)]
S=lambda a:round(a+LEAD,3)
cx=lambda e:round(e['cx']*2.5,2); cy=lambda e:round(e['cy']*2.5,2)
circ={c['n']:c for c in M['circles']}; soc=M['social']
order=[('İletişim','iletişime'),('Rezervasyon','rezervasyon'),('Yorum Yap','yorumunu'),('Wifi Şifresi','wifi')]
rings=[]
for name,word in order:
    e=circ[name]; rings.append({'ikon':name,'kelime':word,'kelime_ses':W[word],'kelime_sahne':S(W[word]),'start':S(W[word]),'hold':0.40,'cx':cx(e),'cy':cy(e),'d':round(e['w']*2.5,1)})
S0=S(W['Sosyal'])
for i,e in enumerate(soc):
    rings.append({'ikon':e['n'].split(' ')[0],'kelime':'Sosyal medya','kelime_ses':W['Sosyal'],'kelime_sahne':S0,'start':round(S0+0.5*i,3),'hold':0.27,'cx':cx(e),'cy':cy(e),'d':round(e['w']*2.5,1)})
cues=[(S(a),'Müşteriyi önce <em>karşılama ekranı</em> karşılar.'),(S(3.02),'Tek dokunuşla <em>iletişime</em> geçer,'),(S(5.04),'<em>rezervasyon</em> yapar,'),(S(6.50),'<em>yorumunu</em> bırakır,'),(S(7.69),'<em>wifi şifresine</em> ulaşır.'),(S(9.47),'<em>Sosyal medya</em> hesaplarınız da hemen altında.')] if False else None
texts=['Müşteriyi önce <em>karşılama ekranı</em> karşılar.','Tek dokunuşla <em>iletişime</em> geçer,','<em>rezervasyon</em> yapar,','<em>yorumunu</em> bırakır,','<em>wifi şifresine</em> ulaşır.','<em>Sosyal medya</em> hesaplarınız da hemen altında.']
cues=[{'start':S(a),'speech_end':S(b),'html':t} for (a,b),t in zip(BLOCKS,texts)]
# etkileşim kutuları (video px, zoomsuz)
c=M['cta']; box=lambda e:[round(e['x']*2.5,1),round(e['y']*2.5,1),round((e['x']+e['w'])*2.5,1),round((e['y']+e['h'])*2.5,1)]
zones={'ikonlar':[min(box(e)[0] for e in M['circles']),min(box(e)[1] for e in M['circles']),max(box(e)[2] for e in M['circles']),max(box(e)[3] for e in M['circles'])],
       'menuye_git':box(c),'sosyal_satir':[min(box(e)[0] for e in soc),min(box(e)[1] for e in soc),max(box(e)[2] for e in soc),max(box(e)[3] for e in soc)]}
head=[h for h in M['head'] if h['n'].startswith(('BUTTON.qrmenu-current-btn','IMG.hfb-brand__img','BUTTON.hfb-tema-switch'))]
for h in head: zones['baslik:'+h['n'].split('.')[1][:22]]=box(h)
plan={'LEAD':LEAD,'DUR':DUR,'N':374,'start_ts':st['ts'],'words':W,'blocks':BLOCKS,'rings':rings,'cues':cues,'zones':zones,'zoom_end':1.06}
json.dump(plan,open(sys.argv[3],'w'),ensure_ascii=False,indent=1)
print(json.dumps({'dur':DUR,'zones':zones},ensure_ascii=False))
for r in rings:print(r['ikon'],r['kelime'],'kelime(sahne)',r['kelime_sahne'],'halka',r['start'],'bitiş',round(r['start']+0.3+r['hold'],3),'merkez',r['cx'],r['cy'],'d',r['d'])
