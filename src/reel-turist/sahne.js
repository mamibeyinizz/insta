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
const GS=14.72, TK=[[GS,GS],[14.88,14.1],[15.04,13.1],[15.18,12.5],[15.52,10.3],[15.58,9.95],[15.9,7.42],[15.96,7.1],[16.26,6.34],[16.44,5.9],[16.56,5.42],[16.72,5.33],[17.42,4.5]];
const ters=t=>{if(t<=GS)return t;for(let i=1;i<TK.length;i++)if(t<=TK[i][0]){const[a,b]=TK[i-1],[c,d]=TK[i];return mx(b,d,(t-a)/(c-a));}return 4.5;};
const hik=t=>t<GS-.06?t:(ters(t-.05)+ters(t-.025)+ters(t)+ters(t+.025)+ters(t+.05))/5;
const CEV=18.05, QRY=CEV+.32, SAC=19.62, DON=20.38, DAL=21.04, UC=[22.06,22.62,22.98,23.72], IK=t=>t>=QRY;   /* telefon arkasını döner · karekod · kareler saçılır · ekran tamam · dil dalgası · siparişler · ikinci yarı mı */
const BUY=24.2, DIL=25.72, SOR=29.47, DUG=31.82, SURE=36.4;
const sakin=t=>1-ara(t,19.25,20.42,.3,.4), sal=t=>Math.sin(t*.9)*sakin(t);

/* ── zemin ── */
const motif=(()=>{const c=document.getElementById('motif').getContext('2d'), r=rast(77);
  const m=[...Array(64)].map(()=>({x:r()*1240-80,y:r()*2300-190,b:r()>.72?46:26,d:.25+r()*.75,o:.018+r()*.04}));
  return (t,ky)=>{c.clearRect(0,0,W,H);m.forEach(q=>{const y=((q.y-t*13*q.d-ky*q.d+190)%2300+2300)%2300-190, x=((q.x+80+Math.sin(t*.22+q.y)*16*q.d)%1240+1240)%1240-80;c.fillStyle=`rgba(244,241,232,${q.o})`;c.beginPath();c.roundRect(x,y,q.b,q.b,q.b*.2);c.fill();});};})();

/* ── başlıklar ── */
const BAS=[[['Turist menünüzü','okuyamıyor.'],-1,4.46],[['Hesap','yarım kaldı.'],12.72,GS-.02],[['Aynı masa,','dolu hesap.'],24.4,25.62]];
BAS.forEach(([l,a,b])=>{const e=el(basliklar,'b',`<p>${l.map(q=>`<span><u>${q}</u></span>`).join('')}</p>`), u=[...e.querySelectorAll('u')];
  nesne(e,t=>t>=a-.02&&t<b+.4,t=>{const c=p(t,b,.32,io3);u.forEach((q,i)=>{const g=a<0?1:p(t,a+i*.07,.5);q.style.opacity=c>.6?0:1;q.style.transform=`translateY(${mx(118,0,g)-150*c}%)`;});});});

/* ── masa: kartların açıldığı yüzey (çizim) ── */
(()=>{const e=kutu('k',`<div class="a" style="inset:0;border-radius:64px;background:linear-gradient(170deg,#275241,#1b3d30 60%,#173226);box-shadow:0 0 0 3px #f4f1e81f inset,0 90px 140px #04140ea0"></div>`),n=[[-26,.24],[-26,.62],[1,.24],[1,.62]].map(([s,f])=>el(e,'a','',`${s<0?'left:-34px':'right:-34px'};top:${f*100}%;width:26px;height:210px;border-radius:13px;background:#2c5a48`));
  const v=t=>{const T=hik(t);return t<QRY?p(T,4.62,.7,yum)*(1-.55*p(T,10.4,.6,yum)):t<20.6?1:(1-.55*p(t,BUY,.5,yum));};
  nesne(e,t=>t<DIL+.6,t=>{const T=hik(t),o=(t<QRY?v(t):v(t)*(t<20.6?p(t,QRY,.3,yum):1))*(1-p(t,DIL,.4,yum));
    Y(e,{...mrk({x:58,y:215,w:964,h:1310}),z:mx(-420,-160,t<QRY?p(T,4.6,.8):1)-500*p(t,DIL,.6),rx:9,ry:sal(t)*1.1});G(e,o);});})();

/* ── telefon ── */
const TEL=(t)=>{const T=hik(t);let s,y,z=0,rx,ry,rz,o=1,roll;const w=sal(t);
  if(!IK(t)){const a=p(T,1.62,.85,io3),g=p(T,4.56,.8,io3);s=mx(1.8,2.12,a);roll=145*p(T,1.66,.8,io3);y=mx(440,426,a)-150*g-118*p(t,16.9,.6,io3);z=-1250*g;rx=mx(4,1.5,a)+14*g;ry=mx(-19,-6,p(T,0,1.7,yum))+4.5*a+1.4*w;rz=mx(-1.6,0,a);o=1-p(T,4.86,.4,yum);
    ry-=90*p(t,CEV,.34,x=>x*x);}
  else{const m=p(t,21.9,.5,io3),g=p(t,BUY-.08,.6,io3);s=mx(2.3,2.05,m);roll=145;y=mx(240,66,m)+420*g;z=-1300*g;rx=1.2*m-8*g;ry=1.5*w*p(t,DON,.6,yum);rz=0;o=1-p(t,BUY-.02,.24,yum);}
  const b=7.4*s,w0=390*s+2*b,h0=844*s+2*b;return{s,b,roll,o,...mrk({x:540-w0/2,y:y+w*4,w:w0,h:h0}),z,rx,ry,rz};};
