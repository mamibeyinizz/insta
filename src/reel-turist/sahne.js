/* seek(t): karenin tamamı zamandan hesaplanır, durum tutulmaz. Dört ürün kartı baştan sona aynı nesnedir; telefon, masa, adisyon satırı ve dil kartı düzenleri arasında biçim değiştirir.
   Kelime zamanları ses.mp3'ten ölçüldü (arac/hizala.py). hik(t): 5. sahnede hikâye zamanı geri sarılır. */
const W=1080,H=1920;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mx=(a,b,x)=>a+(b-a)*x;
const dz=x=>x, yum=x=>x*x*(3-2*x), cik=x=>1-Math.pow(1-x,4), gir=x=>x*x*x, io=x=>x<.5?8*x*x*x*x:1-Math.pow(-2*x+2,4)/2, io3=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const p=(t,a,d,e=cik)=>e(cl((t-a)/d));
const yay=(t,a,d=.62)=>{const x=cl((t-a)/d);return x<=0?0:x>=1?1:1-Math.exp(-6.2*x)*Math.cos(9.2*x)*(1-x*x*x);};
const tep=(t,a,d)=>{const x=(t-a)/d;return x<=0||x>=1?0:Math.sin(Math.PI*x);};                                   /* 0→1→0 vurgu */
const ara=(t,a,b,g=.25,c=.25)=>p(t,a,g,yum)*(1-p(t,b,c,yum));                                                     /* aralık boyunca 1 */
const el=(ust,cls='',html='',st='',tag='div')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;e.style.cssText=st;ust.appendChild(e);return e;};
const G=(e,v)=>{e.style.opacity=v;e.style.visibility=v<=.002?'hidden':'visible';};
const renk=(a,b,x)=>`rgb(${a.map((v,i)=>Math.round(mx(v,b[i],x)))})`, KREM=[244,241,232], renkA=(a,b,x)=>a.map((v,i)=>mx(v,b[i],x)), ORMAN=[13,43,34], ALTIN=[201,168,76], ADK=[245,240,232], KOYU=[18,49,40];
const rast=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const dunya=document.getElementById('dunya'), basliklar=document.getElementById('basliklar');
/* yer: sahnede konum + ortak dönme merkezi (ox,oy). Aynı merkezi paylaşan nesneler (telefon ile içindeki kartlar) tek cisim gibi döner. */
const Y=(e,r)=>{e.style.width=r.w+'px';e.style.height=r.h+'px';e.style.transformOrigin=`${r.ox-r.x}px ${r.oy-r.y}px`;e.style.transform=`translate(${r.x}px,${r.y}px) perspective(2400px) translateZ(${r.z||0}px) rotateX(${r.rx||0}deg) rotateY(${r.ry||0}deg) rotateZ(${r.rz||0}deg) scale(${r.sc??1})`;};
const mrk=r=>({...r,ox:r.x+r.w/2,oy:r.y+r.h/2});
const kar=(a,b,x)=>{const o={};x=cl(x);for(const k in a)o[k]=typeof a[k]==='number'?mx(a[k],b[k]??a[k],x):a[k];return o;};
const an=[], nesne=(e,gor,f)=>an.push(t=>{const on=gor(t);e.style.display=on?'':'none';if(on)f(t);});
const kutu=(cls='k',html='',st='')=>el(dunya,cls,html,st);
const im=(ust,ad,x,y,w,h,st='')=>el(ust,'a',`<img src="varlik/${ad}.webp">`,`left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st}`);

/* ── zaman ── */
const GS=14.72, TK=[[GS,GS],[14.88,14.1],[15.02,13.0],[15.14,12.4],[15.42,10.9],[15.66,10.0],[15.82,7.6],[16.06,6.96],[16.36,6.34],[16.52,5.9],[16.62,5.42],[16.78,5.33],[17.42,4.5]];
const ters=t=>{if(t<=GS)return t;for(let i=1;i<TK.length;i++)if(t<=TK[i][0]){const[a,b]=TK[i-1],[c,d]=TK[i];return mx(b,d,(t-a)/(c-a));}return 4.5;};
const hik=t=>t<GS-.06?t:(ters(t-.05)+ters(t-.025)+ters(t)+ters(t+.025)+ters(t+.05))/5;
const CEV=18.05, QRY=CEV+.32, SAC=19.62, DON=20.38, DAL=21.04, IK=t=>t>=QRY;   /* telefon arkasını döner · karekod · kareler saçılır · ekran tamam · dil dalgası · ikinci yarı mı */
const SIK=22.0, INIS=[22.8,23.3,23.8,24.3], UC=INIS.map(q=>q-.6);        /* telefon küçülür · kartların adisyona indiği / ayrıldığı anlar */
const BUY=24.36, DIL=25.72, SOR=29.7, DUG=31.82, SURE=36.4;
const sakin=t=>1-ara(t,19.25,20.42,.3,.4), sal=t=>Math.sin(t*.9)*sakin(t);

/* ── zemin ── */
const motif=(()=>{const c=document.getElementById('motif').getContext('2d'), r=rast(77);
  const m=[...Array(64)].map(()=>({x:r()*1240-80,y:r()*2300-190,b:r()>.72?46:26,d:.25+r()*.75,o:.018+r()*.04}));
  return (t,ky)=>{c.clearRect(0,0,W,H);m.forEach(q=>{const y=((q.y-t*13*q.d-ky*q.d+190)%2300+2300)%2300-190, x=((q.x+80+Math.sin(t*.22+q.y)*16*q.d)%1240+1240)%1240-80;c.fillStyle=`rgba(244,241,232,${q.o})`;c.beginPath();c.roundRect(x,y,q.b,q.b,q.b*.2);c.fill();});};})();

/* ── başlıklar ── */
const BAS=[[['Turist menünüzü','okuyamıyor.'],-1,4.42],[['Bildiğini','söyledi.'],4.64,10.08],[['Tek ürün,','320 ₺.'],10.45,13.08],[['Hesap','yarım kaldı.'],13.32,GS-.02],
  [['Aynı turist,','aynı menü.'],16.5,18.86],[['Kendi dilini','seçti.'],19.12,21.86],[['Okudu,','istedi.'],22.08,24.18],[['Aynı masa,','dolu hesap.'],24.42,25.66]];
BAS.forEach(([l,a,b])=>{const e=el(basliklar,'b',`<p>${l.map(q=>`<span><u>${q}</u></span>`).join('')}</p>`), u=[...e.querySelectorAll('u')];
  nesne(e,t=>t>=a-.02&&t<b+.34,t=>{const c=p(t,b,.3,io3);u.forEach((q,i)=>{const g=a<0?1:p(t,a+i*.07,.44);q.style.opacity=c>.6?0:1;q.style.transform=`translateY(${mx(118,0,g)-150*c}%)`;});});});

/* ── masa: kartların açıldığı yüzey (çizim) ── */
(()=>{const e=kutu('k',`<div class="a" style="inset:0;border-radius:64px;background:linear-gradient(170deg,#275241,#1b3d30 60%,#173226);box-shadow:0 0 0 3px #f4f1e81f inset,0 90px 140px #04140ea0"></div>`),n=[[-26,.24],[-26,.62],[1,.24],[1,.62]].map(([s,f])=>el(e,'a','',`${s<0?'left:-34px':'right:-34px'};top:${f*100}%;width:26px;height:210px;border-radius:13px;background:#2c5a48`));
  const v=t=>{const T=hik(t);return t<QRY?p(T,4.62,.7,yum)*(1-.55*p(T,10.4,.6,yum)):t<20.6?1:(1-.55*p(t,BUY,.5,yum));};
  nesne(e,t=>t<DIL+.6,t=>{const T=hik(t),o=(t<QRY?v(t):v(t)*(t<20.6?p(t,QRY,.3,yum):1))*(1-p(t,DIL,.4,yum));
    const m=IK(t)?p(t,SIK,.32,io3):0;Y(e,{...mrk({x:92,y:450,w:896,h:800-110*m}),z:mx(-420,0,t<QRY?p(T,4.6,.8):1)-500*p(t,DIL,.6),rx:5,ry:sal(t)*1.1});G(e,o);});})();

