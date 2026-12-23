"""Tek fotoğraftan plakalar: 9:16 için genişletilmiş tuval, alevsiz plaka, derinlik. Çıktı: <dir>/plates.npz"""
import cv2, numpy as np, sys, os
H=os.path.dirname(os.path.abspath(__file__)); OUT=sys.argv[1]
im=cv2.imread(H+'/assets/mum.jpg').astype(np.float32); h,w=im.shape[:2]
T,B=300,300
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# --- alevi sil: satır satır yatay interpolasyon
pl=im.copy()
for y in range(288,500):
    hw=int(np.interp(y,[288,370,450,500],[14,28,34,36])); a,b=612-hw,612+hw
    L=im[y,a-5:a].mean(0); R=im[y,b:b+5].mean(0); t=np.linspace(0,1,b-a)[:,None]
    row=L*(1-t)+R*t
    keep=ss(9,6,np.abs(np.arange(a,b)-613))[:,None]*(1 if y>=465 else 0)
    pl[y,a:b]=row*(1-keep)+im[y,a:b]*keep
m=np.zeros((h,w),np.float32); m[288:500,576:650]=1; m[462:530,602:626]=0; m=G(m,2)[...,None]
pl=pl*(1-m)+cv2.GaussianBlur(pl,(0,0),1.6)*m+np.random.default_rng(1).normal(0,1.2,pl.shape)*m
# fitil dibindeki kor: söndür
e=im[500:526,602:626]; g=e.mean(2,keepdims=True)*.45
em=(ss(25,70,e[...,2]-e[...,0])*ss(200,150,e[...,1]))[...,None]; pl[500:526,602:626]=e*(1-em)+g*em
# --- üst genişletme
yy=np.clip(np.arange(T,0,-1),0,h-1)
ref=im[yy]; top=ref.copy()
sh=np.roll(ref,330,1); x=np.arange(w,dtype=np.float32)
k=ss(520,610,x)[None,:,None]; top=top*(1-k)+sh*k
dark=np.repeat(G(im,12)[2:3],T,0); k=ss(850,930,x)[None,:,None]; top=top*(1-k)+dark*k
top=G(top,3)
# --- alt genişletme: sağdaki temiz ahşabın dokusu + dip satırların ışığı
p=im[715:965,972:1218]; hf=p-G(p,30); row=np.concatenate([hf,hf[:,::-1]],1); hf=np.tile(row,(1,4,1))[:,:w]
hf=np.concatenate([hf,hf[::-1]],0)[:B]
low=cv2.GaussianBlur(im[935:971],(0,0),sigmaX=60,sigmaY=8)[-1:]; ref_l=im[800:960,985:1210].mean((0,1))
f=ss(0,90,np.arange(B))[:,None,None]
bot=low*(1-f)+(ref_l*.95)*f+hf
Y,X=np.mgrid[0:B,0:w].astype(np.float32); Y+=h
edge=np.sqrt(((X-760)/690)**2+((Y-650)/545)**2)
bot=bot*(1-ss(.985,1.01,edge))[...,None]+np.array([14,18,24],np.float32)*ss(.985,1.01,edge)[...,None]
def ext(a):
    c=np.concatenate([top,a,bot],0)
    for y0,s in((T,10),(T+h,8)):
        b=cv2.GaussianBlur(c[y0-60:y0+60],(0,0),sigmaX=2,sigmaY=s); k=np.exp(-((np.arange(120)-60)/14.)**2)[:,None,None]
        c[y0-60:y0+60]=c[y0-60:y0+60]*(1-k)+b*k
    return c
can=ext(pl)
# --- mum maskesi
gm=np.full((h,w),cv2.GC_BGD,np.uint8)
hull=np.array([[272,500],[300,420],[380,345],[600,308],[760,325],[905,370],[975,500],[965,640],[945,780],[850,890],[700,930],[560,935],[380,880],[318,810],[285,650]])
cv2.fillPoly(gm,[hull],cv2.GC_PR_FGD); cv2.ellipse(gm,(620,500),(300,140),0,0,360,cv2.GC_FGD,-1); cv2.rectangle(gm,(350,520),(880,800),cv2.GC_FGD,-1)
cv2.grabCut(pl.clip(0,255).astype(np.uint8),gm,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
mk=((gm==1)|(gm==3)).astype(np.uint8); mk=cv2.morphologyEx(mk,cv2.MORPH_CLOSE,np.ones((9,9)))
mask=np.zeros(can.shape[:2],np.float32); mask[T:T+h]=mk
# --- derinlik (0 uzak, 1 yakın)
Y,X=np.mgrid[0:can.shape[0],0:w].astype(np.float32); Y-=T
bg=np.interp(Y,[-300,200,520,960,1270],[.0,.08,.32,.72,.95]).astype(np.float32)
cd=np.interp(Y,[310,480,620,930],[.36,.52,.72,.74]).astype(np.float32)
dep=G(bg*(1-mask)+cd*mask,5)
np.savez(OUT+'/plates.npz',can=can.clip(0,255).astype(np.uint8),mask=(G(mask,1.2)*255).astype(np.uint8),dep=dep,T=T)
cv2.imwrite(OUT+'/can.jpg',can); cv2.imwrite(OUT+'/m.jpg',np.hstack([mask*255,dep*255]))