(()=>{const k=kutu('k','','transform-style:preserve-3d'),kat=[];for(let i=15;i>=0;i--)kat.push(el(k,'tl','',`background:${i===0?'#141513':i<3?'#8d8a7c':i<13?'#3a3b37':'#77756a'};transform:translateZ(${-i*2.6}px)${i===15?';box-shadow:0 70px 120px #020c08a8':''}`));
  const e=el(k,'ekran','','transform:translateZ(.6px)'),cz=el(k,'tl','','box-shadow:inset 0 0 0 3px #8d8a7c80;transform:translateZ(.9px)');
  const ic=el(e,'a','','left:0;top:0;width:390px'),arac=im(ic,'gercek/arac-tr',0,0,0,0),nav=im(ic,'gercek/nav-tr',0,0,0,0),ekk=[1,2,3].map(i=>im(ic,`gercek/ek${i}-tr`,0,0,0,0)),ust=im(e,'gercek/ust-tr',0,0,0,0),
    dl=['TR','DE'].map(q=>el(e,'a',q,'color:#C9A84C;font-weight:800;text-align:center')),hal=el(e,'a','','border-radius:50%'),par=el(e,'a','','inset:0;background:linear-gradient(115deg,#ffffff1c 0,#ffffff08 24%,#fff0 40%)');
  const k2=(q,s,x,y,w,h)=>{q.style.left=x*s+'px';q.style.top=y*s+'px';q.style.width=w*s+'px';q.style.height=h*s+'px';};
  k.dataset.tel=1;
  nesne(k,t=>{const h=TEL(t);return h.o>.002&&(t<QRY||t>19.86);},t=>{const h=TEL(t),{s,b}=h;Y(k,h);G(k,h.o*(t>19&&t<DON?p(t,19.88,.24,yum):1));const r=46*s/2.12*1.0;kat.concat(cz).forEach(q=>q.style.setProperty('--r',r*1.0+'px'));
    e.style.left=e.style.top=b+'px';e.style.width=390*s+'px';e.style.height=844*s+'px';e.style.borderRadius=r-b+'px';const ici=t>19&&t<DON?0:1;[ic,ust,...dl,hal].forEach(q=>q.style.visibility=ici?'visible':'hidden');
    k2(arac,s,0,71-h.roll,390,70);k2(nav,s,0,141-h.roll,390,69);ekk.forEach((q,i)=>{k2(q,s,16,226+(4+i)*108-h.roll,358,98);q.style.opacity=1-p(hik(t),1.7,1.2,yum);});if(IK(t))ekk.forEach(q=>q.style.opacity=0);k2(ust,s,0,0,390,71);
    const d=p(t,DAL+.1,.3,io3);dl.forEach((q,i)=>{k2(q,s,7,10.5,44,44);q.style.lineHeight=44*s+'px';q.style.fontSize=15*s+'px';q.style.transform=`rotateX(${i?90-180*Math.max(0,d-.5):180*Math.min(.5,d)}deg)`;q.style.transform=i?`scaleY(${cl(d*2-1)})`:`scaleY(${cl(1-d*2)})`;});
    k2(hal,s,7,10.5,44,44);const f=ara(t,20.12+.26,21.2,.12,.2);hal.style.boxShadow=`0 0 0 ${5*f}px #C9A84C,0 0 ${40*f}px #C9A84C`;});
  /* telefonun altı zemine karışır */
  const sn=kutu('k','','width:1680px;height:900px;background:linear-gradient(180deg,#0d2b2200 0,#0d2b22e8 34%,#0d2b22 48%)');
  nesne(sn,t=>TEL(t).o>.002&&(t<QRY||t>19.7),t=>{const h=TEL(t),T=hik(t);sn.style.transform=`translate(-300px,${mx(1560,1500,IK(t)?1:p(T,1.6,.9,yum))}px)`;G(sn,(IK(t)?p(t,19.7,.5,yum):1)*Math.pow(h.o,2));sn.style.zIndex=t>19&&t<21.9?6:2;});})();

/* ── adisyon (çizim): üç düzen arasında akar ── */
const A2={x:100,y:962,w:880,h:528,ust:78,sat:82,pay:14,yb:38,yt:42,yf:66,k:60,ns:36/14.88,ps:38/16.32}, A3={x:100,y:436,w:880,h:1036,ust:128,sat:156,pay:26,yb:46,yt:52,yf:128,k:112,ns:38/14.88,ps:42/16.32}, A7={x:100,y:1110,w:880,h:384,ust:0,sat:71,pay:10,yb:1,yt:40,yf:62,k:56,ns:36/14.88,ps:38/16.32};
const IZG={x:100,y:772,w:880,h:716}, PAD=40, ADI=t=>{const T=hik(t),w=sal(t);let r,o=1,g;
  if(!IK(t)){g=p(T,5.9,.6);r=kar(A2,{...A3,y:330},p(T,10.36,.7,io3));r.y+=106*p(T,12.36,.46,io3)+760*(1-g);o=p(T,5.9,.1,yum);r.rx=mx(-30,0,g)+1.5;r.ry=w*1.3;r.z=0;}
  else{g=p(t,21.96,.46);r=kar(A7,A3,p(t,BUY,.6,io3));r.y+=620*(1-g);o=p(t,21.96,.1,yum);r.rx=mx(-30,0,g)+1.2;r.ry=w*1.3;r.z=60*tep(t,BUY,.6);}
  r.y+=Math.sin(t*1.05+1)*3;return{...mrk(r),o};};