/* ── telefon ── */
const TEL=(t)=>{const T=hik(t);let s,y,z=0,rx,ry,rz,o=1,roll,ch=844,m=0;const w=sal(t);
  if(!IK(t)){const a=p(T,1.62,.85,io3),g=p(T,4.56,.8,io3);s=mx(1.8,2.06,a);roll=145*p(T,.8,1.1,io3);y=mx(462,444,a);z=-1250*g;rx=mx(4,1.5,a)+14*g;ry=mx(-19,-6,p(T,0,1.7,yum))+4.5*a+1.4*w;rz=mx(-1.6,0,a);o=1-p(T,4.86,.4,yum);
    ry-=90*p(t,CEV,.34,x=>x*x);}
  else{m=p(t,SIK,.32,io3);const g=p(t,BUY-.02,.4,io3);s=mx(1.96,1.28,m);ch=mx(844,537,m);roll=145;y=mx(446,442,m)-170*g;z=-900*g;rx=1.2*m;ry=1.5*w*p(t,DON,.6,yum);rz=0;o=1-p(t,BUY-.02,.2,yum);}
  const b=7.4*s,w0=390*s+2*b,h0=ch*s+2*b;return{s,b,ch,m,roll,o,...mrk({x:540-w0/2,y:y+w*4,w:w0,h:h0}),z,rx,ry,rz};};
/* dil değişince sitedeki Almanca börek kartları iki satıra uzar */
const DZ=t=>IK(t)?p(t,DAL+.02,.18,io3):0, KH=(i,d)=>mx(M[KOD[i]].tr.kart[1],M[KOD[i]].de.kart[1],d), YK=(i,d)=>{let y=226;for(let j=0;j<i;j++)y+=KH(j,d)+10;return y;};
(()=>{const k=kutu('k','','transform-style:preserve-3d'),kat=[];for(let i=15;i>=0;i--)kat.push(el(k,'tl','',`background:${i===0?'#141513':i<3?'#8d8a7c':i<13?'#3a3b37':'#77756a'};transform:translateZ(${-i*2.6}px)${i===15?';box-shadow:0 70px 120px #020c08a8':''}`));
  const e=el(k,'ekran','','transform:translateZ(.6px)'),cz=el(k,'tl','','box-shadow:inset 0 0 0 3px #8d8a7c80;transform:translateZ(.9px)');
  const ic=el(e,'a','','left:0;top:0;width:390px'),arac=im(ic,'gercek/arac-tr',0,0,0,0),nav=im(ic,'gercek/nav-tr',0,0,0,0),ekk=[1,2,3].map(i=>im(ic,`gercek/ek${i}-tr`,0,0,0,0)),ekf=[1,2,3].map(i=>im(ic,`gercek/ek${i}-tr`,0,0,0,0,'clip-path:inset(0 70.1% 0 0);-webkit-mask-image:linear-gradient(#0000 26%,#000 44%);mask-image:linear-gradient(#0000 26%,#000 44%)')),ust=im(e,'gercek/ust-tr',0,0,0,0),
    dl=['TR','DE'].map(q=>el(e,'a',q,'color:#C9A84C;font-weight:800;text-align:center')),hal=el(e,'a','','border-radius:50%'),par=el(e,'a','','inset:0;background:linear-gradient(115deg,#ffffff1c 0,#ffffff08 24%,#fff0 40%)');
  const k2=(q,s,x,y,w,h)=>{q.style.left=x*s+'px';q.style.top=y*s+'px';q.style.width=w*s+'px';q.style.height=h*s+'px';};
  k.dataset.tel=1;
  nesne(k,t=>{const h=TEL(t);return h.o>.002&&(t<QRY||t>19.86);},t=>{const h=TEL(t),{s,b}=h;Y(k,h);G(k,h.o*(t>19&&t<DON?p(t,19.88,.24,yum):1));const r=46*s/2.12*1.0;kat.concat(cz).forEach(q=>q.style.setProperty('--r',r*1.0+'px'));
    e.style.left=e.style.top=b+'px';e.style.width=390*s+'px';e.style.height=h.ch*s+'px';e.style.borderRadius=r-b+'px';const ici=t>19&&t<DON?0:1;[ic,ust,...dl,hal].forEach(q=>q.style.visibility=ici?'visible':'hidden');
    k2(arac,s,0,71-h.roll,390,70);k2(nav,s,0,141-h.roll,390,69);ekk.forEach((q,i)=>{k2(q,s,16,YK(4,DZ(t))+i*108-h.roll,358,98);k2(ekf[i],s,16,YK(4,DZ(t))+i*108-h.roll,358,98);const u=p(hik(t),.8,.6,yum);q.style.opacity=1-.12*u;q.style.filter=u?`blur(${10*u}px) brightness(${1-.35*u})`:'none';});ekf.forEach(q=>q.style.opacity=IK(t)?0:1);if(IK(t))ekk.forEach(q=>q.style.opacity=0);k2(ust,s,0,0,390,71);
    const d=p(t,DAL+.1,.3,io3);dl.forEach((q,i)=>{k2(q,s,7,10.5,44,44);q.style.lineHeight=44*s+'px';q.style.fontSize=15*s+'px';q.style.transform=`rotateX(${i?90-180*Math.max(0,d-.5):180*Math.min(.5,d)}deg)`;q.style.transform=i?`scaleY(${cl(d*2-1)})`:`scaleY(${cl(1-d*2)})`;});
    k2(hal,s,7,10.5,44,44);const f=ara(t,20.12+.26,21.2,.12,.2);hal.style.boxShadow=`0 0 0 ${5*f}px #C9A84C,0 0 ${40*f}px #C9A84C`;});
  /* telefonun altı zemine karışır */
  const sn=kutu('k','','width:1680px;height:900px;background:linear-gradient(180deg,#0d2b2200 0,#0d2b22e8 34%,#0d2b22 48%)');
  nesne(sn,t=>TEL(t).o>.002&&(t<QRY||t>19.7),t=>{const h=TEL(t),T=hik(t);sn.style.transform=`translate(-300px,${mx(1560,1500,IK(t)?1:p(T,1.6,.9,yum))}px)`;G(sn,(IK(t)?p(t,19.7,.5,yum)*(1-h.m):1)*Math.pow(h.o,2));sn.style.zIndex=t>19&&t<SIK?6:2;});})();

/* ── adisyon (çizim): kısa (tek satır) → büyük (satırlar sırayla) → telefonun altında dört satır ── */
const A2={x:100,w:880,ust:0,sat:92,pay:12,tot:84,yb:1,yt:40,yf:60,k:76,ns:38/14.88,ps:40/16.32,n:1}, A3={x:100,w:880,ust:128,sat:156,pay:26,tot:170,yb:46,yt:52,yf:128,k:112,ns:38/14.88,ps:42/16.32,n:4}, A7={x:100,w:880,ust:0,sat:62,pay:8,tot:70,yb:1,yt:40,yf:58,k:54,ns:36/14.88,ps:38/16.32,n:4};
const boy=a=>2*a.pay+a.ust+a.n*a.sat+a.tot, yer=(a,y)=>({...a,h:boy(a),y:y??978-boy(a)/2});
const IZG={x:100,y:834,w:880,h:662}, PAD=40, ADI=t=>{const T=hik(t),w=sal(t);let r,o=1,g;
  if(!IK(t)){g=p(T,5.9,.6);const n=1+p(T,11.82,.22,yum)+p(T,12.07,.22,yum)+p(T,12.32,.22,yum);r=kar(yer(A2,1290),yer({...A3,n}),p(T,10.36,.7,io3));r.y+=660*(1-g);o=p(T,5.9,.1,yum);r.rx=mx(-24,0,g)+1.5;r.ry=w*1.2;r.z=0;}
  else{g=p(t,22.12,.34,io3);r=kar(yer(A7,1162),yer(A3),p(t,BUY+.08,.6,io3));r.y+=760*(1-g);o=p(t,22.14,.08,yum);r.rx=mx(-24,0,g)+1.2;r.ry=w*1.2;r.z=60*tep(t,BUY+.08,.6);}
  r.y+=Math.sin(t*1.05+1)*2;return{...mrk(r),o};};
