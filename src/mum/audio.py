"""python3 audio.py <dir> — tamamen sentez (telifsiz) ses: a.wav"""
import numpy as np, sys
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; DUR=10.0; N=int(SR*DUR); t=np.arange(N)/SR; IGN,OFF=3.0,8.35
rng=np.random.default_rng(7)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a): return sosfilt(butter(2,a,'low',fs=SR,output='sos'),x)
def env(a,b,x): z=np.clip((x-a)/(b-a),0,1); return z*z*(3-2*z)
dry=np.zeros((N,2)); wet=np.zeros((N,2))
def put(buf,x,at,g=1,pan=0):
    i=int(at*SR)
    for c,k in((0,np.sqrt((1-pan)/2)),(1,np.sqrt((1+pan)/2))):
        idx=(i+np.arange(len(x)))%N; np.add.at(buf[:,c],idx,x*g*k*1.414)   # kuyruk başa sarar: kesintisiz döngü
def piano(f,d=3.2,b=1.):
    x=np.arange(int(d*SR))/SR
    y=sum(np.exp(-x*(1.1+.55*h)*(f/260)**.4)*np.sin(2*np.pi*f*h*np.sqrt(1+.0004*h*h)*x)*b**(h-1)/h**1.7 for h in range(1,8))
    y+=.05*lp(rng.normal(size=len(x)),900)*np.exp(-x*60)
    return y*np.minimum(x/.006,1)*np.clip((d-x)/.4,0,1)
m=lambda n:440*2**((n-69)/12)
# keçe piyano: gergin iki nota -> yanınca majör açılım
for at,n,g in[(0,57,.30),(0,64,.22),(.62,69,.17),(1.24,71,.16),(1.86,72,.15)]: put(wet,piano(m(n),b=.7),at,g,rng.uniform(-.3,.3))
seq=[(3.28,(41,53,60,69),.30),(4.52,(43,55,62,71),.24),(5.76,(48,55,64,72),.28),(7.0,(45,57,60,69),.25)]
for at,ch,g in seq:
    for q,n in enumerate(ch): put(wet,piano(m(n),3.6,.75),at+q*.028,g*(.9 if q else 1),(q-1.5)*.2)
for at,n in[(3.9,76),(4.21,77),(5.14,74),(5.45,79),(6.38,76),(6.69,79),(7.62,72),(7.93,76)]: put(wet,piano(m(n),2.4,.6),at,.13,rng.uniform(-.4,.4))
# kumaş hışırtısı + çekilme whoosh'ları (gidiş / dönüş)
def whoosh(a,b,g):
    d=np.arange(int((b-a)*SR))/SR/(b-a); n=rng.normal(size=len(d))
    put(dry,(bp(n,180,900)*.8+bp(n,900,3200)*.35*d)*np.sin(np.pi*d**1.3)**2,a,g)
whoosh(1.75,2.95,.50); whoosh(8.72,9.98,.42)
# kibrit: sürtme -> parlama -> bas vuruşu
x=np.arange(int(.22*SR))/SR; put(dry,bp(rng.normal(size=len(x)),2200,9000)*(np.minimum(x/.02,1)*(.4+.6*np.abs(np.sin(x*140)))*np.exp(-((x-.14)/.08)**2)),IGN-.2,.55,.15)
x=np.arange(int(1.1*SR))/SR; nz=rng.normal(size=len(x))
put(dry,(bp(nz,900,7000)*np.exp(-x*7)+bp(nz,120,700)*1.1*np.exp(-x*4.5))*np.minimum(x/.012,1),IGN,.75)
x=np.arange(int(1.3*SR))/SR; put(dry,np.sin(2*np.pi*(46*x+22*(1-np.exp(-x*14))/14))*np.exp(-x*3.6)*np.minimum(x/.005,1),IGN+.03,.42)
# çıtırtı
at=IGN+.7
while at<OFF-.05:
    L=int(rng.uniform(.002,.009)*SR); c=rng.normal(size=L)*np.exp(-np.arange(L)/(L*.22)); put(dry,c,at,rng.uniform(.03,.17),rng.uniform(-.6,.6)); at+=rng.exponential(.085)
fire=lp(bp(rng.normal(size=N),70,480),480)*(.8+.3*lp(rng.normal(size=N),6)*30)*env(IGN+.2,IGN+1,t)*(1-env(OFF,OFF+.15,t)); dry+=fire[:,None]*.10
# üfleme
x=np.arange(int(.55*SR))/SR; put(dry,bp(rng.normal(size=len(x)),350,3800)*np.sin(np.pi*np.minimum(x/.55,1)**.7)**1.5,OFF-.28,.75)
# yankı (dairesel)
L=int(2.2*SR); ir=np.stack([lp(rng.normal(size=L),4200)*np.exp(-np.arange(L)/SR*3.1) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
rv=np.zeros_like(wet); src=wet+.22*dry
for c in(0,1):
    y=fftconvolve(src[:,c],ir[:,c]); y=np.pad(y,(0,-len(y)%N)); rv[:,c]=y.reshape(-1,N).sum(0)
mix=wet*.75+dry+rv*.42
mix=np.tanh(mix/np.abs(mix).max()*1.6)*.85
wavfile.write(sys.argv[1]+'/a.wav',SR,(mix*32767).astype(np.int16))