const SAT=(a,i)=>({x:a.x+PAD,y:a.y+a.pay+a.ust+i*a.sat,w:a.w-2*PAD,h:a.sat});
const KOD=['adana','haydari','patlican','kunefe'], FIY=[320,95,105,160];
const tut=t=>{const T=hik(t);return IK(t)?FIY.reduce((s,f,i)=>s+f*p(t,UC[i]+.34,.2,yum),0):320*p(T,6.86,.34,yum);};
const dolu=(t,i)=>IK(t)?p(t,UC[i]+.3,.14,yum):i?0:p(hik(t),6.84,.14,yum);
(()=>{const e=kutu('k'),kg=el(e,'kagit'),ds=el(e,'dis'),ic=el(e,'a','','inset:0;color:#0D2B22'),bs=el(ic,'a','Adisyon','font-weight:800;letter-spacing:-1px;white-space:nowrap'),cz=el(ic,'a','','height:4px;background:#0D2B22;border-radius:2px'),
    S=KOD.map(()=>{const s=el(ic,'a');return{s,v:el(s,'a','','inset:0;border-radius:18px;background:#C9A84C3d;transform-origin:0 50%'),a:el(s,'kesk'),b:el(s,'kes'),c:el(s,'kes'),k:el(s,'kir'),z:el(s,'a','','height:2px;background:#0D2B2224')};}),
    tb=el(ic,'a','Toplam','font-weight:800;letter-spacing:-1px;white-space:nowrap'),tt=el(ic,'a rk','','font-weight:800;letter-spacing:-.035em;white-space:nowrap;text-align:right;transform-origin:100% 60%');
  nesne(e,t=>(hik(t)>=5.88&&t<17)||(t>=21.95&&t<SOR),t=>{const a=ADI(t),T=hik(t),u=p(t,DIL+.04,.6,io3); let r=mrk(kar(a,{...a,...IZG},u));r.ox=r.x+r.w/2;r.oy=r.y+r.h/2;r.z=(a.z||0)-90*Math.sin(Math.PI*u);Y(e,r);G(e,a.o);e.style.zIndex=u>0?2:4;
    const kr=t<DIL?renk(KREM,KREM,0):renk(KREM,KOYU,p(t,DIL+.05,.15,yum));kg.style.background=kr;kg.style.borderRadius=u?`26px 26px ${26*u}px ${26*u}px`:'';kg.style.boxShadow=`0 50px 100px #04140e80,0 0 0 2px rgba(244,241,232,${.1*u})`;ds.style.top=r.h-1+'px';G(ds,1-p(t,DIL,.12,yum));G(ic,1-p(t,DIL,.12,yum));
    bs.style.cssText+=`;left:${PAD+4}px;top:${a.pay}px;font-size:${Math.max(1,a.yb)}px;line-height:${Math.max(1,a.ust-4)}px`;G(bs,cl(a.ust/70)**2);cz.style.cssText+=`;left:${PAD}px;right:${PAD}px;top:${a.pay+a.ust-6}px`;G(cz,cl(a.ust/70)**2);
    S.forEach((q,i)=>{const sr=SAT(a,i),o=1-dolu(t,i),kk=a.k;q.s.style.cssText=`left:${PAD}px;top:${a.pay+a.ust+i*a.sat}px;width:${sr.w}px;height:${a.sat}px`;const bo=(a.sat-kk)/2;
      q.a.style.cssText=`left:6px;top:${bo}px;width:${kk}px;height:${kk}px`;q.b.style.cssText=`left:${kk+30}px;top:${a.sat/2+10}px;width:${[300,250,390,330][i]}px`;q.c.style.cssText=`right:10px;top:${a.sat/2+10}px;width:110px`;[q.a,q.b,q.c].forEach(z=>G(z,o));q.z.style.cssText=`left:0;right:0;bottom:0;opacity:${i<3?1:0}`;
      const kt=[0,13.52,13.68,13.84][i],kv=i&&!IK(t)?p(T,kt,.16,yum):0;q.k.style.cssText=`left:-12px;right:-12px;top:9px;bottom:9px;transform:scale(${mx(1.09,1,yay(T,kt,.4))})`;G(q.k,kv);
      if(kv)[q.a,q.b,q.c].forEach(z=>z.style.borderColor=`rgba(${renk(ORMAN,[214,59,59],kv).slice(4,-1)},${mx(.35,.75,kv)})`);
      const vu=IK(t)?Math.max(tep(t,UC[i]+.32,.5),ara(t,24.62+i*.12,24.86+i*.12,.12,.24)):i?0:Math.max(tep(T,6.86,.5),ara(T,11.24,12.34,.2,.3));G(q.v,vu);q.v.style.left='-12px';q.v.style.right='-12px';q.v.style.top=q.v.style.bottom='6px';});
    const ty=a.pay+a.ust+4*a.sat,th=a.h-ty-a.pay;tb.style.cssText+=`;left:${PAD+6}px;top:${ty}px;font-size:${a.yt}px;line-height:${th}px`;
    const vu=IK(t)?UC.reduce((s,q)=>s+.14*tep(t,q+.34,.34),0)+.07*tep(t,24.95,.5):.14*tep(T,6.92,.4)+.09*tep(T,10.62,.5)+.07*tep(T,12.9,.5);
    tt.style.cssText+=`;right:${PAD+8}px;top:${ty}px;font-size:${a.yf}px;line-height:${th}px;transform:scale(${1+vu})`;tt.textContent=Math.round(tut(t))+' ₺';});})();