const SAT=(a,j)=>({x:a.x+PAD,y:a.y+a.pay+a.ust+j*a.sat,w:a.w-2*PAD,h:a.sat});
const KOD=['adana','sigara','pacanga','kunefe'], FIY=[320,95,140,160];
/* toplam tek adımda değişir */
const tut=t=>IK(t)?FIY.reduce((s,f,i)=>s+(t>=INIS[i]?f:0),0):hik(t)>=6.93?320:0;
/* ikinci yarıda satırlar alttan yukarı dolar: uçan kart dolu satırın üstünden geçmez */
const URUN=(t,j)=>IK(t)?3-j:j, dolu=(t,j)=>IK(t)?p(t,INIS[3-j]-.1,.1,yum):j?0:p(hik(t),6.86,.1,yum);
(()=>{const e=kutu('k'),kg=el(e,'kagit'),ds=el(e,'dis'),ic=el(e,'a','','inset:0;color:#0D2B22'),bs=el(ic,'a','Adisyon','font-weight:800;letter-spacing:-1px;white-space:nowrap'),cz=el(ic,'a','','height:4px;background:#0D2B22;border-radius:2px'),
    S=KOD.map(()=>{const s=el(ic,'a');return{s,v:el(s,'a','','inset:0;border-radius:18px;background:#C9A84C3d;transform-origin:0 50%'),a:el(s,'kesk'),b:el(s,'kes'),c:el(s,'kes'),k:el(s,'kir'),z:el(s,'a','','height:2px;background:#0D2B2224')};}),
    tb=el(ic,'a','Toplam','font-weight:800;letter-spacing:-1px;white-space:nowrap'),tt=el(ic,'a','','font-weight:800;letter-spacing:-.035em;white-space:nowrap;text-align:right;transform-origin:100% 60%'),
    ck=el(S[0].s,'a','<svg viewBox="0 0 72 72" width="100%" height="100%"><circle cx="36" cy="36" r="35" fill="#0D2B22"/><path d="M20 37l11 11 22-23" fill="none" stroke="#F4F1E8" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1"/></svg>','width:72px;height:72px'), cp=ck.querySelector('path');
  nesne(e,t=>(hik(t)>=5.88&&t<17)||(t>=22.03&&t<SOR),t=>{const a=ADI(t),T=hik(t),u=p(t,DIL+.04,.6,io3); let r=mrk(kar(a,{...a,...IZG},u));r.z=(a.z||0)-90*Math.sin(Math.PI*u);Y(e,r);G(e,a.o);e.style.zIndex=u>0?2:4;
    const kr=t<DIL?renk(KREM,KREM,0):renk(KREM,KOYU,p(t,DIL+.05,.15,yum));kg.style.background=kr;kg.style.borderRadius=u?`26px 26px ${26*u}px ${26*u}px`:'';kg.style.boxShadow=`0 50px 100px #04140e80,0 0 0 2px rgba(244,241,232,${.18*u})`;ds.style.top=r.h-1+'px';G(ds,1-p(t,DIL,.12,yum));G(ic,1-p(t,DIL,.12,yum));
    bs.style.cssText+=`;left:${PAD+4}px;top:${a.pay}px;font-size:46px;line-height:124px`;G(bs,cl((a.ust-96)/30));cz.style.cssText+=`;left:${PAD}px;right:${PAD}px;top:${a.pay+a.ust-6}px`;G(cz,cl(a.ust/70)**2);
    S.forEach((q,j)=>{const sr=SAT(a,j),o=1-dolu(t,j),kk=a.k,gor=cl((a.n-j-.6)/.4);q.s.style.cssText=`left:${PAD}px;top:${a.pay+a.ust+j*a.sat}px;width:${sr.w}px;height:${a.sat}px`;G(q.s,gor);const bo=(a.sat-kk)/2;
      q.a.style.cssText=`left:6px;top:${bo}px;width:${kk}px;height:${kk}px;display:none`;q.b.style.cssText=`left:6px;top:${a.sat/2+Math.min(10,a.sat/12)}px;width:${[300,250,390,330][j]+kk+24}px`;q.c.style.cssText=`right:10px;top:${a.sat/2+Math.min(10,a.sat/12)}px;width:110px`;[q.a,q.b,q.c].forEach(z=>G(z,o*gor));q.z.style.cssText=`left:0;right:0;bottom:0;opacity:${j<a.n-1?1:0}`;
      const kt=[0,13.52,13.68,13.84][j],kv=j&&!IK(t)?p(T,kt,.16,yum):0;q.k.style.cssText=`left:-12px;right:-12px;top:9px;bottom:9px;transform:scale(${mx(1.09,1,yay(T,kt,.4))})`;G(q.k,kv*gor);
      if(kv)[q.a,q.b,q.c].forEach(z=>z.style.borderColor=`rgba(${renk(ORMAN,[214,59,59],kv).slice(4,-1)},${mx(.35,.75,kv)})`);
      const vu=IK(t)?Math.max(tep(t,INIS[3-j],.5),ara(t,24.9+j*.1,25.1+j*.1,.12,.2)):j?0:Math.max(tep(T,6.93,.5),ara(T,11.3,11.9,.15,.25));G(q.v,vu);q.v.style.left='-12px';q.v.style.right='-12px';q.v.style.top=q.v.style.bottom='4px';});
    /* "misafiriniz doydu": Adana satırına onay */
    const on=!IK(t)&&T>=11.3, m=M.adana.tr;ck.style.cssText+=`;left:${a.k+30+m.adr[2]*a.ns+34}px;top:${a.sat/2-36}px;transform:scale(${yay(T,11.3,.5)})`;G(ck,on?1:0);cp.style.strokeDashoffset=1-p(T,11.42,.3,yum);
    const ty=a.pay+a.ust+a.n*a.sat,th=a.tot;tb.style.cssText+=`;left:${PAD+6}px;top:${ty}px;font-size:${a.yt}px;line-height:${th}px`;
    const vu=IK(t)?INIS.reduce((s,q)=>s+.16*tep(t,q,.3),0)+.07*tep(t,25.0,.5):.14*tep(T,6.93,.4)+.09*tep(T,10.62,.5)+.07*tep(T,12.9,.5);
    tt.style.cssText+=`;right:${PAD+8}px;top:${ty}px;font-size:${a.yf}px;line-height:${th}px;transform:scale(${1+vu})`;tt.textContent=tut(t)+' ₺';});})();

