"""Sahne 1 eğim ölçümü: video karelerinde kart, QR ve mockup kenarlarının eksene göre sapması (derece)."""
import cv2,numpy as np,sys,json,math
D=sys.argv[1]
def ang(pts,vertical=False):
    p=np.array(pts,np.float32).reshape(-1,1,2)
    vx,vy,_,_=cv2.fitLine(p,cv2.DIST_L2,0,0.01,0.01).ravel()
    a=math.degrees(math.atan2(vy,vx)) if not vertical else math.degrees(math.atan2(vx,vy))
    if a>90:a-=180
    if a<-90:a+=180
    return a
def subpix(prof):  # profil içinde en güçlü gradyanın alt-piksel konumu
    g=np.abs(np.diff(prof.astype(np.float32)))
    k=int(g.argmax())
    if 0<k<len(g)-1:
        a,b,c=g[k-1],g[k],g[k+1];den=a-2*b+c
        off=0.5*(a-c)/den if den!=0 else 0
    else: off=0
    return k+0.5+off
res={'card':[],'qr':[],'mockup':[]}
for i in range(1,127):
    im=cv2.imread(f'{D}/f{i:04d}.png');g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    t=(i-1)/30
    # --- KART (t<2.0): krem zemin / koyu masa kenar geçişleri, köşe yuvarlaklarından 90px içeride
    if t<2.0:
        m=(g>150).astype(np.uint8)
        cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        c=max(cs,key=cv2.contourArea);x,y,w,h=cv2.boundingRect(c)
        P=c.reshape(-1,2);mg=90
        top=[p for p in P if p[1]<y+3 and x+mg<p[0]<x+w-mg]
        bot=[p for p in P if p[1]>y+h-4 and x+mg<p[0]<x+w-mg]
        lef=[p for p in P if p[0]<x+3 and y+mg<p[1]<y+h-mg]
        rig=[p for p in P if p[0]>x+w-4 and y+mg<p[1]<y+h-mg]
        # alt-piksel: yatay kenarlar için sütun başına geçiş, dikey için satır başına
        def hedge(x0,x1,ya,yb):
            pts=[]
            for xx in range(x0,x1,4):
                pts.append((xx,ya+subpix(g[ya:yb,xx])))
            return pts
        def vedge(y0,y1,xa,xb):
            pts=[]
            for yy in range(y0,y1,4):
                pts.append((xa+subpix(g[yy,xa:xb]),yy))
            return pts
        A=[ang(hedge(x+mg,x+w-mg,y-8,y+8)),ang(hedge(x+mg,x+w-mg,y+h-8,y+h+8)),
           ang(vedge(y+mg,y+h-mg,x-8,x+8),True),ang(vedge(y+mg,y+h-mg,x+w-8,x+w+8),True)]
        res['card'].append((i,[round(a,3) for a in A]))
        # --- QR: finder desenleri (koyu), kartın içinde ROI; üst/sol kenar doğruları
        roi=g[y:y+h,x:x+w]
        dk=(roi<90).astype(np.uint8)
        # QR bölgesi: kart içinde en büyük koyu kümenin kutusu (metin/logo hariç) -> beyaz kutu kontur
        wm=(roi>250).astype(np.uint8);cs2,_=cv2.findContours(wm,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        c2=[q for q in cs2 if cv2.contourArea(q)>60000]
        if c2:
            qx,qy,qw,qh=cv2.boundingRect(max(c2,key=cv2.contourArea))
            # beyaz kutu (QR sessiz bölgesi) kenarları: kart kremi (≈245) ile fark çok az; bu yüzden siyah modül sınırı
            sub=dk[qy:qy+qh,qx:qx+qw];ys,xs=np.nonzero(sub)
            x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
            cs_=np.arange(x0,x1+1);tops=[];bots=[]
            for cx in range(x0,x1+1,2):
                col=np.nonzero(sub[:,cx])[0]
                if len(col):tops.append((cx,col.min()))
            lefts=[]
            for ry in range(y0,y1+1,2):
                row=np.nonzero(sub[ry])[0]
                if len(row):lefts.append((row.min(),ry))
            # üst kenar: yalnızca bitişik modül satırı en üst olanlar (finder üst kenarı) -> y==y0 civarı
            tp=[p for p in tops if p[1]<=y0+1];lf=[p for p in lefts if p[0]<=x0+1]
            res['qr'].append((i,[round(ang(tp),3) if len(tp)>20 else None,round(ang(lf,True),3) if len(lf)>20 else None]))
    # --- MOCKUP (2.0<=t<3.3): bezel dış kenarı = parlak halka (~#74747e) + ardından düz bezel (~#2b2b31) platosu
    if 2.05<=t<3.3:
        H,Wd=g.shape
        def find(r,rev):
            n=len(r);rng=range(n-1,11,-1) if rev else range(0,n-12)
            for k in rng:
                seg=[r[k-j] if rev else r[k+j] for j in range(0,12)]
                if abs(seg[0]-116)<14 and abs(seg[1]-116)<20 and all(abs(v-44)<9 for v in seg[3:11]):
                    return k
            return None
        def sub(r,k,rev):
            lo=max(0,k-6);hi=min(len(r),k+7);return lo+subpix(r[lo:hi])
        L=[];R=[]
        for yy in range(int(H*0.3),int(H*0.7),6):
            r=g[yy].astype(np.int32)
            a=find(r,False);b=find(r,True)
            if a is not None:L.append((sub(r,a,False),yy))
            if b is not None:R.append((sub(r,b,True),yy))
        T=[];B=[]
        if len(L)<=10 or len(R)<=10: continue
        xl=int(np.mean([p[0] for p in L]))+90;xr=int(np.mean([p[0] for p in R]))-90
        for xx in range(xl,xr,6):
            r=g[:,xx].astype(np.int32)
            a=find(r,False);b=find(r,True)
            if a is not None:T.append((xx,sub(r,a,False)))
            if b is not None:B.append((xx,sub(r,b,True)))
        def trim(P,ax):
            m=np.median([p[ax] for p in P]);return [p for p in P if abs(p[ax]-m)<=3]
        if len(L)>10 and len(R)>10 and len(T)>10 and len(B)>10:
            L,R,T,B=trim(L,0),trim(R,0),trim(T,1),trim(B,1)
        if min(len(L),len(R),len(T),len(B))>=40 and np.mean([p[1] for p in B])<1885 and np.mean([p[1] for p in T])>15 and np.mean([p[0] for p in L])>15 and np.mean([p[0] for p in R])<1065:res['mockup'].append((i,[round(ang(L,True),3),round(ang(R,True),3),round(ang(T),3),round(ang(B),3)]))
out={}
for k,v in res.items():
    vals=[abs(a) for _,A in v for a in A if a is not None]
    out[k]={'frames':len(v),'olculen_acı_sayısı':len(vals),'maks_derece':round(max(vals),3) if vals else None,'ort_derece':round(float(np.mean(vals)),3) if vals else None,
            'ilk_son_kare':[v[0][0],v[-1][0]] if v else None}
print(json.dumps(out,indent=1,ensure_ascii=False))
json.dump(res,open(sys.argv[2],'w'))