/* ── ürün kartları ── */
const KS=2;                                                                                                       /* yazı katmanlarının çevresindeki pay (css px) */
const kTel=(i,h)=>({x:h.x+h.b+16*h.s,y:h.y+h.b+(226+108*i-h.roll)*h.s,w:358*h.s,h:98*h.s,ox:h.ox,oy:h.oy,z:h.z,rx:h.rx,ry:h.ry,rz:h.rz,fx:h.s,fy:h.s,fw:106*h.s,fh:96*h.s,r1:13*h.s,r2:0,r3:0,r4:13*h.s,pr:14*h.s,pa:1,cv:.105,nx:119*h.s,ny:15.406*h.s,ns:h.s,px:119*h.s,py:61.5*h.s,ps:h.s,ca:1,cs:h.s,ink:0,sh:0});
const MS=[[140,250],[548,250],[140,602],[548,602]], kMasa=(i,t)=>({...mrk({x:MS[i][0],y:MS[i][1]+Math.sin(t*1.1+i*1.7)*4,w:392,h:336}),z:0,rx:5,ry:1.6*sal(t+i*.6),rz:0,fx:0,fy:0,fw:392,fh:196,r1:28,r2:28,r3:0,r4:0,pr:28,pa:1,cv:.17,nx:24,ny:213,ns:39.6/14.88,px:24,py:264,ps:46/16.32,ca:0,cs:2.6,ink:0,sh:1});
const kSat=(i,t)=>{const a=ADI(t),r=SAT(a,i),g=FI(i)[2]*a.ps;return{x:r.x,y:r.y,w:r.w,h:r.h,ox:a.ox,oy:a.oy,z:a.z,rx:a.rx,ry:a.ry,rz:0,fx:6,fy:(r.h-a.k)/2,fw:a.k,fh:a.k,r1:14,r2:14,r3:14,r4:14,pr:16,pa:0,cv:0,nx:a.k+30,ny:(r.h-18*a.ns)/2,ns:a.ns,px:r.w-g-10,py:(r.h-21*a.ps)/2,ps:a.ps,ca:0,cs:2.2,ink:1,sh:0};};
const DK=[{x:140,y:436,w:800,h:150},{x:140,y:602,w:800,h:150}], kDil=t=>({...mrk({...DK[0],y:DK[0].y+Math.sin(t)*3}),z:30,rx:1,ry:sal(t)*1.4,rz:0,fx:0,fy:0,fw:206,fh:150,r1:26,r2:0,r3:0,r4:26,pr:26,pa:1,cv:.17,nx:238,ny:14,ns:52/14.88,px:238,py:82,ps:44/16.32,ca:0,cs:2.2,ink:0,sh:1});
const FI=i=>M[KOD[i]].tr.fir;
/* harf karıştırma: yalnız kendi harfleri, boşluklar yerinde */
const karis=(h,tohum)=>{const r=rast(tohum),d=h.map((q,i)=>q[0].trim()?i:-1).filter(i=>i>=0);let s;for(let k=0;k<60;k++){s=[...d];for(let i=s.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[s[i],s[j]]=[s[j],s[i]];}if(s.every((v,i)=>h[v][0].toLowerCase()!==h[d[i]][0].toLowerCase()))break;}
  let x=h[0][1],k=0;const X=[],yz=[];h.forEach((q,i)=>{if(!q[0].trim()){x+=q[3];yz.push(' ');return;}const v=s[k++];X[v]=x;x+=h[v][3];yz.push(h[v][0]);});return{X,yz:yz.join('')};};