/* ── ürün kartları ── */
const KS=2;                                                                                                       /* yazı katmanlarının çevresindeki pay (css px) */
const kTel=(i,h,d)=>{const s=h.s,a=M[KOD[i]].tr,b=M[KOD[i]].de,H=KH(i,d);return{x:h.x+h.b+16*s,y:h.y+h.b+(YK(i,d)-h.roll)*s,w:358*s,h:H*s,ox:h.ox,oy:h.oy,z:h.z,rx:h.rx,ry:h.ry,rz:h.rz,fx:s,fy:s,fw:106*s,fh:(H-2)*s,r1:13*s,r2:0,r3:0,r4:13*s,pr:14*s,pa:1,cv:.2,nx:119*s,ny:mx(a.adr[1],b.adr[1],d)*s,ns:s,px:119*s,py:mx(a.fir[1],b.fir[1],d)*s,ps:s,ca:1,cs:s,ink:0,sh:0,wr:0};};
/* masada: 2×2 (eşit aralıklı, masanın içinde); Adana gidince kalan üçü yan yana */
const MS=[[120,466],[552,466],[120,862],[552,862]], YAN3=[0,2,0,1];
const masaKart=(t,i,x,y,w,h,fh,ny,py)=>({...mrk({x,y:y+Math.sin(t*1.1+i*1.7)*3,w,h}),z:0,rx:4,ry:1.4*sal(t+i*.6),rz:0,fx:0,fy:0,fw:w,fh,r1:28,r2:28,r3:0,r4:0,pr:28,pa:1,cv:.3,nx:28,ny,ns:40/14.88,px:28,py,ps:44/16.32,ca:0,cs:2.6,ink:0,sh:1,wr:1});
const kMasa=(i,t)=>masaKart(t,i,MS[i][0],MS[i][1],408,372,204,212,308), kUc=(i,t)=>masaKart(t,i,122+YAN3[i]*284,622,264,462,264,282,394);
const kSat=(i,t)=>{const a=ADI(t),r=SAT(a,IK(t)?3-i:i),g=FI(i)[2]*a.ps;return{x:r.x,y:r.y,w:r.w,h:r.h,ox:a.ox,oy:a.oy,z:a.z,rx:a.rx,ry:a.ry,rz:0,fx:6,fy:(r.h-a.k)/2,fw:a.k,fh:a.k,r1:14,r2:14,r3:14,r4:14,pr:16,pa:0,cv:0,nx:a.k+30,ny:(r.h-18*a.ns)/2,ns:a.ns,px:r.w-g-10,py:(r.h-21*a.ps)/2,ps:a.ps,ca:0,cs:2.2,ink:1,sh:0,wr:0};};
/* adisyona girmeden önce öne çıkan büyük hâl: ad ve fiyat ≥34 px */
const kPop=(i,d)=>{const s=2.29,r=kTel(i,{x:0,y:0,b:0,s,roll:0,ox:0,oy:0,z:0,rx:0,ry:0,rz:0},d);return{...r,x:540-r.w/2,y:790-r.h/2,ox:540,oy:790,cv:.4,sh:1};};
const FI=i=>M[KOD[i]].tr.fir;
/* harf karıştırma: yalnız kendi harfleri, boşluklar yerinde */
const karis=(h,tohum)=>{const r=rast(tohum),d=h.map((q,i)=>q[0].trim()?i:-1).filter(i=>i>=0);let s;for(let k=0;k<60;k++){s=[...d];for(let i=s.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[s[i],s[j]]=[s[j],s[i]];}if(s.every((v,i)=>h[v][0].toLowerCase()!==h[d[i]][0].toLowerCase()))break;}
  let x=h[0][1],k=0,bos=1e9;const X=[],yz=[];h.forEach((q,i)=>{if(!q[0].trim()){if(bos>1e8)bos=x+q[3];x+=q[3];yz.push(' ');return;}const v=s[k++];X[v]=x;x+=h[v][3];yz.push(h[v][0]);});return{X,bos,yz:yz.join('')};};
