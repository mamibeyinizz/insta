# Zorunlu hizalama: metin bilinir, her kelimenin başı ve sonu wav2vec2 Türkçe CTC modelinden (hiza/m.onnx, hiza/vocab.json) ölçülür. Girdi ses16.wav (16 kHz mono), çıktı kelime.json
import numpy as np, soundfile as sf, onnxruntime as ort, json
K=''
x,sr=sf.read(K+'ses16.wav',dtype='float32'); 
metin="turist masanıza oturdu menünüzü açtı ama hiçbir şey anlamadı ne yaptı bildiği tek yemeği sipariş etti mezeleri sormadı tatlıları merak etmedi sonuç misafiriniz doydu ama hesabınız yarım kaldı şimdi aynı masayı düşünün aynı turist aynı menü ama bu kez karekodu okuttu kendi dilini seçti mezeleri keşfetti tatlıları gördü hepsinden istedi küar menü ofişılla menünüz yirmi sekiz dilde konuşur peki sizin menünüz kaç dil konuşuyor işletmenizin karını artırmak için bize mesaj atın"
v=json.load(open(K+'hiza/vocab.json')); kel=metin.split()
s=ort.InferenceSession(K+'hiza/m.onnx',providers=['CPUExecutionProvider']); 
g=((x-x.mean())/np.sqrt(x.var()+1e-7))[None]
inp=s.get_inputs()[0]; g=g.astype('float16' if '16' in inp.type else 'float32')
lo=s.run(None,{inp.name:g})[0][0].astype('float64'); lp=lo-np.log(np.exp(lo-lo.max(1,keepdims=True)).sum(1,keepdims=True))-lo.max(1,keepdims=True)
T=len(lp); dt=len(x)/16000/T
tok=[4];wi=[-1]
for i,k in enumerate(kel):
    for c in k: tok.append(v[c]);wi.append(i)
    tok.append(4);wi.append(-1)
S=[0]; W=[-1]; 
for t,w in zip(tok,wi): S+= [t,0]; W+=[w,-1]
N=len(S); D=np.full((T,N),-1e18); B=np.zeros((T,N),int); D[0,0]=lp[0,0]; D[0,1]=lp[0,S[1]]
for t in range(1,T):
    for j in range(N):
        c=[(D[t-1,j],j)]
        if j>0:c.append((D[t-1,j-1],j-1))
        if j>1 and S[j]!=0 and S[j]!=S[j-2]: c.append((D[t-1,j-2],j-2))
        if j>1 and S[j]==0 and S[j-1]==4: c.append((D[t-1,j-2],j-2))
        m=max(c); D[t,j]=m[0]+lp[t,S[j]]; B[t,j]=m[1]
j=N-1 if D[-1,-1]>D[-1,-2] else N-2; yol=[j]
for t in range(T-1,0,-1): j=B[t,j]; yol.append(j)
yol=yol[::-1]; o=[]
for i,k in enumerate(kel):
    f=[t for t,q in enumerate(yol) if W[q]==i]; o.append([k,round(f[0]*dt,2),round((f[-1]+1)*dt+.02,2),round(float(np.mean([lp[t,S[yol[t]]] for t in f])),2)])
json.dump(o,open(K+'kelime.json','w'),ensure_ascii=False); print('  '.join(f'{a}@{b}-{c}({d})' for a,b,c,d in o))
gr=''.join({0:'',4:' '}.get(int(q),[a for a,b in v.items() if b==q][0]) for q in [a for a,b in zip(lp.argmax(1),[-1]+list(lp.argmax(1)[:-1])) if a!=b]); print(gr)