const COZ=[5.46,7.40,7.46,8.68];                                                                                  /* adın yeniden okunur olduğu an (1. yarı) */
window.KARISIK=[];
const kartYap=(kod,i,kal)=>{const m=M[kod].tr,md=M[kod].de,e=kutu('k'),pl=el(e,'pl'),ft=el(e,'ft',`<img src="varlik/${i===0?'foto-adana':i===3?'foto-kunefe':'gercek/yer'}.webp">`);
  const kat=(k,q,c)=>{const z=el(e,'m');z.style.webkitMaskImage=z.style.maskImage=`url(${YZ[k]})`;z.style.background=c||'';z.r=q;return z;};
  const ad={tr:kat(kod+'-ad-tr',m.adr),de:kat(kod+'-ad-de',md.adr)},ac={tr:kat(kod+'-ac-tr',m.acr,'#8b8984'),de:kat(kod+'-ac-de',md.acr,'#8b8984')},fi=kat(kod+'-fiyat-tr',m.fir);
  const g=(ad,r)=>{const z=im(e,'gercek/'+ad,0,0,0,0);z.r=r;return z;},su={tr:g(kod+'-sure-tr',m.sur),de:g(kod+'-sure-de',md.sur)},ok=g('adana-ok-tr',m.okr),rz=m.rzr[2]?{tr:g(kod+'-rozet-tr',m.rzr),de:g(kod+'-rozet-de',md.rzr)}:{};
  const hf=el(e,'hf'),kA=karis(m.adh,[31,7,1187,53][i]),kC=karis(m.ach,[211,97,43,19][i]);if(!kal)KARISIK.push(kA.yz,kC.yz);
  const rs=rast(90+i),harf=(h,X,w,fs,cls)=>h.map((q,j)=>q[0].trim()?{c:q[0],x0:q[1],x1:X?X[j]:q[1],y:q[2],w:q[3],h:q[4],d:rs(),e:el(hf,'',q[0],`font-weight:${w};letter-spacing:0;color:${cls}`,'i'),fs}:null).filter(Boolean);
  const A=harf(m.adh,kA.X,700,14.88,'#F5F0E8'),C=harf(m.ach,kC.X,400,12.8,'#8b8984'),D=harf(md.adh,null,700,14.88,'#F5F0E8');
  D.forEach((q,j)=>{const s=A.slice().sort((a,b)=>a.x1-b.x1);q.k=s[Math.round(j*(s.length-1)/(D.length-1))];});
  const hy=(q,s,ox,oy,x,y,op,tr,c)=>{const z=q.e.style;z.fontSize=q.fs*s+'px';z.lineHeight=q.h*s+'px';z.height=q.h*s+'px';z.transform=`translate(${ox+x*s}px,${oy+y*s}px) ${tr||''}`;z.opacity=op;z.visibility=op<.01?'hidden':'visible';if(c)z.color=c;};
  const kon=(z,ox,oy,s,o)=>{const r=z.r;z.style.left=ox-KS*s+'px';z.style.top=oy-KS*s+'px';z.style.width=(r[2]+2*KS)*s+'px';z.style.height=(r[3]+2*KS)*s+'px';G(z,o);};
  /* karttan satıra: önce fiyat sağa açılır, sonra ad ile fiyat aynı hizaya iner; yazılar birbirinin üstünden geçmez */
  const uc=(a,b,f)=>{const o=kar(a,b,f),x=yum(cl(f/.3)),y=yum(cl((f-.45)/.55)),g=FI(i)[2]*o.ps;if(b.nx>a.nx)o.nx=mx(a.nx,b.nx,yum(cl(f/.6)));o.px=Math.min(mx(a.px,b.px,x),o.w-g-14);o.ny=Math.min(mx(a.ny,b.ny,y),o.h-18*o.ns-7);o.py=Math.min(mx(a.py,b.py,y),o.h-21*o.ps-7);return o;};
  const REC=t=>{const T=hik(t),h=TEL(t);let r=kTel(i,h),op=h.o,zi=3,fl='',f=0,gri=0,isk=1,bl=0;
    if(!IK(t)){const a=p(T,4.58+i*.05,.72,io3);op=1;r=kar(r,kMasa(i,t),a);r.ca=cl(1-a*4);r.z+=230*Math.sin(Math.PI*a)*(1-.15*i);if(a>=1)r.z=0;
      if(i===0){r.z+=70*ara(T,5.46,6.42,.3,.2);f=p(T,6.42,.54,io3);if(f>0){const z=r.z;r=uc({...r,z},kSat(0,t),f);r.z+=260*Math.sin(Math.PI*f);r.rz=-7*Math.sin(Math.PI*f);zi=f>=1?5:9;}}
      else{const s=p(T,5.46,.4,yum)*(1-p(T,COZ[i]-.06,.26,yum)),v=ara(T,COZ[i]-.02,[0,8.06,8.12,9.36][i],.24,.3);gri=p(T,[0,8.06,8.14,9.38][i],.5,yum);isk=1-.5*s;bl=6*s;r.z+=110*v-330*gri-700*p(T,10.36,.6,io3);r.rx+=9*gri;const c=p(T,10.36,.6,io3);r.x+=(344-r.x)*c;r.y+=(900-r.y)*c;r.ox=r.x+r.w/2;r.oy=r.y+r.h/2;op=(1-.22*gri)*(1-p(T,10.62,.24,yum));}}
    else{const s=i?p(t,21.98,.3,yum)*(1-p(t,UC[i]-.36,.22,yum)):0,v=i===1||i===2?ara(t,21.74,21.98,.16,.2):0;const vz=DAL+.06+i*.075;r.z+=80*tep(t,vz,.46);r.rx-=7*tep(t,vz,.46);gri=.85*s;isk=1-.52*s;r.z+=70*v+(i?340*p(t,UC[i]-.36,.3):200*p(t,UC[0]-.16,.2));f=p(t,UC[i],.42,io3);if(f>0){r=uc(r,kSat(i,t),f);r.z+=200*Math.sin(Math.PI*f);r.rz=[-6,5,-5,6][i]*Math.sin(Math.PI*f);op=1;zi=f>=1?5:9;}else if(i&&t>UC[i]-.36)zi=7;
      const d=p(t,DIL,.46,io3);if(i===0&&d>0){const a0=r,q=kDil(t),d1=p(t,DIL,.24,yum),d2=p(t,DIL+.2,.3,io3);r=kar(r,q,d);r.ny=mx(a0.ny,q.ny,d1);r.py=mx(a0.py,q.py,d1);r.px=mx(a0.px,q.px,d2);r.z+=150*Math.sin(Math.PI*d);zi=8;}else if(d>0)op=1-p(t,DIL,.2,yum);}
    const dd=i===0&&IK(t)?p(t,DIL,.46,io3):0;r.pk=dd>0?p(dd,.03,.09,yum):f>0?1-p(f,.66,.14,yum):1;r.ink=1-r.pk;if(f>0)r.pa=f<1||dd>0?1:0;if(f>0)r.ca=dd>0?0:Math.min(r.ca,cl(1-f*9));if(f>0&&f<1){r.sh=Math.sin(Math.PI*f);r.r1=r.r4=mx(r.r1,14,f);}return{r,op,zi,gri,isk,bl};};
  if(kal){const R0=t=>{const h=TEL(t);return{r:kTel(i,h),op:h.o,zi:3,gri:0,isk:1,bl:0};};REC.k=R0;}
  const RC=kal?REC.k:REC;nesne(e,t=>kal?t>=UC[i]&&t<BUY+.3&&TEL(t).o>.002:(t<QRY||t>=DON)&&t<26.2&&!(i&&t>DIL+.22)&&REC(t).op>.002,t=>{const T=hik(t),{r,op,zi,gri,isk,bl}=RC(t),gs=IK(t)?0:gri;Y(e,r);G(e,op);e.style.zIndex=zi;e.style.filter=(gri>.004?`grayscale(${gri}) `:'')+(isk<.996?`brightness(${isk}) `:'')+(bl>.05?`blur(${bl}px)`:'')||'none';
    pl.style.opacity=r.pa;pl.style.background=renk(renkA(KREM,[17,17,17],r.pk??1),[86,100,94],gs);pl.style.borderRadius=r.pr+'px';pl.style.boxShadow=`inset 0 0 0 ${Math.max(1.6,Math.min(2.4,r.cs))}px rgba(255,255,255,${r.cv}),0 ${34*r.sh}px ${70*r.sh}px rgba(4,20,14,${.55*r.sh})`;
    ft.firstChild.style.mixBlendMode=gs>.01&&i<3?'luminosity':'normal';ft.style.cssText=`background:${renk([17,17,17],[86,100,94],gs)};left:${r.fx}px;top:${r.fy}px;width:${r.fw}px;height:${r.fh}px;border-radius:${r.r1}px ${r.r2}px ${r.r3}px ${r.r4}px`;
    const nk=renk(renkA(ADK,[178,189,183],gs),ORMAN,r.ink);kon(fi,r.px,r.py,r.ps,1);fi.style.background=renk(renkA(ALTIN,[178,189,183],gs),ORMAN,r.ink);
    /* ad: durağanken sitenin görüntüsü, harfler yer değiştirirken tek tek harf */
    const ik=IK(t),kr=ik||T>=3.6&&!(T>=COZ[i]+.5),cv=ik&&t>=22.02,canli=kr&&!cv;kon(ad.tr,r.nx,r.ny,r.ns,canli||ik?0:1);kon(ad.de,r.nx,r.ny,r.ns,cv?1:0);ad.tr.style.background=ad.de.style.background=nk;
    const dg=(x,y)=>DAL+Math.hypot(r.x+x-330,r.y+y-712)/1500*.34,dc=ik?p(t,dg(119*r.cs,60*r.cs)+.14,.2,yum):0,hc=T>=3.6||ik;
    kon(ac.tr,119*r.cs,m.acr[1]*r.cs,r.cs,hc?0:r.ca);kon(ac.de,119*r.cs,md.acr[1]*r.cs,r.cs,dc*r.ca);kon(su.tr,su.tr.r[0]*r.cs,su.tr.r[1]*r.cs,r.cs,r.ca*(1-dc));kon(su.de,su.de.r[0]*r.cs,su.de.r[1]*r.cs,r.cs,r.ca*dc);kon(ok,ok.r[0]*r.cs,ok.r[1]*r.cs,r.cs,r.ca);if(rz.tr){kon(rz.tr,6*r.cs,6*r.cs,r.cs,r.ca*(1-dc));kon(rz.de,6*r.cs,6*r.cs,r.cs,r.ca*dc);}
    hf.style.display=canli||(hc&&r.ca>.01&&dc<1)?'':'none';if(hf.style.display==='none')return;
    A.forEach((q,j)=>{if(!canli){q.e.style.visibility='hidden';return;}const a=p(T,3.62+q.d*.2,.34,io3),b=p(T,COZ[i]+q.d*.16,.32,io3),k=ik?1:a*(1-b),y=(j%2?1:-1)*9*Math.sin(Math.PI*k);let op=1,tr='',yy=0,c='#F5F0E8';
      if(ik){const d=cl((t-dg(r.nx+q.x1*0,r.ny)-q.x1*r.ns/1500*.5)/.17);op=d>=1?0:1;yy=-11*gir(d);tr=`rotateX(${88*d}deg)`;c=renk(ADK,ALTIN,cl(d*2.2));}
      hy(q,r.ns,r.nx-m.adr[0]*r.ns,r.ny-m.adr[1]*r.ns,mx(q.x0,q.x1,k),q.y+(ik?yy:y),op,tr,c);});
    D.forEach(q=>{if(!canli||!ik){q.e.style.visibility='hidden';return;}const d=cl((t-dg(r.nx,r.ny)-q.k.x1*r.ns/1500*.5-.15)/.3),g=cik(d);hy(q,r.ns,r.nx-md.adr[0]*r.ns,r.ny-md.adr[1]*r.ns,mx(q.k.x1,q.x0,g),q.y-13*(1-g),d<=0?0:1,`rotateX(${-88*(1-g)}deg) scale(${1+.14*Math.sin(Math.PI*g)})`,renk(ALTIN,ADK,yum(cl(d*1.5-.5))));});
    C.forEach((q,j)=>{const a=p(T,3.66+q.d*.22,.34,io3),k=ik?1:a,y=(j%2?1:-1)*6*Math.sin(Math.PI*k),d=ik?cl((t-dg(119*r.cs,60*r.cs))/.2):0;hy(q,r.cs,0,0,mx(q.x0,q.x1,k),q.y+(ik?-6*d:y),(hc?1:0)*r.ca*(1-d));});});};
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
(()=>{const s=2.94,P={x:112,y:392,w:160*s,h:360*s},e=kutu('k','','border-radius:24px;overflow:hidden;box-shadow:0 60px 110px #000000b0,0 0 0 2px #ffffff24'),a=im(e,'gercek/dil-tr',0,0,P.w,P.h),b=im(e,'gercek/dil-de',0,0,P.w,P.h),v=el(e,'a','',`left:6px;width:${P.w-12}px;top:${DILSEC[2][0]*s}px;height:${DILSEC[2][1]*s}px;border:6px solid #C9A84C;border-radius:16px`);
  nesne(e,t=>t>=DON-.12&&t<21.36,t=>{const g=yay(t,DON-.1,.42),c=p(t,DAL+.06,.24,gir),z=TEL(t),k=mx(.1,1,g)*(1-.92*c);e.style.width=P.w+'px';e.style.height=P.h+'px';e.style.transformOrigin='0 0';e.style.transform=`translate(${mx(z.x+z.b+20*z.s,P.x,g*(1-c))}px,${mx(z.y+z.b+50*z.s,P.y,g*(1-c))+Math.sin(t*1.3)*3}px) perspective(2400px) translateZ(${80*g}px) rotateY(${mx(-30,5,g)}deg) scale(${k})`;G(e,p(t,DON-.12,.05,yum)*(1-p(t,DAL+.25,.06,yum)));e.style.zIndex=8;
    G(b,p(t,20.94,.08,yum));G(v,p(t,20.72,.16,yum));v.style.transform=`scale(${mx(1.12,1,p(t,20.72,.26))-.05*tep(t,20.9,.16)})`;});
  /* seçimden yayılan dalga */
  [0,1].forEach(i=>{const h=kutu('k','',`border-radius:50%;border:${i?5:16}px solid #C9A84C`);nesne(h,t=>t>DAL-.06+i*.09&&t<21.9,t=>{const q=cl((t-DAL+.06-i*.09)/.5),r=mx(20,1450,q);h.style.width=h.style.height=2*r+'px';h.style.transform=`translate(${330-r}px,${712-r}px)`;h.style.zIndex=7;G(h,.85*(1-q));});});})();