const COZ=5.46;                                                                                                   /* yalnız Adana Kebap yeniden okunur olur */
window.KARISIK=[];
const kartYap=(kod,i,kal)=>{const m=M[kod].tr,md=M[kod].de,e=kutu('k'),pl=el(e,'pl'),ft=el(e,'ft',`<img src="varlik/foto-${kod}.webp">`),kn=el(e,'a','','inset:0');
  const kat=(k,q,c)=>{const z=el(e,'m');z.style.webkitMaskImage=z.style.maskImage=`url(${YZ[k]})`;z.style.background=c||'';z.r=q;return z;};
  const ad={tr:kat(kod+'-ad-tr',m.adr),de:kat(kod+'-ad-de',md.adr),kisa:md.kr?kat(kod+'-ad-de-kisa',md.kr):null},ac={tr:kat(kod+'-ac-tr',m.acr,'#8b8984'),de:kat(kod+'-ac-de',md.acr,'#8b8984')},fi=kat(kod+'-fiyat-tr',m.fir);
  const g=(ad,r)=>{const z=im(e,'gercek/'+ad,0,0,0,0);z.r=r;return z;},su={tr:g(kod+'-sure-tr',m.sur),de:g(kod+'-sure-de',md.sur)},ok=g('adana-ok-tr',m.okr),rz=m.rzr[2]?{tr:g(kod+'-rozet-tr',m.rzr),de:g(kod+'-rozet-de',md.rzr)}:{};
  e.appendChild(kn);const hf=el(e,'hf'),kA=karis(m.adh,[31,7,1187,53][i]),kC=karis(m.ach,[211,97,43,19][i]);if(!kal)KARISIK.push(kA.yz,kC.yz);
  const rs=rast(90+i),harf=(h,X,w,fs,cls)=>h.map((q,j)=>q[0].trim()?{c:q[0],x0:q[1],x1:X?X[j]:q[1],y:q[2],w:q[3],h:q[4],d:rs(),e:el(hf,'',q[0],`font-weight:${w};letter-spacing:0;color:${cls}`,'i'),fs}:null).filter(Boolean);
  const A=harf(m.adh,kA.X,700,14.88,'#F5F0E8'),C=harf(m.ach,kC.X,400,12.8,'#8b8984'),D=harf(md.adh,null,700,14.88,'#F5F0E8');
  /* masada ad iki satır: boşluktan sonrası alta geçer */
  const sx=(m.adh.find(q=>!q[0].trim())), bos0=sx?sx[1]+sx[3]:1e9;A.forEach(q=>{q.l0=q.x0>=bos0-.5?1:0;q.l1=q.x1>=kA.bos-.5?1:0;q.b0=q.l0?q.x0-bos0+m.adr[0]:q.x0;q.b1=q.l1?q.x1-kA.bos+m.adr[0]:q.x1;});
  D.forEach((q,j)=>{const s=A.slice().sort((a,b)=>a.x1-b.x1);q.k=s[Math.round(j*(s.length-1)/(D.length-1))];});
  const hy=(q,s,ox,oy,x,y,op,tr,c)=>{const z=q.e.style;z.fontSize=q.fs*s+'px';z.lineHeight=q.h*s+'px';z.height=q.h*s+'px';z.transform=`translate(${ox+x*s}px,${oy+y*s}px) ${tr||''}`;z.opacity=op;z.visibility=op<.01?'hidden':'visible';if(c)z.color=c;};
  const kon=(z,ox,oy,s,o)=>{const r=z.r;z.style.left=ox-KS*s+'px';z.style.top=oy-KS*s+'px';z.style.width=(r[2]+2*KS)*s+'px';z.style.height=(r[3]+2*KS)*s+'px';G(z,o);};
  /* karttan satıra: önce fiyat sağa açılır, sonra ad ile fiyat aynı hizaya iner; yazılar birbirinin üstünden geçmez */
  const uc=(a,b,f)=>{const o=kar(a,b,f),x=yum(cl(f/.3)),y=yum(cl((f-.45)/.55)),g=FI(i)[2]*o.ps;if(b.nx>a.nx)o.nx=mx(a.nx,b.nx,yum(cl(f/.6)));o.px=Math.min(mx(a.px,b.px,x),o.w-g-14);o.ny=Math.min(mx(a.ny,b.ny,y),o.h-18*o.ns*(1+o.wr)-7);o.py=Math.min(mx(a.py,b.py,y),o.h-21*o.ps-5);return o;};
  const REC=t=>{const T=hik(t),h=TEL(t),d=DZ(t);let r=kTel(i,h,d),op=h.o,zi=3,f=0,gri=0,isk=1,bl=0,dus=0,yo=1,dolgu=0;
    if(!IK(t)){const a=p(T,4.58+i*.05,.72,io3);op=1;{const A=r,B=kMasa(i,t),C=a<.5?A:B;r=kar(A,B,a);['nx','ny','ns','px','py','ps','wr'].forEach(k=>r[k]=C[k]);if(a>0&&a<1){yo=cl((Math.abs(a-.5)-.42)/.07);dolgu=cl((.47-Math.abs(a-.5))/.14);}}{const k=dolgu;r.fw=mx(r.fw,r.w,k);r.fh=mx(r.fh,r.h,k);r.r1=mx(r.r1,r.pr,k);r.r2=mx(r.r2,r.pr,k);r.r3=mx(r.r3,r.pr,k);r.r4=mx(r.r4,r.pr,k);}r.ca=cl(1-a*4);r.z+=200*Math.sin(Math.PI*a)*(1-.15*i);if(a>=1)r.z=0;
      if(i===0){r.z+=70*ara(T,5.46,6.42,.3,.2);f=p(T,6.42,.54,io3);if(f>0){const z=r.z;r=uc({...r,z},kSat(0,t),f);r.z+=240*Math.sin(Math.PI*f);r.rz=-6*Math.sin(Math.PI*f);zi=f>=1?5:9;}}
      else{const s=p(T,5.46,.4,yum)*(1-p(T,6.9,.4,yum)),b=p(T,6.98,.52,x=>x);
        if(b>0){const u=kUc(i,t),bx=yum(cl(b/.55)),by=yum(cl((b-.45)/.55)),o=kar(r,u,bx);['y','oy','h','fh','ny','py'].forEach(k=>o[k]=mx(r[k],u[k],by));r=o;}
        const va=i<3?7.56:8.82,v=ara(T,va-.04,va+.4,.18,.3);gri=p(T,va+.16,.46,yum);isk=1-.25*s-.12*gri;bl=2.5*s;r.z+=90*v-170*gri;r.rx+=7*gri;const c=p(T,10.36,.5,io3);r.z-=600*c;op=1-p(T,10.5,.24,yum);}}
    else{const s=i?p(t,SIK,.3,yum)*(1-p(t,UC[i]-.2,.2,yum)):0,vz=DAL+.06+i*.075;r.z+=80*tep(t,vz,.46);r.rx-=7*tep(t,vz,.46);gri=.8*s;isk=1-.45*s;
      /* telefondan öne çıkar, büyür, küçülerek kendi boş satırına iner */
      if(t>UC[i]){const a=p(t,UC[i],.22,io3);r=kar(r,kPop(i,d),a);r.rz=[-3,3,-3,3][i]*Math.sin(Math.PI*a);dus=cl((t-UC[i]-.34)/.26);
        if(dus>0){const S=kSat(i,t),q=io3(dus),o=kar(r,S,q),v=yum(cl((dus-.3)/.6));o.px=Math.min(mx(r.px,S.px,yum(cl(dus/.3))),o.w-FI(i)[2]*o.ps-14);o.ny=mx(r.ny,S.ny,v);o.py=mx(r.py,S.py,v);o.ny=Math.min(o.ny,o.h-18*o.ns-4);o.py=Math.min(o.py,o.h-21*o.ps-4);r=o;f=dus;}
        op=1;zi=t>=INIS[i]?5:9;}
      if(t>=DIL)op=i===3?0:1-p(t,DIL,.2,yum);}
    r.pk=f>(IK(t)?.2:.219)?0:1;r.ink=1-r.pk;if(f>0){r.pa=f<1?1:0;r.ca=Math.min(r.ca,cl(1-f*5));if(f<1){r.sh=Math.sin(Math.PI*f);r.r1=r.r4=mx(r.r1,14,f);}}return{r,op,zi,gri,isk,bl,dus,yo};};
  const RC=kal?t=>({r:kTel(i,TEL(t),DZ(t)),op:TEL(t).o,zi:3,gri:0,isk:1,bl:0,dus:0,yo:1}):REC;
  nesne(e,t=>kal?t>=UC[i]&&t<BUY+.3&&TEL(t).o>.002:(t<QRY||t>=DON)&&t<DIL+.22&&!(i===3&&t>=DIL)&&REC(t).op>.002,t=>{const T=hik(t),{r,op,zi,gri,isk,bl,dus,yo}=RC(t),gs=IK(t)?0:gri;Y(e,r);G(e,op);e.style.zIndex=zi;e.style.filter=(gri>.004?`grayscale(${gri}) `:'')+(isk<.996?`brightness(${isk}) `:'')+(bl>.05?`blur(${bl}px)`:'')||'none';
    pl.style.opacity=r.pa;pl.style.background=renk(renkA(KREM,[17,17,17],r.pk??1),[86,100,94],gs);pl.style.borderRadius=r.pr+'px';pl.style.boxShadow=`0 ${34*r.sh}px ${70*r.sh}px rgba(4,20,14,${.55*r.sh})`;
    kn.style.borderRadius=r.pr+'px';kn.style.boxShadow=`inset 0 0 0 2px rgba(244,241,232,${r.cv*r.pa*(r.pk??1)})`;
    ft.firstChild.style.mixBlendMode=gs>.01?'luminosity':'normal';ft.style.cssText=`background:${renk([17,17,17],[86,100,94],gs)};left:${r.fx}px;top:${r.fy}px;width:${r.fw}px;height:${r.fh}px;border-radius:${r.r1}px ${r.r2}px ${r.r3}px ${r.r4}px`;
    const nk=renk(renkA(ADK,[178,189,183],gs),ORMAN,r.ink);kon(fi,r.px,r.py,r.ps,yo);hf.style.opacity=yo;fi.style.background=renk(renkA(ALTIN,[178,189,183],gs),ORMAN,r.ink);
    /* ad: durağanken sitenin görüntüsü, harfler yer değiştirirken ya da iki satırken tek tek harf */
    const ik=IK(t),wr=r.wr||0,kr=ik||T>=.8&&!(i===0&&T>=COZ+.5&&wr<.001),cv=ik&&t>=21.98,canli=kr&&!cv,kk=ad.kisa?p(dus,0,.12,yum):0;
    kon(ad.tr,r.nx,r.ny,r.ns,canli||ik?0:yo);kon(ad.de,r.nx,r.ny,r.ns,cv?1-kk:0);ad.tr.style.background=ad.de.style.background=nk;if(ad.kisa){kon(ad.kisa,r.nx,r.ny,r.ns,cv?kk:0);ad.kisa.style.background=nk;}
    const dg=(x,y)=>DAL+Math.hypot(r.x+x-WV.x,r.y+y-WV.y)/1500*.34,dc=ik?p(t,Math.max(dg(119*r.cs,60*r.cs)+.14,DAL+.2),.2,yum):0,hc=T>=.8||ik, rzo=ik?1:1-p(T,.9,.8,yum);
    kon(ac.tr,119*r.cs,m.acr[1]*r.cs,r.cs,hc?0:r.ca);kon(ac.de,119*r.cs,md.acr[1]*r.cs,r.cs,dc*r.ca);kon(su.tr,su.tr.r[0]*r.cs,su.tr.r[1]*r.cs,r.cs,r.ca*(1-dc));kon(su.de,su.de.r[0]*r.cs,su.de.r[1]*r.cs,r.cs,r.ca*dc);
    const dz=DZ(t);kon(ok,mx(m.okr[0],md.okr[0],dz)*r.cs,mx(m.okr[1],md.okr[1],dz)*r.cs,r.cs,r.ca);if(rz.tr){kon(rz.tr,6*r.cs,6*r.cs,r.cs,r.ca*(1-dc)*rzo);kon(rz.de,6*r.cs,6*r.cs,r.cs,r.ca*dc);}
    hf.style.display=canli||(hc&&r.ca>.01&&dc<1)?'':'none';if(hf.style.display==='none')return;
    /* "anlamadı": karışık satırlar bir kez titrer, söner */
    const tt=t-3.7,jx=tt>0&&tt<.42?7*Math.sin(tt*47)*(1-tt/.42):0,sn=1-.68*ara(t,3.82,4.62,.3,.4);hf.style.transform=`translateX(${jx*r.ns}px)`;
    const kx=yum(cl((wr-.4)/.6)),ky=yum(cl(wr/.55));
    A.forEach(q=>{if(!canli){q.e.style.visibility='hidden';return;}const a=p(T,.8+q.d*.7,.4,io3),b=i===0?p(T,COZ+q.d*.16,.32,io3):0,k=ik?1:a*(1-b),y=(q.d>.5?1:-1)*9*Math.sin(Math.PI*k);let op=sn,tr='',yy=0,c='#F5F0E8';
      if(ik){const d=cl((t-dg(r.nx,r.ny)-q.x1*r.ns/1500*.5)/.17);op=d>=1?0:1;yy=-11*gir(d);tr=`rotateX(${88*d}deg)`;c=renk(ADK,ALTIN,cl(d*2.2));}
      hy(q,r.ns,r.nx-m.adr[0]*r.ns,r.ny-m.adr[1]*r.ns,mx(mx(q.x0,q.b0,kx),mx(q.x1,q.b1,kx),k),q.y+18*ky*mx(q.l0,q.l1,k)+(ik?yy:y),op,tr,c);});
    D.forEach(q=>{if(!canli||!ik){q.e.style.visibility='hidden';return;}const d=cl((t-dg(r.nx,r.ny)-q.k.x1*r.ns/1500*.5-.15)/.3),g=cik(d);hy(q,r.ns,r.nx-md.adr[0]*r.ns,r.ny-md.adr[1]*r.ns,mx(q.k.x1,q.x0,g),q.y-13*(1-g),d<=0?0:1,`rotateX(${-88*(1-g)}deg) scale(${1+.14*Math.sin(Math.PI*g)})`,renk(ALTIN,ADK,yum(cl(d*1.5-.5))));});
    C.forEach(q=>{const a=p(T,.84+q.d*.72,.36,io3),k=ik?1:a,y=(q.d>.5?1:-1)*6*Math.sin(Math.PI*k),d=ik?cl((t-dg(119*r.cs,60*r.cs))/.2):0;hy(q,r.cs,0,0,mx(q.x0,q.x1,k),q.y+(ik?-6*d:y),(hc?1:0)*r.ca*(1-d)*sn,'',null);});});};
