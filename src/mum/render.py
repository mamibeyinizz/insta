"""python3 render.py <dir> [kare,kare,...]  — 10 sn, 30 fps, 1080x1920"""
import cv2, numpy as np, sys, glob, subprocess
from multiprocessing import Pool
cv2.setNumThreads(1)
D=sys.argv[1]; W,H,FPS,DUR=1080,1920,30,10.0; N=int(FPS*DUR)
IGN,OFF=3.0,8.35                      # yanma / sönme anı (audio.py ile aynı)
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ease(t): t=min(max(t,0),1); return 4*t**3 if t<.5 else 1-(-2*t+2)**3/2
Z=np.load(D+'/plates.npz'); T=int(Z['T']); S=2
can=Z['can']; mk1=Z['mask'].astype(np.float32)/255
# mumda JPEG lekesi temizliği: parlaklıkta NLM, renkte maskeli yumuşatma (fitil hariç)
yc=cv2.cvtColor(can,cv2.COLOR_BGR2YCrCb); yc[...,0]=cv2.addWeighted(cv2.fastNlMeansDenoising(yc[...,0],None,3,3,15),.45,yc[...,0],.55,0)
sel=(mk1>.9).astype(np.float32); sel[T+455:T+535,592:636]=0; wsum=G(sel,7)+1e-4
ch=np.stack([G(yc[...,q].astype(np.float32)*sel,7)/wsum for q in(1,2)],-1)
cl=cv2.cvtColor(np.concatenate([yc[...,:1],ch.clip(0,255).astype(np.uint8)],-1),cv2.COLOR_YCrCb2BGR)
q=G(sel,1.5)[...,None]*(sel[...,None]); can=(can*(1-q)+cl*q).astype(np.uint8); c2=cv2.resize(can,None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
m2=cv2.resize(mk1,None,fx=S,fy=S)
c2+=((c2-G(c2,1.6))*.7+(c2-G(c2,6))*.22)*m2[...,None]
lin=(c2.clip(0,255)/255)**2.0
# sönük plaka: mumdaki sıcak ışımayı nötrle, alacakaranlık tonu
Y,X=np.mgrid[0:can.shape[0],0:can.shape[1]].astype(np.float32); Y-=T
lum=lin@np.array([.2,.5,.3],np.float32)
warm=ss(.12,.45,(c2[...,2]-c2[...,0])/(c2[...,2]+1))*m2
neu=lum[...,None]*np.array([.95,.95,.98],np.float32)
nl=lin*(1-warm[...,None])+neu*warm[...,None]
wax=G(ss(1.1,.8,((X-622)/250)**2+((Y-505)/112)**2).astype(np.float32),16); wax=cv2.resize(wax,(c2.shape[1],c2.shape[0]))
nl*=(1-.22*wax[...,None])
win=cv2.resize((.55+.75*np.exp(-((X-250)/420)**2-((Y-650)/520)**2)).astype(np.float32),(c2.shape[1],c2.shape[0]))
U=nl*win[...,None]*np.array([.40,.325,.275],np.float32)
# yanık plaka: alev merkezli düşüş
r=np.sqrt(((X-613)/1.0)**2+((Y-470)/.85)**2)
gl=(.16+1.0*np.exp(-(r/330)**2)+.34*np.exp(-(r/680)**2)).astype(np.float32); gl2=cv2.resize(gl,(c2.shape[1],c2.shape[0]))
book=cv2.resize(((1-mk1)*ss(150,215,can.mean(2).astype(np.float32))),(c2.shape[1],c2.shape[0]))
L=lin*gl2[...,None]*np.array([.80,.92,1.08],np.float32)*(1-.45*G(book,3))[...,None]
R=r.astype(np.float32); DEP=Z['dep']
wk=(ss(9,6,np.abs(X-613))*ss(462,466,Y)*ss(526,518,Y)).astype(np.float32); L*=(1-.6*cv2.resize(wk,(c2.shape[1],c2.shape[0])))[...,None]
del c2,lin,nl,neu,lum
gy,gx=np.mgrid[0:H,0:W].astype(np.float32); ox,oy=gx-W/2,gy-H/2
vig=(1-.42*ss(.55,1.15,np.sqrt((ox/W*1.25)**2+(oy/H*1.05)**2)*1.6))[...,None].astype(np.float32)
def noise(t,seed):                    # yumuşak 1B gürültü
    s=0
    for i,(f,a) in enumerate(((.7,.5),(1.7,.3),(3.9,.16),(8.3,.08))): s+=a*np.sin(2*np.pi*f*t+seed*1.7+i*2.1+1.3*np.sin(t*f*1.9+seed))
    return s
def cam(t):
    if t<1.75: p=0; d=t/1.75
    elif t<2.95: p=ease((t-1.75)/1.2); d=1
    elif t<8.75: p=1; d=0
    else: p=1-ease((t-8.75)/1.25); d=0
    a=np.radians(90)*(1-p)
    sm,sw=530/1920,800/1080
    push=ease((t-3.2)/5.2) if t<8.75 else 1
    sw*=1-.06*push
    s=np.exp(np.log(sm)*(1-p)+np.log(sw)*p)
    # makro kayış: başta ve sonda sürekli (döngü dikişi hızla eşleşir)
    mx=590+34*(d if t<8 else 0)
    return (mx*(1-p)+617*p, 735*(1-p)+(508-14*push)*p, s, a, p)
def level(t):
    if t<IGN or t>=OFF+.14: return 0.
    k=ss(0,.5,t-IGN)*(1+.45*np.exp(-((t-IGN-.22)/.12)**2))
    f=1+.075*noise(t,3)+.05*noise(t*2.3,9)
    if t>OFF: k*=1-ss(0,.14,t-OFF)
    return float(k*f)
def flame(sx,sy,t,k):
    """kaynak koordinatında prosedürel alev; doğrusal BGR toplam"""
    gust=ss(OFF-.18,OFF+.1,t)
    ht=205*(.25+.75*ss(0,.55,t-IGN))*(1+.05*noise(t*1.3,5))*(1-.55*gust)
    if t<IGN+.5: ht*=1+.22*np.sin(np.pi*np.clip((t-IGN)/.5,0,1))
    s=(502-sy)/ht; sc=np.clip(s,0,1.05)
    sway=(7*noise(t*.8,1)*sc**1.4+3.0*np.sin(sc*5-t*9)*sc**1.8+78*gust*sc**1.3)
    hw=np.interp(sc,[0,.06,.14,.24,.36,.5,.65,.8,.92,1.0,1.05],[7,16,21.5,23.5,22.5,18.8,14,9,4.8,1.2,.2]).astype(np.float32)*(.5+.5*ss(0,.4,t-IGN))
    d=np.abs(sx-613-sway)/hw
    body=ss(1.12,.62,d)*ss(-.02,.05,s)*ss(1.04,.96,s)
    core=body*(.10+.9*ss(.12,.34,s))
    hot=ss(1.0,.35,d)*ss(.97,.72,s)
    col=np.stack([.10+.62*hot,.42+.55*hot,1.0+.12*hot],-1)
    blue=ss(1.25,.9,d)*ss(.45,.9,d)*ss(0,.03,s)*ss(.2,.05,s)
    return col*(core*2.0)[...,None]+np.array([.5,.16,.05])*(blue*.35)[...,None], np.clip(core,0,1)
def smoke(sx,sy,t):
    a=t-OFF-.12
    if a<=0: return 0
    u=(470-sy); rise=150*a+30
    out=0
    for q in range(3):
        cx=613+(u/9)*np.sin(u*.021-a*3.2+q*.5)*.9+(u/14)*np.sin(u*.047-a*5+q*1.9)+14*np.exp(-u/40)*np.exp(-a*3)
        wd=2.2+u*.035+q*1.2
        out=out+np.exp(-((sx-cx)/wd)**2)*(.6-.13*q)
    return out*ss(-2,14,u)*ss(rise,rise*.45,u)*.20*np.exp(-a*.9)
rng=np.random.default_rng(4); DU=rng.random((46,6))
def dust(t,k):
    a=np.zeros((H//2,W//2),np.float32)
    for x,y,z,ph,v,b in DU:
        px=(x+.03*np.sin(t*.7+ph*6))*W/2; py=((y-t*(.012+.03*v))%1)*H/2
        rad=1.0+3.2*z**3; al=(.25+.75*b)*(.5+.5*np.sin(t*1.6+ph*9))/(1+z*2)
        x0,y0,q=int(px),int(py),int(rad*3)+2
        ys=slice(max(0,y0-q),min(H//2,y0+q+1)); xs=slice(max(0,x0-q),min(W//2,x0+q+1))
        yy,xx=np.mgrid[ys,xs]
        if yy.size: a[ys,xs]+=al*np.exp(-((xx-px)**2+(yy-py)**2)/(rad*rad))
    return cv2.resize(a,(W,H))*k
TX=[[cv2.imread(f,-1)[200:760].astype(np.float32)/255 for f in sorted(glob.glob(f'{D}/t{i}_*.png'))] for i in range(3)]
CAP=[(-1,1.72),(3.45,5.55),(5.95,8.3)]
def texts(img,t):
    for i,(a,b) in enumerate(CAP):
        if not a<=t<b+.25: continue
        acc=np.zeros((560,W),np.float32)
        for j,w in enumerate(TX[i]):
            u=1. if i==0 else float(ss(0,.38,t-a-j*.13))
            if u<=0: continue
            al=w[...,3]
            if u<1: al=G(cv2.warpAffine(al,np.float32([[1,0,0],[0,1,26*(1-u)]]),(W,560)),.01+7*(1-u))*u
            acc=np.maximum(acc,al)
        acc*=1-ss(b,b+.22,t)
        reg=img[200:760]
        sh=np.clip(G(acc,26)*.75+G(acc,7)*.45,0,.8)[...,None]
        reg=reg*(1-sh*.8); img[200:760]=reg*(1-acc[...,None])+np.array([.76,.90,1.0])*acc[...,None]
    return img
def shot(t):
    cx,cy,s,a,p=cam(t)
    ca,sa=np.cos(a),np.sin(a)
    sx=(cx+s*(ox*ca-oy*sa)).astype(np.float32); sy=(cy+s*(ox*sa+oy*ca)).astype(np.float32)
    dep=cv2.remap(DEP,sx,sy+T,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    env=p*ss(2.9,4.2,t)*(1-ss(8.2,8.8,t))
    dx=11*np.sin((t-3)*1.15)*env; dy=5*np.sin((t-3)*.8+.6)*env-5*np.sin(.6)*env
    sx=sx+dx*(dep-.55); sy=sy+dy*(dep-.55); sx=sx.astype(np.float32); sy=sy.astype(np.float32)
    mxx,myy=sx*S+.5,(sy+T)*S+.5
    rm=lambda A:cv2.remap(A,mxx,myy,cv2.INTER_CUBIC if p<.5 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    k=level(t); u=rm(U)
    if p<1:   # makroda gezinen pencere ışığı
        q=1-p; tt=t if t<5 else t-DUR
        sweep=.75+1.9*np.exp(-((sx-(430+210*tt))/150)**2)
        u=u*(1+q*(sweep*1.75-1))[...,None]*(1+q*np.array([-.10,.08,.27]))
    img=u
    if k>0:
        rr=cv2.remap(R,sx,sy+T,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        wave=ss(0,1,(t-IGN)*2.2-rr/900) if t<IGN+1.2 else 1.
        img=u*(1-.35*min(k,1))+rm(L)*(k*wave)[...,None] if np.ndim(wave) else u*(1-.35*min(k,1))+rm(L)*k
    if k>0:
        fl,al=flame(sx,sy,t,k); fk=min(k*1.4,1)
        img=img*(1-.75*al*fk)[...,None]+fl*fk
        sm=cv2.resize((fl*fk).astype(np.float32),(W//8,H//8),interpolation=cv2.INTER_AREA)
        bl=G(sm,3)*.30+G(sm,10)*.55+G(sm,28)*.8
        img=img+cv2.resize(bl,(W,H),interpolation=cv2.INTER_CUBIC)*np.array([.42,.68,1.])
        img=img+dust(t,min(k,1)*.16)[...,None]*np.array([.35,.7,1.])
    if t>OFF:
        img=img+np.asarray(smoke(sx,sy,t))[...,None]*np.array([1.,.92,.86])
        e=np.exp(-((sx-613)**2+(sy-470)**2)/16)*np.exp(-(t-OFF)*2.2)*.9
        img=img+e[...,None]*np.array([.05,.25,1.])
    return img,p
SUB=6
def frame(i):
    t=i/FPS
    if 0<cam(t)[4]<1 or 0<cam(t+.5/FPS)[4]<1:   # hızlı hareket: 180° obtüratör bulanıklığı
        q=[shot(t+(j/SUB-.5)*.55/FPS) for j in range(SUB)]; img=sum(a for a,_ in q)/SUB; p=q[SUB//2][1]
    else: img,p=shot(t)
    img=img*vig
    # üst scrim (altyazı), omuzlu ton eşleme
    img=img*(1-.45*p*ss(900,150,gy))[...,None]
    img=np.maximum(img,0); img=np.where(img>.6,.6+.4*np.tanh((img-.6)/.4),img)
    img=texts(np.sqrt(img),t)
    g=np.random.default_rng(i).normal(0,.0085,(H,W,1)).astype(np.float32)
    return ((img+g).clip(0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if len(sys.argv)>2:
        for f in map(int,sys.argv[2].split(',')): cv2.imwrite(f'{D}/k{f:03d}.png',frame(f))
    else:
        P=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {FPS} -i - -c:v libx264 -crf 6 -preset veryfast -pix_fmt yuv444p {D}/v.mkv',shell=True,stdin=subprocess.PIPE)
        with Pool(4) as po:
            for f in po.imap(frame,range(N)): P.stdin.write(f.tobytes())
        P.stdin.close(); assert P.wait()==0
