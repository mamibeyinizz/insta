import json,sys
M=json.load(open(sys.argv[1]))
WORD={'wifi':3.200,'iletisim':4.389,'rezervasyon':5.339,'sosyal1':6.290}
Z=lambda y,z:960+(y-960)*z
Zx=lambda x,z:540+(x-540)*z
ZONES={'hizli_eylem':(990,1180),'menuye_git':(1210,1380),'sosyal':(1545,1655)}
PAY=(1725,1850)
first={};vis={};conf=[];payc=[];capframes=0;capy=set()
for f in M:
    z=f['z']
    c=f['capRect']
    if c:
        capframes+=1;capy.add((round(c['y']),round(c['y']+c['h'])))
        for n,(a,b) in ZONES.items():
            ya,yb=Z(a,z),Z(b,z)
            if c['y']<yb and c['y']+c['h']>ya: conf.append((f['i'],n))
        for r in f['rects']:
            if c['y']<r['y']+r['h'] and c['y']+c['h']>r['y'] and c['x']<r['x']+r['w'] and c['x']+c['w']>r['x']: conf.append((f['i'],'halka_'+r['n']))
        if c['y']<Z(PAY[1],z) and c['y']+c['h']>Z(PAY[0],z): payc.append(f['i'])
    for r in f['rects']:
        first.setdefault(r['n'],f['t']);vis.setdefault(r['n'],[]).append(f['t'])
print('altyazı karesi',capframes,'bant y',sorted(capy)[:3],'...')
print('kesişim (altyazı∩işlem alanı/halka):',conf if conf else 'YOK')
print('ödeme şeridi örtülen kare:',payc if payc else 'YOK')
print('zoom aralığı',round(M[0]['z'],4),round(M[-1]['z'],4))
rows=[]
for n,w in [('wifi',WORD['wifi']),('iletisim',WORD['iletisim']),('rezervasyon',WORD['rezervasyon']),('sosyal1',WORD['sosyal'] if 'sosyal' in WORD else 6.29)]:
    rows.append((n,w,first[n],round(first[n]-w,3),round(vis[n][-1]-vis[n][0]+1/30,3)))
for r in rows:print('halka',r)
for n in vis:
    if n.startswith('sosyal'):print(n,'ilk',round(first[n],3),'görünür',round(vis[n][-1]-vis[n][0]+1/30,3))
json.dump({'rows':rows,'conf':conf,'pay':payc},open(sys.argv[2],'w'))
