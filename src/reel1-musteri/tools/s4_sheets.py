from PIL import Image,ImageDraw,ImageFont
import json
P=json.load(open('work/s4/plan.json'));M=json.load(open('work/s4/frames/meta.json'));L=json.load(open('work/s4/live/log.json'))
V='work/s4/vf/f%04d.png';F=lambda i:Image.open(V%(i+1)).convert('RGB')
f1=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13);f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
W,H=270,480
LAY=[('ÜST',(0,0,1080,220),(255,60,60)),('ALT',(0,1480,1080,1920),(60,120,255)),('SAĞ',(960,820,1080,1480),(255,170,0))]
def I(a,b):return a['x']<b[2] and a['x']+a['w']>b[0] and a['y']<b[3] and a['y']+a['h']>b[1]
sh=Image.new('RGB',(W*6,H+90),'#1a1a1a');d=ImageDraw.Draw(sh)
fb={'x':P['flagbox'][0],'y':P['flagbox'][1],'w':P['flagbox'][2]-P['flagbox'][0],'h':P['flagbox'][3]-P['flagbox'][1]}
for k,t in enumerate([0.5,1.5,2.5,3.5,4.5,5.5]):
    i=int(round(t*30));m=M[i];im=F(i).convert('RGBA');ov=Image.new('RGBA',im.size,(0,0,0,0));o=ImageDraw.Draw(ov)
    for n,b,c in LAY:o.rectangle(b,fill=c+(70,),outline=c+(255,),width=5)
    sh.paste(Image.alpha_composite(im,ov).convert('RGB').resize((W,H)),(k*W,0))
    notes=[]
    for h in m['hl']:
        hit=[n for n,b,_ in LAY if I(h,b)];notes.append('çerçeve%d: %s'%(h['i']+1,'ALTINDA '+'+'.join(hit) if hit else 'katman dışı'))
    for tt in m['touch']:
        hit=[n for n,b,_ in LAY if I(tt,b)];notes.append('halka%d: %s'%(tt['i']+1,'ALTINDA '+'+'.join(hit) if hit else 'katman dışı'))
    notes.append('bayrak düğmesi: ALTINDA ÜST' if I(fb,LAY[0][1]) else 'bayrak: dışı')
    d.text((k*W+4,H+3),f'{t:.1f} s · kare {i}',fill='white',font=f1)
    for q,nt in enumerate(notes[:5]):d.text((k*W+4,H+20+q*14),nt,fill='#ff8a7a' if 'ALTINDA' in nt else '#e3c97a',font=f2)
sh.save('/home/user/insta/out/s4_reels_kontak.png')
t1=P['taps'][0]['s'];t2=P['taps'][1]['s']
sh=Image.new('RGB',(W*6,(H+44)*2+60),'#1a1a1a');d=ImageDraw.Draw(sh)
d.text((6,4),f'BAYRAK DOKUNUŞU {t1:.3f} s → LİSTE AÇILIŞI (çıktı video, 8 fps)',fill='#e3c97a',font=f1)
for k in range(6):
    t=0.375+0.125*k;i=int(round(t*30));sh.paste(F(i).resize((W,H)),(k*W,24));d.text((k*W+4,24+H+3),f'{t:.3f} s · kare {i}',fill='white',font=f1)
y0=24+H+44
d.text((6,y0),f'KAPANIŞ DOKUNUŞU {t2:.3f} s → LİSTE KAPANIŞI + 0.25 s ÇAPRAZ GEÇİŞ {P["cf"][0]:.3f}–{P["cf"][1]:.3f} s (8 fps)',fill='#e3c97a',font=f1)
b=[5.25+0.09*k for k in range(6)];b[-1]=5.69
for k,t in enumerate(b):
    i=min(int(round(t*30)),170);m=M[i];sh.paste(F(i).resize((W,H)),(k*W,y0+20));d.text((k*W+4,y0+20+H+3),f'{t:.3f} s · kare {i}'+(f' · karışım %{round(m["mix"]*100)}' if m['B'] is not None else ''),fill='white',font=f2)
sh.save('/home/user/insta/out/s4_8fps.png')