KOD.forEach((k,i)=>kartYap(k,i,true));KOD.forEach((k,i)=>kartYap(k,i,false));

/* ── karekod: gerçek kod (qrmenuofficial.com); kareleri telefonun ekranını döşer ── */
const QN=QR.length, QM=21, QX=540-QN*QM/2, QYY=860-QN*QM/2, QK={x:204,y:524,w:672,h:672};
(()=>{const e=kutu('k',`<svg class="a" style="left:${QX-QK.x}px;top:${QYY-QK.y}px" width="${QN*QM}" height="${QN*QM}" viewBox="0 0 ${QN} ${QN}" shape-rendering="crispEdges"><path fill="#0D2B22" d="${QR.map((s,y)=>[...s].map((c,x)=>c==='1'?`M${x} ${y}h1v1h-1z`:'').join('')).join('')}"/></svg>`),sv=e.firstChild;
  nesne(e,t=>t>=QRY&&t<20.2,t=>{const g=p(t,QRY,.4),m=p(t,SAC+.06,.46,io3),h=TEL(20.4),b=kar({...QK,q:44},{x:h.x,y:h.y,w:h.w,h:h.h,q:50},m);Y(e,{...mrk(b),z:90*tep(t,QRY,.5)-40*m,ry:mx(90,0,g)+sal(t)*2*g,rx:0});G(e,1-p(t,20.0,.18,yum));e.style.background=renk(KREM,[14,15,14],p(t,SAC+.1,.15,yum));e.style.borderRadius=b.q+'px';e.style.boxShadow='0 60px 110px #04140e8c';sv.style.visibility=t<SAC?'visible':'hidden';e.style.zIndex=4;});
  /* okuma çerçevesi (çizim) */
  const c=kutu('k',[0,1,2,3].map(i=>`<i class="a" style="${i%2?'right:0':'left:0'};${i>1?'bottom:0':'top:0'};width:110px;height:110px;border:12px solid #C9A84C;border-${i%2?'left':'right'}:0;border-${i>1?'top':'bottom'}:0;border-${i>1?'bottom':'top'}-${i%2?'right':'left'}-radius:44px"></i>`).join('')),cz=el(c,'a','','left:44px;right:44px;height:10px;border-radius:5px;background:#C9A84C;box-shadow:0 0 44px 10px #C9A84C90');
  nesne(c,t=>t>=18.72&&t<19.9,t=>{const g=p(t,18.74,.36),v=tep(t,19.5,.22),k=p(t,SAC,.24,yum),b=mx(210,34,g)+26*k-16*v;Y(c,{...mrk({x:QK.x-b,y:QK.y-b,w:QK.w+2*b,h:QK.h+2*b}),z:60,ry:sal(t)*2});G(c,p(t,18.74,.14,yum)*(1-k));c.style.zIndex=6;const s=cl((t-18.96)/.56);cz.style.top=mx(.1,.9,yum(s))*100+'%';cz.style.opacity=ara(t,18.94,19.46,.08,.1);});
  /* kareler */
  const cv=document.getElementById('kare'),x=cv.getContext('2d');dunya.appendChild(cv);cv.style.cssText='position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:5';const r=rast(5),KR=[];QR.forEach((s,j)=>[...s].forEach((q,i)=>{if(q==='1')KR.push({x:QX+(i+.5)*QM,y:QYY+(j+.5)*QM});}));
  const SU=14,SA=24,img=new Image();window.ekranResmi=img;img.src='varlik/ekran.webp';const HD=[];for(let j=0;j<SA;j++)for(let i=0;i<SU;i++)HD.push({i,j});
  KR.sort((a,b)=>a.y-b.y||a.x-b.x);HD.forEach((h,k)=>{const s=KR[Math.min(k,KR.length-1)];h.s=s;h.d=.02+.13*r()+.15*(h.j/SA);h.dn=(r()-.5)*5;h.ya=(r()-.5)*260;h.b=.9+r()*1.3;});
  an.push(t=>{const on=t>=SAC-.001&&t<DON;cv.style.display=on?'':'none';if(!on)return;const h=TEL(20.4),ex=h.x+h.b,ey=h.y-4*sal(20.4)+h.b,kw=390*h.s/SU;x.setTransform(2,0,0,2,0,0);x.clearRect(0,0,W,H);const iw=img.width,kk=iw/(390*h.s);
    const L=HD.map(q=>{const v=cl((t-SAC-q.d)/.44);return{q,v,e:io3(v)};}).sort((a,b)=>a.v===b.v?0:(a.v>=1?-1:b.v>=1?1:b.v-a.v));
    for(const{q,v,e}of L){const X=ex+(q.i+.5)*kw,Yy=ey+(q.j+.5)*kw,u=Math.sin(Math.PI*e),cx=mx(q.s.x,X,e)+q.ya*u,cy=mx(q.s.y,Yy,e)-120*u,b=mx(QM,kw,e)*(1+q.b*u*.8)+(v>=1?.6:0),g=cl((e-.3)/.4);x.save();x.translate(cx,cy);x.rotate(q.dn*u);
      x.globalAlpha=1;x.fillStyle=renk(ORMAN,ALTIN,u*.9);x.fillRect(-b/2,-b/2,b,b);if(g>0){x.globalAlpha=g;x.drawImage(img,q.i*kw*kk,q.j*kw*kk,kw*kk,kw*kk,-b/2,-b/2,b,b);}x.restore();}x.globalAlpha=1;});})();