/* ── 28 dil ── */
const DILLER=['Türkçe','English','Deutsch','Français','Español','Italiano','Русский','العربية','中文','日本語','한국어','Português','Nederlands','Ελληνικά','Svenska','Polski','हिन्दी','Українська','Română','Magyar','ไทย','Tiếng Việt','עברית','فارسی','Български','Dansk','Suomi','Norsk'];
const YF={7:'Arabic',23:'Arabic',8:'SC',9:'JP',10:'KR',16:'Devanagari',20:'Thai',22:'Hebrew'};
const YUZ=[[['de',2,0],['en',1,26.77],['es',4,27.6],['ru',6,28.43]],[['tr',0,26.14],['fr',3,26.95],['it',5,27.78],['ar',7,28.61]]], FL=.22;
const YAN=(()=>{const r=rast(12),s=[...Array(28).keys()].filter(i=>i!==0&&i!==2).map(i=>[r(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),o=[];[2,0,...s].forEach((i,k)=>o[i]=26.12+k*.071);return o;})();
const etk=(i,t)=>{let v=0;YUZ.forEach(S=>S.forEach(([,n,a],k)=>{if(n===i)v=Math.max(v,p(t,Math.max(a,25.98),.18,yum)*(k<3?1-p(t,S[k+1][2],.18,yum):1-p(t,SOR-.1,.2,yum)));}));return v;};
(()=>{const g=kutu('k','','width:1080px;height:1920px'),L=DILLER.map((d,i)=>el(g,'dl ad',d,`left:0;top:0;${YF[i]?`font-family:"Noto Sans ${YF[i]}";font-weight:650`:''}${YF[i]==='Arabic'||i===22?';direction:rtl':''}`));
  nesne(g,t=>t>=25.9&&t<30.2,t=>{g.style.zIndex=t>=SOR?8:3;G(g,1);L.forEach((e,i)=>{const c=i%4,r=i>>2,x=140+c*200,y=787+r*98,a=p(t,25.86+(r+c)*.022,.34),y1=p(t,YAN[i],.2,yum),v=etk(i,t),k=p(t,SOR+Math.abs(i%4-1.5)*.03+(6-r)*.012,.3,x=>x*x),n=Math.sin(t*1.1+i)*1.5;
      e.style.transform=`translate(${mx(x,440,k*.8)}px,${mx(y+mx(50,0,a),831,k*.8)+n}px) scale(${(1+.1*v+.1*tep(t,YAN[i],.3))*(1-.55*k)})`;e.style.color=renk(KREM,ALTIN,v);G(e,p(t,25.86+(r+c)*.022,.2,yum)*mx(.24,1,y1)*(1-p(k,.3,.5,yum)));});});
  const b=el(basliklar,'','<span style="display:block;overflow:hidden;padding:0 60px 12px 0"><u style="display:inline-block">28 dil</u></span>','position:absolute;left:134px;top:214px;font-size:178px;line-height:196px;font-weight:800;letter-spacing:-9px;color:#C9A84C;white-space:nowrap'),u=b.querySelector('u');
  nesne(b,t=>t>=25.9&&t<29.9,t=>{const g=p(t,25.98,.44),c=p(t,SOR-.04,.32,io3),n=YAN.filter(q=>t>=q).length;u.textContent=Math.max(1,n)+' dil';u.style.transform=`translateY(${mx(112,0,g)-150*c}%) scale(${1+.07*tep(t,28.02,.46)})`;u.style.transformOrigin='0 60%';});
  /* iki yuva: aynı kart, dilden dile döner */
  YUZ.forEach((S,j)=>{const e=kutu('k'),F=S.map(([d])=>{const f=el(e,'a','','inset:0;border-radius:26px;overflow:hidden;background:#111;box-shadow:inset 0 0 0 2px rgba(255,255,255,.17)'),ar=d==='ar',m=M.adana[d],n=52/14.88,q=44/16.32,nw=(m.adr[2]+2*KS)*n,pw=(M.adana.tr.fir[2]+2*KS)*q;im(f,'foto-adana',ar?594:0,0,206,150).firstChild.style.objectFit='cover';
      const z=(k,x,y,w,h,c)=>el(f,'m','',`left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c};-webkit-mask-image:url(${YZ[k]});mask-image:url(${YZ[k]})`);z('adana-ad-'+d,ar?800-238-nw+KS*n:238-KS*n,14-KS*n,nw,(m.adr[3]+2*KS)*n,'#F5F0E8');z('adana-fiyat-tr',ar?800-238-pw+KS*q:238-KS*q,82-KS*q,pw,(M.adana.tr.fir[3]+2*KS)*q,'#C9A84C');return f;});
    nesne(e,t=>t>=(j?26.12:26.18)&&t<30,t=>{const a=j?p(t,26.12,.24,io3):1,k=p(t,SOR,.46,io3),r=kar({...DK[j]},{x:240,y:800,w:600,h:112.5},k);if(j)r.y-=166*(1-a);Y(e,{...mrk({...DK[j],y:DK[j].y+Math.sin(t+j*.6*0)*3}),z:30-(j?1:0),rx:1,ry:sal(t)*1.4});if(j&&a<1||k>0){const q=mrk({...DK[j],x:r.x-100*k*0,y:r.y+Math.sin(t)*3});q.x=mx(DK[j].x,140,k);Y(e,{...q,z:30-(j?1:0)-260*k,rx:1,ry:sal(t)*1.4});}
      e.style.zIndex=j?5:6;G(e,(j?p(t,26.12,.06,yum):1)*(1-p(t,SOR+.36,.1,yum)));let n=0;S.forEach((q,i)=>{if(t>=q[2])n=i;});const q=n?p(t,S[n][2],FL,io3):1;
      F.forEach((f,i)=>{const on=i===n||(i===n-1&&q<1);f.style.display=on?'':'none';if(!on)return;const d=i===n?90*(1-q):-90*q;f.style.transform=`perspective(1900px) translateZ(-75px) rotateX(${d}deg) translateZ(75px)`;f.style.visibility=Math.abs(d)<89.5?'visible':'hidden';f.style.filter=q<1?`brightness(${1-.45*Math.abs(d)/90})`:'none';});});});})();

/* ── soru kartı → düğme ── */
(()=>{const S0=IZG,S1={x:100,y:650,w:880,h:460},B1={x:150,y:1000,w:780,h:184};
  const e=kutu('k','','background:#F4F1E8;box-shadow:0 60px 120px #04140e90'),hp=kutu('k','','background:#C9A84C;overflow:hidden'),pr=el(hp,'a','','top:-40%;height:180%;width:120px;background:linear-gradient(90deg,#fff0,#ffffff80,#fff0)'),yz=kutu('k','<div class="ln"><u>Menünüz</u></div><div class="ln"><u><b>kaç dil</b> konuşuyor?</u></div>','color:#0D2B22;font-size:88px;line-height:112px;font-weight:800;letter-spacing:-3.4px;white-space:nowrap'),u=[...yz.querySelectorAll('u')],kd=yz.querySelector('b');[...yz.children].forEach(q=>q.style.cssText='overflow:hidden;padding:0 0 14px 0;margin-bottom:-6px;width:max-content;margin-left:66px');u.forEach(q=>q.style.display='block');kd.style.cssText='font-weight:800;position:relative';
  const dy=kutu('k','Bize mesaj atın','color:#0D2B22;font-size:88px;line-height:184px;font-weight:800;letter-spacing:-3px;text-align:center;white-space:nowrap');
  const halka=[34.02,34.52].map(a=>{const h=kutu('k','','border:6px solid #C9A84C');nesne(h,t=>t>=a&&t<a+1,t=>{const q=cl((t-a)/1);Y(h,{...mrk(B1),sc:1+.16*cik(q)});h.style.borderRadius='46px';h.style.zIndex=4;G(h,.75*(1-q));});return h;});
  const sr=t=>{const g=p(t,SOR,.5,io3),c=p(t,DUG,.6,io3);let r=kar(S0,S1,g);r=kar(r,{x:B1.x+10,y:B1.y+6,w:B1.w-20,h:B1.h-12},c);return{...mrk({...r,y:r.y+mx(Math.sin(t*1.05+1)*3,Math.sin(t*1.05)*4,g)}),ry:sal(t)*mx(1.3,2,g)*(1-c*.4),rx:mx(1.2,1.5,g)+10*Math.sin(Math.PI*g),z:120*tep(t,SOR,.5),g,c};};
  nesne(e,t=>t>=SOR&&t<DUG+.7,t=>{const r=sr(t);Y(e,r);e.style.background=renk(KOYU,KREM,p(t,SOR+.1,.2,yum));e.style.borderRadius=mx(26,40,r.g)+'px';e.style.zIndex=7;G(e,(1-p(t,DUG+.4,.2,yum)));});
  nesne(yz,t=>t>=SOR+.3&&t<DUG+.36,t=>{const r=sr(t);yz.style.zIndex=9;Y(yz,{...r,x:r.ox-S1.w/2,y:r.oy-S1.h/2+112,w:S1.w,h:260});const c=p(t,DUG,.28,io3);u.forEach((q,i)=>{const g=p(t,SOR+.32+i*.07,.44);q.style.transform=`translateY(${mx(118,0,g)-150*c}%)`;});});
  const HP={x:S1.x+44,y:S1.y+112+106+4,w:306,h:120};an.push(()=>{if(!HP.ok&&kd.offsetWidth){HP.w=kd.offsetWidth+44;HP.ok=1;}});yz.style.display='';
  nesne(hp,t=>t>=30.4,t=>{const r=sr(t),g=p(t,30.45,.34),c=p(t,DUG,.6,io3),n=tep(t,34.0,.44)+tep(t,34.5,.42),h={...HP,y:HP.y+Math.sin(t*1.05)*4*(1-c),w:HP.w*mx(.12,1,g)},b=kar(h,{...B1,y:B1.y+Math.sin(t*1.05)*4},c),q=mrk(b);if(c<=0){q.ox=r.ox;q.oy=r.oy;}hp.m=q;Y(hp,{...q,ry:r.ry,rx:c<=0?r.rx:0,z:c<=0?0:120*tep(t,DUG,.6),sc:1+.045*n});hp.style.zIndex=8;hp.style.borderRadius=mx(26,44,c)+'px';hp.style.boxShadow=`0 ${34*c}px ${70*c}px rgba(4,20,14,${.5*c})`;G(hp,p(t,30.45,.12,yum));
    const l=[32.9,34.9,36.0].map(a=>cl((t-a)/.8)).find(z=>z>0&&z<1)||0;pr.style.left=mx(-30,120,l)+'%';pr.style.transform='rotate(18deg)';pr.style.opacity=l?1:0;});
  nesne(dy,t=>t>=DUG+.2,t=>{const g=p(t,DUG+.27,.4),n=tep(t,34.0,.44)+tep(t,34.5,.42);Y(dy,{...mrk({...B1,x:hp.m.x+hp.m.w/2-B1.w/2,y:hp.m.y+hp.m.h/2-B1.h/2-6}),ry:sal(t)*1.2,sc:mx(.8,1,g)*(1+.045*n)});dy.style.zIndex=10;G(dy,p(t,DUG+.27,.16,yum));});
  const lg=kutu('k','<img src="varlik/logo-white.svg">');nesne(lg,t=>t>=DUG+.1,t=>{const g=p(t,DUG+.2,.7);Y(lg,{...mrk({x:190,y:mx(860,716,g)+Math.sin(t*.9)*4,w:700,h:208}),z:mx(-260,0,g),rx:mx(38,0,g),ry:sal(t)*2});lg.style.zIndex=3;G(lg,p(t,DUG+.2,.3,yum));});})();

/* ── kamera ── */
const GEC=[1.62,4.56,10.36,CEV,SAC,BUY,DIL,SOR,DUG];
window.SURE=SURE;window.seek=t=>{const ky=GEC.reduce((s,g)=>s+200*p(t,g,.9,io),0)-420*p(t,GS,2.7,io3);motif(t,ky);document.getElementById('isik').style.transform=`translate(${Math.sin(t*.3)*90}px,${Math.cos(t*.24)*60}px)`;an.forEach(f=>f(t));};
const FN=['800 80px Manrope','700 40px "Plus Jakarta Sans"','400 40px "Plus Jakarta Sans"'];
Promise.all([...FN.map(f=>document.fonts.load(f,'aşĞ₺ü')),document.fonts.load('600 40px Manrope','Русский Ελληνικά Tiếng Việt Română'),...Object.entries(YF).map(([i,f])=>document.fonts.load(`600 40px "Noto Sans ${f}"`,DILLER[i])),...[...document.images].map(i=>i.decode()),...Object.values(YZ).map(u=>{const i=new Image();i.src=u;return i.decode();}),location.search.includes('ekran')?0:ekranResmi.decode()]).then(()=>{seek(0);window.ready=true;
  if(!location.search.includes('render')){const s=Math.min(innerWidth/W,innerHeight/H),g=document.getElementById('stage');g.style.transform=`scale(${s})`;g.style.transformOrigin='0 0';const b=performance.now();(function d(){seek((performance.now()-b)/1000%SURE);requestAnimationFrame(d);})();}}).catch(e=>{window.hata=String(e);console.error(e);});