/* ── gerçek dil seçici ── */
const PS=2.6, PN={x:124,y:520,w:160*PS,h:360*PS}, WV={x:PN.x+PN.w*.46,y:PN.y+(DILSEC[2][0]+DILSEC[2][1]/2)*PS};
(()=>{const e=kutu('k','','border-radius:24px;overflow:hidden;box-shadow:0 60px 110px #000000b0,0 0 0 2px #ffffff30'),a=im(e,'gercek/dil-tr',0,0,PN.w,PN.h),b=im(e,'gercek/dil-de',0,0,PN.w,PN.h),v=el(e,'a','',`left:6px;width:${PN.w-12}px;top:${DILSEC[2][0]*PS}px;height:${DILSEC[2][1]*PS}px;border:6px solid #C9A84C;border-radius:16px`);
  nesne(e,t=>t>=DON-.12&&t<21.36,t=>{const g=yay(t,DON-.1,.42),c=p(t,DAL+.06,.24,gir),z=TEL(t),k=mx(.1,1,g)*(1-.92*c);e.style.width=PN.w+'px';e.style.height=PN.h+'px';e.style.transformOrigin='0 0';e.style.transform=`translate(${mx(z.x+z.b+20*z.s,PN.x,g*(1-c))}px,${mx(z.y+z.b+50*z.s,PN.y,g*(1-c))+Math.sin(t*1.3)*3}px) perspective(2400px) translateZ(${60*g}px) rotateY(${mx(-30,5,g)}deg) scale(${k})`;G(e,p(t,DON-.12,.05,yum)*(1-p(t,DAL+.25,.06,yum)));e.style.zIndex=8;
    G(b,p(t,20.94,.08,yum));G(v,p(t,20.72,.16,yum));v.style.transform=`scale(${mx(1.12,1,p(t,20.72,.26))-.05*tep(t,20.9,.16)})`;});
  /* seçimden yayılan dalga */
  [0,1].forEach(i=>{const h=kutu('k','',`border-radius:50%;border:${i?5:16}px solid #C9A84C`);nesne(h,t=>t>DAL-.06+i*.09&&t<21.9,t=>{const q=cl((t-DAL+.06-i*.09)/.5),r=mx(20,1450,q);h.style.width=h.style.height=2*r+'px';h.style.transform=`translate(${WV.x-r}px,${WV.y-r}px)`;h.style.zIndex=7;G(h,.85*(1-q));});});})();

/* ── 28 dil ── */
const DILLER=['Türkçe','English','Deutsch','Français','Español','Italiano','Русский','العربية','中文','日本語','한국어','Português','Nederlands','Ελληνικά','Svenska','Polski','हिन्दी','Українська','Română','Magyar','ไทย','Tiếng Việt','עברית','فارسی','Български','Dansk','Suomi','Norsk'];
const YF={7:'Arabic',23:'Arabic',8:'SC',9:'JP',10:'KR',16:'Devanagari',20:'Thai',22:'Hebrew'};
/* kart yalnız sitede doğru çevirisi olan dillerde döner; ızgarada her an karttaki dil yanar */
const KD=['de','en','fr','es','it','ru','tr'], KT=[0,26.72,27.22,27.72,28.22,28.72,29.2], FL=.16, DI={tr:0,en:1,de:2,fr:3,es:4,it:5,ru:6};
const YAN=(()=>{const r=rast(12),s=[...Array(28).keys()].filter(i=>i!==0&&i!==2).map(i=>[r(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),o=[];[2,0,...s].forEach((i,k)=>o[i]=26.12+k*.071);return o;})();
const simdi=t=>{let n=0;KT.forEach((a,k)=>{if(t>=a+FL/2)n=k;});return DI[KD[n]];};
(()=>{const g=kutu('k','','width:1080px;height:1920px'),L=DILLER.map((d,i)=>el(g,'dl ad',d,`left:0;top:0;${YF[i]?`font-family:"Noto Sans ${YF[i]}";font-weight:650`:''}${YF[i]==='Arabic'||i===22?';direction:rtl':''}`));
  nesne(g,t=>t>=25.78&&t<SOR+.4,t=>{g.style.zIndex=3;G(g,1);const s=t<SOR?simdi(t):-1;L.forEach((e,i)=>{const c=i%4,r=i>>2,x=140+c*200,y=845+r*92,a=p(t,25.78+(r+c)*.022,.34),y1=p(t,YAN[i],.2,yum),v=i===s?1:0,k=p(t,SOR,.24,x=>x*x),n=Math.sin(t*1.1+i)*1.5;
    e.style.transform=`translate(${mx(x,440,k*.6)}px,${mx(y+mx(50,0,a),900,k*.6)+n}px) scale(${(1+.06*v+.1*tep(t,YAN[i],.3))*(1-.4*k)})`;e.style.color=renk(KREM,ALTIN,v);e.style.background=v?'#C9A84C26':'none';e.style.boxShadow=v?'inset 0 0 0 3px #C9A84C':'none';G(e,p(t,25.78+(r+c)*.022,.2,yum)*(v?1:mx(.3,.78,y1))*(1-p(t,SOR-.1,.12,yum)));});});
  const b=el(basliklar,'','<span style="display:block;overflow:hidden;padding:0 60px 12px 0"><u style="display:inline-block">28 dil</u></span>','position:absolute;left:144px;top:214px;font-size:178px;line-height:196px;font-weight:800;letter-spacing:-9px;color:#C9A84C;white-space:nowrap'),u=b.querySelector('u');
  nesne(b,t=>t>=25.82&&t<SOR+.4,t=>{const g=p(t,25.84,.44),c=p(t,SOR-.04,.3,io3),n=YAN.filter(q=>t>=q).length;u.textContent=Math.max(1,n)+' dil';u.style.transform=`translateY(${mx(112,0,g)-150*c}%) scale(${1+.07*tep(t,28.02,.46)})`;u.style.transformOrigin='0 60%';});
  /* tek büyük kart: adisyonun Künefe satırı büyüyüp dil kartı olur */
  const e=kutu('k'),m=M.kunefe,fw=m.tr.fir[2]+2*KS,fh=m.tr.fir[3]+2*KS;
  const F=KD.map(d=>{const f=el(e,'a','','inset:0;overflow:hidden'),ft=el(f,'ft','<img src="varlik/foto-kunefe.webp">'),kn=el(f,'a','','inset:0'),
    nm=el(f,'m','',`-webkit-mask-image:url(${YZ['kunefe-ad-'+d]});mask-image:url(${YZ['kunefe-ad-'+d]})`),hap=el(f,'a','','border-radius:40px;background:#0D2B22'),fi=el(f,'m','',`-webkit-mask-image:url(${YZ['kunefe-fiyat-tr']});mask-image:url(${YZ['kunefe-fiyat-tr']})`);return{f,ft,kn,nm,hap,fi,a:m[d].adr};});
  const kutuYap=(z,x,y,w,h)=>{z.style.left=x+'px';z.style.top=y+'px';z.style.width=w+'px';z.style.height=h+'px';};
  nesne(e,t=>t>=DIL&&t<SOR+.2,t=>{const q=p(t,DIL,.46,io3),a=ADI(t),r0=SAT(a,0),sat={x:r0.x,y:r0.y,w:r0.w,h:r0.h,ox:a.ox,oy:a.oy,z:a.z,rx:a.rx,ry:a.ry,rz:0},kt={x:140,y:420+Math.sin(t)*3,w:800,h:372,ox:540,oy:606,z:30,rx:1,ry:sal(t)*1.4,rz:0};
    const r=kar(sat,kt,q),c=p(t,SOR,.24,yum);r.y-=60*c;r.z+=150*Math.sin(Math.PI*q);Y(e,r);G(e,1-p(t,SOR-.1,.12,yum));e.style.zIndex=t>=SOR?6:8;
    let n=0;KT.forEach((z,k)=>{if(t>=z)n=k;});const gec=n?p(t,KT[n],FL,io3):1, renkli=p(t,DIL+.05,.15,yum), q2=q*q, u=yum(cl(q/.5));
    F.forEach((F0,k)=>{const on=k===n||(k===n-1&&gec<1);F0.f.style.display=on?'':'none';if(!on)return;const dn=k===n?90*(1-gec):-90*gec;F0.f.style.transform=`perspective(1900px) translateZ(-90px) rotateX(${dn}deg) translateZ(90px)`;F0.f.style.visibility=Math.abs(dn)<89.5?'visible':'hidden';F0.f.style.filter=gec<1?`brightness(${1-.4*Math.abs(dn)/90})`:'none';
      F0.f.style.background=`rgba(17,17,17,${renkli})`;F0.f.style.borderRadius=mx(18,30,q)+'px';F0.kn.style.borderRadius=mx(18,30,q)+'px';F0.kn.style.boxShadow=`inset 0 0 0 2px rgba(244,241,232,${.4*renkli})`;
      kutuYap(F0.ft,mx(6,0,q),mx(22,0,q),mx(112,800,q2),mx(112,264,q2));F0.ft.style.borderRadius=mx(14,0,q)+'px';F0.ft.firstChild.style.objectPosition=`50% ${mx(50,64,q)}%`;
      const s=mx(38/14.88,56/14.88,q),nx=mx(142,28,u),ny=Math.min(mx((156-18*38/14.88)/2,282,u),r.h-18*s-14);kutuYap(F0.nm,nx-KS*s,ny-KS*s,(F0.a[2]+2*KS)*s,(F0.a[3]+2*KS)*s);F0.nm.style.background=renk(ORMAN,ADK,renkli);
      const ps=mx(42/16.32,46/16.32,q),pw=m.tr.fir[2]*ps,px=mx(800-10-m.tr.fir[2]*42/16.32,800-48-pw,q),py=mx((156-21*42/16.32)/2,36,q);kutuYap(F0.fi,px-KS*ps,py-KS*ps,fw*ps,fh*ps);F0.fi.style.background=renk(ORMAN,ALTIN,renkli);
      kutuYap(F0.hap,px-22,py-10,pw+44,21*ps+20);G(F0.hap,renkli);});});})();

/* ── soru kartı → düğme: yazı kartın içinde, kart hiçbir an boş değil ── */
(()=>{const S0=IZG,S1={x:100,y:636,w:880,h:520},B1={x:150,y:1000,w:780,h:184};
  const e=kutu('k','','overflow:hidden;box-shadow:0 60px 120px #04140e90'),pr=el(e,'a','','top:-40%;height:180%;width:120px;background:linear-gradient(90deg,#fff0,#ffffff80,#fff0)'),
    q=el(e,'a','','left:0;top:0;width:880px;height:520px;transform-origin:50% 50%;color:#0D2B22;font-size:96px;line-height:128px;font-weight:800;letter-spacing:-3.6px;white-space:nowrap;text-align:center'),
    hp=el(q,'a','','top:207px;height:108px;border-radius:26px;background:#C9A84C'),ln=['Menünüz','kaç dil','konuşuyor?'].map((z,i)=>el(q,'a',z,`left:0;width:880px;top:${68+i*128}px`)),
    bt=el(e,'a','Bize mesaj atın','left:0;top:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#0D2B22;font-size:88px;font-weight:800;letter-spacing:-3px;white-space:nowrap');
  let gen=0;const halka=[34.02,34.52].map(a=>{const h=kutu('k','','border:6px solid #C9A84C');nesne(h,t=>t>=a&&t<a+1,t=>{const z=cl((t-a)/1);Y(h,{...mrk(B1),sc:1+.16*cik(z)});h.style.borderRadius='46px';h.style.zIndex=4;G(h,.75*(1-z));});return h;});
  nesne(e,t=>t>=SOR,t=>{const g=p(t,SOR,.46,io3),c=p(t,DUG,.6,io3),n=tep(t,34.0,.44)+tep(t,34.5,.42);let r=kar(kar(S0,S1,g),B1,c);
    Y(e,{...mrk({...r,y:r.y+Math.sin(t*1.05)*4}),ry:sal(t)*mx(1.3,2,g)*(1-c*.4),rx:mx(1.2,1.5,g)+8*Math.sin(Math.PI*g),z:100*tep(t,SOR,.46)+120*tep(t,DUG,.6),sc:1+.045*n});e.style.zIndex=7;
    const ak=p(t,SOR,.12,yum),bg=renkA(KOYU,KREM,ak);q.style.color=renk(ak<.55?KREM:ORMAN,ORMAN,0);e.style.background=renk(bg,ALTIN,p(t,DUG+.05,.25,yum));e.style.borderRadius=mx(mx(26,40,g),44,c)+'px';
    const sc=Math.min(r.w/880,r.h/520,1),yk=p(t,DUG,.16,yum);q.style.left=(r.w-880)/2+'px';q.style.top=(r.h-520)/2+'px';q.style.transform=`translateY(${-50*yk}px) scale(${sc*mx(.9,1,p(t,SOR,.4))})`;G(q,1-yk);
    if(!gen){const z=document.createElement('canvas').getContext('2d');z.font='800 96px Manrope';gen=z.measureText('kaç dil').width-7*3.6;}
    const w=(gen+64)*p(t,SOR+.3,.34,io3);hp.style.width=w+'px';hp.style.left=440-w/2+'px';hp.style.transform=`scale(${1+.05*tep(t,30.5,.4)})`;
    const gir2=p(t,DUG+.08,.24,yum);bt.style.transform=`translateY(${50*(1-cik(gir2))}px)`;G(bt,gir2);
    const l=[32.9,34.9,36.0].map(a=>cl((t-a)/.8)).find(z=>z>0&&z<1)||0;pr.style.left=mx(-30,120,l)+'%';pr.style.transform='rotate(18deg)';pr.style.opacity=l?1:0;});
  const lg=kutu('k','<img src="varlik/logo-white.svg">');nesne(lg,t=>t>=DUG+.4,t=>{const g=p(t,DUG+.4,.6);Y(lg,{...mrk({x:190,y:mx(660,716,g)+Math.sin(t*.9)*4,w:700,h:208}),z:mx(-160,0,g),rx:mx(24,0,g),ry:sal(t)*2});lg.style.zIndex=3;G(lg,p(t,DUG+.4,.3,yum));});})();

/* ── kamera ── */
const GEC=[1.62,4.56,10.36,CEV,SAC,SIK,BUY,DIL,SOR,DUG];
window.SURE=SURE;window.seek=t=>{const ky=GEC.reduce((s,g)=>s+200*p(t,g,.9,io),0)-420*p(t,GS,2.7,io3);motif(t,ky);document.getElementById('isik').style.transform=`translate(${Math.sin(t*.3)*90}px,${Math.cos(t*.24)*60}px)`;an.forEach(f=>f(t));};
const FN=['800 80px Manrope','700 40px "Plus Jakarta Sans"','400 40px "Plus Jakarta Sans"'];
Promise.all([...FN.map(f=>document.fonts.load(f,'aşĞ₺ü')),document.fonts.load('600 40px Manrope','Русский Ελληνικά Tiếng Việt Română'),...Object.entries(YF).map(([i,f])=>document.fonts.load(`600 40px "Noto Sans ${f}"`,DILLER[i])),...[...document.images].map(i=>i.decode()),...Object.values(YZ).map(u=>{const i=new Image();i.src=u;return i.decode();}),location.search.includes('ekran')?0:ekranResmi.decode()]).then(()=>{seek(0);window.ready=true;
  if(!location.search.includes('render')){const s=Math.min(innerWidth/W,innerHeight/H),g=document.getElementById('stage');g.style.transform=`scale(${s})`;g.style.transformOrigin='0 0';const b=performance.now();(function d(){seek((performance.now()-b)/1000%SURE);requestAnimationFrame(d);})();}}).catch(e=>{window.hata=String(e);console.error(e);});
