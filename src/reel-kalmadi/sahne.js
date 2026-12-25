/* seek(t): karenin tamamı zamandan hesaplanır, durum tutulmaz (reel-panel ile aynı düzen). Kahraman: künefe; her sahnede bir öğenin içinde ekranda kalır. */
const W=1080,H=1920,SURE=41;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mx=(a,b,x)=>a+(b-a)*x;
const yum=x=>x*x*(3-2*x), cik=x=>1-Math.pow(1-x,4), io3=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, io=x=>x<.5?8*x*x*x*x:1-Math.pow(-2*x+2,4)/2;
const p=(t,a,d,e=cik)=>{const v=e(cl((t-a)/d));if(v!==v)throw Error('NaN t='+t);return v;};
const yay=(t,a,d=.62)=>{const x=cl((t-a)/d);return x<=0?0:x>=1?1:1-Math.exp(-6.2*x)*Math.cos(9.2*x)*(1-x*x*x);};
const tep=(t,a,d)=>{const x=(t-a)/d;return x<=0||x>=1?0:Math.sin(Math.PI*x);};
const ara=(t,a,b,g=.25,c=.25)=>p(t,a,g,yum)*(1-p(t,b,c,yum));
const el=(ust,cls='',html='',st='',tag='div')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;e.style.cssText=st;ust.appendChild(e);return e;};
const T=(e,{x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1})=>{e.style.transform=`translate(${x}px,${y}px) perspective(2400px) translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`;};
const G=(e,v)=>{e.style.opacity=v;e.style.visibility=v<=.002?'hidden':'visible';};
const D=(a,b,x)=>({x:mx(a.x,b.x,x),y:mx(a.y,b.y,x),w:mx(a.w,b.w,x),h:mx(a.h,b.h,x)});
const B=(e,r,o={})=>{e.style.width=r.w+'px';e.style.height=r.h+'px';T(e,{...o,x:r.x+(o.x||0),y:r.y+(o.y||0)});};
const yer=(e,x,y,w,h)=>{e.style.left=x+'px';e.style.top=y+'px';if(w!==undefined)e.style.width=w+'px';if(h!==undefined)e.style.height=h+'px';};
const yz=(e,x,y,f)=>{e.style.left=x+'px';e.style.top=y+'px';e.style.fontSize=f+'px';e.style.lineHeight=1.2*f+'px';};
const rk=(a,b,x)=>`rgb(${a.map((v,i)=>Math.round(mx(v,b[i],x)))})`;
const KREM=[244,241,232],KOYU=[17,17,17],ORMAN=[13,43,34],ALTIN=[201,168,76],BEYAZ=[255,255,255];
const dunya=document.getElementById('dunya'), basliklar=document.getElementById('basliklar');
const an=[], nesne=(a,b,e,f)=>an.push(t=>{const on=t>=a&&t<b;e.style.display=on?'':'none';if(on)f(t);});
const kutu=(html='',st='',cls='k')=>el(dunya,cls,html,st);
const foto=(ust,ad)=>el(ust,'foto',`<img src="varlik/foto/${ad}.jpg">`);
const gr=(ust,ad)=>el(ust,'',`<img src="varlik/gercek/${ad}.webp" style="display:block;width:100%;height:100%">`,'position:absolute;left:0;top:0;width:100%;height:100%');   /* menüden alınmış gerçek katman */
const salin=(t,f=1)=>({ry:Math.sin(t*1.3+f)*1.9,rx:1.2+Math.sin(t*1.05+f*2)*.9});
const yuz=(t,f=0)=>Math.sin(t*1.9+f)*6;

/* ── zaman: ses.mp3 ölçümü (sn) ── */
const D1=.70, M12=1.36, M23=3.72, SAY=4.12, DUR=5.42, KUN=5.92, M3F=6.96, M34=8.2, GIT=8.5, VAR=9.34, DON=9.86, M45=10.56, D2=11.62, SOL=12.3, CIZ=12.95, SIF=13.85, M6=15.25, CEV=17.12, M67=18.74, M78=24.76, TAP=26.98, M89=28.5, M910=31.62, UC=32.98, M11=34.02, M1112=36.62;

/* ── zemin ── */
const rast=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const motif=(()=>{const c=document.getElementById('motif').getContext('2d'), r=rast(77);
  const m=[...Array(64)].map(()=>({x:r()*1240-80,y:r()*2300-190,b:r()>.72?46:26,d:.25+r()*.75,o:.018+r()*.04}));
  return (t,kx,ky)=>{c.clearRect(0,0,W,H);m.forEach(q=>{const y=((q.y-t*13*q.d-ky*q.d+190)%2300+2300)%2300-190, x=((q.x-kx*q.d+80+Math.sin(t*.22+q.y)*16*q.d)%1240+1240)%1240-80;c.fillStyle=`rgba(244,241,232,${q.o})`;c.beginPath();c.roundRect(x,y,q.b,q.b,q.b*.2);c.fill();});};})();

/* ── başlıklar ── satırlar sözle ayrı ayrı girer */
[[['En sevilmeyen',1.98],['iki kelime.',2.92],3.74],[['Tatlı gitti,',15.5],['hesap geldi.',17.7],18.76],[['Hazır olan',31.74],['öne çıksın.',31.98],33.92]].forEach(([a,b,c])=>{
  const e=el(basliklar,'b',[a,b].map(q=>`<span><u>${q[0]}</u></span>`).join('')),u=[...e.querySelectorAll('u')];
  nesne(a[1]-.05,c+.4,e,t=>{const k=p(t,c,.32,io3);u.forEach((q,i)=>{const g=p(t,[a,b][i][1],.5);q.style.transform=`translateY(${mx(130,0,g)-138*k}%)`;});});});

/* ── damga ── */
const damga=(ust,w)=>el(ust,'','<img src="varlik/damga.webp" style="display:block;width:100%">',`position:absolute;width:${w}px;height:${w*.35}px;transform-origin:50% 50%`);
/* ── mürekkep zerreleri ── */
const ZR=(()=>{const r=rast(31);return[...Array(30)].map((_,i)=>({a:i/30*6.283+r()*.3,u:360+r()*330,b:7+r()*17,d:r()}));})();

/* ═════ 1–3 ═════ kahraman kart: büyük kart → menüdeki şerit kart (tek öğe) */
const R1={x:120,y:262,w:840,h:1120}, R2={x:246,y:484,w:588,h:792};
const P3={x:92,y:262,w:616,h:1330,b:13}, k3=(P3.w-26)/390, YUVA=1210.34, Y3=388, SL3={x:P3.x+13+16*k3,y:P3.y+13+Y3*k3,w:358*k3,h:98*k3};
const FL3={x:172,y:SL3.y+73-100,w:736,h:201.5}, PO3={x:146,y:SL3.y+73-108,w:788,h:215.7};
const T5={x:150,y:380,w:780,h:900}, FL={x:160,y:520,w:760,h:600};
const telefon=(ust,w,h,r,bz)=>{const k=el(ust,'k','',`width:${w}px;height:${h}px;transform-style:preserve-3d`);
  for(let i=15;i>=0;i--)el(k,'tl','',`--r:${r}px;background:${i===0?'#141513':i<3?'#8d8a7c':i<13?'#3a3b37':'#77756a'};transform:translateZ(${-i*2.6}px)${i===15?';box-shadow:0 70px 120px #020c08a8':''}`);
  const e=el(k,'ekran','',`left:${bz}px;top:${bz}px;width:${w-2*bz}px;height:${h-2*bz}px;border-radius:${r-bz}px;transform:translateZ(.6px)`);
  el(k,'tl','',`--r:${r}px;box-shadow:inset 0 0 0 3px #8d8a7c80;transform:translateZ(.9px)`);return{k,e};};

/* telefon ve akan liste */
(()=>{const ph=telefon(dunya,P3.w,P3.h,84,P3.b),ls=el(ph.e,'','<img src="varlik/gercek/liste.webp" style="display:block;width:100%">',`position:absolute;left:0;top:0;width:${390*k3}px`),ar=el(ph.e,'','',`position:absolute;left:0;top:0;width:100%;height:${69*k3}px;background:#0d0d11`),n1=gr(ph.e,'nav-1'),n2=gr(ph.e,'nav-2');[n1,n2].forEach(n=>yer(n,0,0,390*k3,69*k3));
  nesne(M23,M3F+.8,ph.k,t=>{const g=p(t,M23+.1,.72),c=p(t,M3F-.02,.75,io3),y=mx(-74,YUVA-Y3,p(t,SAY,DUR+.22-SAY,x=>x<.18?x*x*2.2:mx(.0713,1,1-Math.pow(Math.max(0,1-(x-.18)/.82),2.1)))),d=p(t,KUN-.04,.3,yum);
    T(ph.k,{x:P3.x-260*c,y:P3.y+mx(1500,0,g)+yuz(t)*.6+900*c,z:-500*c,rx:mx(-24,1.4,g)-10*c,ry:mx(20,3,g)+Math.sin(t*1.2)*1.2+20*c,rz:-5*c});G(ph.k,1-p(t,M3F+.3,.4,yum));
    ls.style.transform=`translateY(${-y*k3}px)`;ls.style.opacity=1-.68*d;const s=y>560?1:0;n1.style.visibility=s?'hidden':'visible';n2.style.visibility=s?'visible':'hidden';n1.style.opacity=n2.style.opacity=1-.45*d;});})();

(()=>{const e=kutu(),sh=el(e,'','','position:absolute;inset:0;border-radius:44px;box-shadow:0 60px 120px #020c08b8,0 14px 34px #020c0880'),ic=el(e,'clip','','background:#111'),fo=foto(ic,'kunefe'),im=fo.firstChild,kr=el(ic,'','','position:absolute;left:0;right:0;height:34%;background:linear-gradient(#1110,#111)'),ad=el(ic,'a','Fıstıklı Künefe','font-weight:800;letter-spacing:-.03em;color:#F4F1E8'),fy=el(ic,'a sayi','160 ₺','font-weight:800;letter-spacing:-.02em;color:#C9A84C'),ge=gr(e,'kunefe'),hl=el(e,'','','position:absolute;inset:-7px;border:7px solid #C9A84C;border-radius:38px'),pr=el(ic,'','','position:absolute;top:-30%;height:160%;width:180px;background:linear-gradient(90deg,#fff0,#ffffff38,#fff0);transform:rotate(16deg)');
  const zr=ZR.map(q=>el(e,'','',`position:absolute;left:0;top:0;width:${q.b}px;height:${q.b*(.6+.5*q.d)}px;border-radius:${q.b*.35}px;background:#D63B3B`)),hal=el(e,'','','position:absolute;border:10px solid #F4F1E8;border-radius:70px'),fl=el(ic,'','','position:absolute;inset:0;background:#F4F1E8'),dm=damga(e,800);
  nesne(-1,M3F+.42,e,t=>{const a=p(t,M12,.72,io3),b=p(t,M23+.12,.66,io3),dk=p(t,DUR,.24,io3),po=yay(t,KUN,.5),fs=p(t,M3F,.66,io3);
    let r=D(D(R1,R2,a),FL3,b);r=D(r,SL3,dk);r=D(r,PO3,po);r=D(r,{...FL,h:FL.h},fs);const q=b,u=r.w/780,k=r.w/358,h=r.h;
    const s=t-D1,vur=s>0?Math.exp(-7.5*s):0,sx=s>0?Math.sin(s*62)*17*vur:0,sr=s>0?Math.sin(s*47)*2.6*vur:0,lift=tep(t,M23+.1,.75);
    B(e,r,{x:sx+20*tep(t,SAY,DUR-SAY+.1),y:yuz(t)*(1-dk*.7)+(s>0?22*vur*Math.cos(s*50):0),z:mx(60*p(t,.0,.6,yum),0,a)-90*(s>0?Math.exp(-11*s):0)+120*lift*(1-0)+60*tep(t,KUN,.5),rz:sr-2.4*a*(1-b)*Math.sin((t-M12)*1.6)-7*tep(t,M23,.6),ry:mx(mx(-7,0,p(t,0,D1))+salin(t).ry,3+Math.sin(t*1.2)*1.2,b),rx:mx(mx(6,1,p(t,0,D1)),1.4,b)-16*lift});
    const rad=mx(44*u,14*k,q);ic.style.borderRadius=sh.style.borderRadius=rad+'px';
    const ph=mx(.765*h,96*k,q);yer(fo,mx(0,k,q),mx(0,k,q),mx(r.w,106*k,q),ph);fo.style.borderRadius=mx(0,13*k,q)+'px 0 0 '+mx(0,13*k,q)+'px';
    const kal=p(t,D1,.06)*(1-p(t,M23+.05,.3,yum));im.style.transform=`scale(${mx(1.13,1.02,p(t,0,1.1))+.02*Math.sin(t*.9)*(1-q)})`;ad.style.opacity=fy.style.opacity=cl(Math.abs(2*q-1)*2-1);fo.style.filter=`brightness(${1-.3*kal}) saturate(${1-.25*kal})`;
    kr.style.top=ph-.33*h+'px';kr.style.opacity=1-q;yz(ad,mx(46*u,119*k,q),mx(.765*h+20*u,15.4*k-2,q),mx(76*u,14.9*k,q));yz(fy,mx(46*u,119*k,q),mx(.765*h+112*u,61.5*k,q),mx(88*u,16.3*k,q));
    const gk=p(t,M23+.5,.22,yum);G(ge,gk*(1-p(t,M3F+.06,.22,yum)));ic.style.opacity=gk>=1?0:1;sh.style.opacity=1-p(t,M3F+.1,.25,yum);const hv=ara(t,KUN,M3F-.06,.18,.16);G(hl,hv);hl.style.borderRadius=14*k+7+'px';
    pr.style.left=mx(-40,130,cl((t+.12)/.75))+'%';pr.style.opacity=t<.7?1:0;fl.style.opacity=s>0?.34*Math.exp(-16*s):0;
    /* ilk damga: hızlı, sert */
    const in1=cl((t-(D1-.17))/.17),out=p(t,M23,.24,x=>x*x),ds=t<D1?mx(3.5,1,in1*in1*in1):1+.05*(s>0?Math.sin(s*58)*Math.exp(-13*s):0)+.05*(tep(t,2.98,.26)+tep(t,3.24,.26))*(t<M23?1:0)+1.9*out;
    dm.style.left=(r.w-800)/2+'px';dm.style.top=mx(.40,.40,q)*h-140+'px';dm.style.transform=`translateY(${-160*out}px) rotate(${t<D1?mx(9,-9,in1):-9+16*out}deg) scale(${ds*mx(1,.80,a)})`;G(dm,t<D1-.17?0:t<D1?cl(in1*2.2):1-out);
    const z1=p(t,D1,.55),zt=t<M23?z1:1-p(t,M23,.22),zo=t<M23?(1-p(t,D1+.12,.5,yum))*(t>=D1?1:0):ara(t,M23,M23+.14,.06,.1);
    zr.forEach((o,i)=>{const f=ZR[i],m=f.u*(.45+.55*zt)*mx(1,.8,a);o.style.transform=`translate(${r.w/2+Math.cos(f.a)*m*1.05-10}px,${.4*h+Math.sin(f.a)*m*.62+90*z1*z1*f.d}px) rotate(${f.a*57+200*zt*f.d}deg) scale(${1-.45*zt})`;G(o,zo);});
    const hz=p(t,D1,.5);yer(hal,(r.w-800)/2-20,.4*h-160,840,320);hal.style.transform=`rotate(-9deg) scale(${1+.42*hz})`;G(hal,t>=D1?.65*(1-hz):0);});})();

/* sayaç */
(()=>{const h=kutu('<i style="position:absolute;left:26px;top:24px;width:84px;height:84px;border-radius:50%;border:8px solid #C9A84C"></i><i class="ib" style="position:absolute;left:64px;top:36px;width:8px;height:34px;border-radius:4px;background:#C9A84C;transform-origin:50% 88%"></i><span class="a sayi" style="left:134px;top:18px;font-size:84px;line-height:96px;letter-spacing:-3px;color:#C9A84C">00:00</span>','width:384px;height:132px;background:#0D2B22;border:3px solid #C9A84C66','k hap'),ib=h.querySelector('.ib'),sp=h.querySelector('span');
  nesne(M23+.34,6.7,h,t=>{const g=yay(t,M23+.38,.5),c=p(t,6.28,.32,io3),n=600*p(t,SAY,DUR-SAY,x=>x<.2?x*x*1.6:mx(.064,1,(x-.2)/.8)),sn=Math.round(n);T(h,{x:556+420*c,y:296+yuz(t,1),z:60,ry:-5+Math.sin(t*1.1)*2,s:mx(.5,1,g)*(1+.1*tep(t,DUR,.32))});G(h,p(t,M23+.38,.14,yum)*(1-c));
    sp.textContent=String(Math.floor(sn/60)).padStart(2,'0')+':'+String(sn%60).padStart(2,'0');ib.style.transform=`rotate(${n*3.6+(t<SAY?-720*(1-p(t,M23+.2,SAY-M23-.2,yum)):0)}deg)`;});})();

/* ═════ fiş ═════ c: 0 geniş, 1 dar */
const disli=(w,h,n)=>{const a=['0 0',`${w}px 0`];const d=w/n;for(let i=0;i<=n;i++)a.push(`${w-i*d}px ${h-18}px`,...(i<n?[`${w-(i+.5)*d}px ${h}px`]:[]));return`polygon(${a.join(',')})`;};
const fisYap=(masa,ad,fiyat,ft)=>{const e=kutu('','transform-origin:50% 0'),sh=el(e,'','','position:absolute;left:3%;right:3%;top:4%;bottom:20px;box-shadow:0 54px 100px #020c08a8,0 12px 28px #020c0870'),ka=el(e,'','','position:absolute;inset:0;background:#F4F1E8;color:#0D2B22'),m=el(ka,'a',masa,'font-weight:800;letter-spacing:-.035em'),cz=el(ka,'','','position:absolute;height:0;border-top:5px dashed #0D2B2255'),fo=foto(ka,ft);
  const l=ad.split(' ').map(s=>{const q=el(ka,'a',s,'font-weight:800;letter-spacing:-.03em'),c=el(q,'','','position:absolute;left:-3%;top:52%;width:106%;height:.13em;margin-top:-.065em;border-radius:9px;background:#D63B3B;transform-origin:0 50%;transform:scaleX(0)');return{q,c};}),f=el(ka,'a sayi',fiyat,'font-weight:800;letter-spacing:-.03em');
  return{e,ka,sh,m,fo,l,f,cz,set(r,c,o={}){B(e,r,o);const u=r.w/mx(720,400,c),L=(a,b)=>mx(a,b,c)*u;ka.style.clipPath=disli(r.w,r.h,Math.round(mx(20,14,c)));
    yz(m,L(52,32),L(34,20),L(92,60));yer(cz,L(52,32),L(166,108),r.w-2*L(52,32));let F={x:L(52,32),y:L(204,130),w:L(250,336),h:L(250,176)};if(o.f)F=D(o.f,F,o.fq);yer(fo,F.x,F.y,F.w,F.h);fo.style.borderRadius=L(26,20)+'px';
    yz(l[0].q,L(338,32),L(196,316),L(68,50));yz(l[1].q,L(338,32),L(270,370),L(68,50));yz(f,L(338,32),L(356,436),L(84,60));}};};

/* ═════ 3 → 6 ═════ */
const LN=650, N0=340, N1=1240, KAM=500;
const git=t=>p(t,GIT,VAR-GIT,io3)-p(t,DON,.84,x=>1-Math.pow(1-x,2.3)*(1+.0*x)); 
(()=>{const g=kutu('','width:1080px;height:1920px'),hat=el(g,'','',`position:absolute;top:${LN-7}px;height:14px;border-radius:9px;background:#C9A84C`),nk=[...Array(22)].map((_,i)=>el(g,'','',`position:absolute;top:${LN-3}px;width:6px;height:6px;border-radius:6px;background:#0D2B22`));
  const dg=['Masa 4','Mutfak'].map(s=>{const d=el(g,'',`<i style="position:absolute;left:50%;top:138px;width:44px;height:44px;margin-left:-22px;border-radius:50%;background:#F4F1E8;border:10px solid #C9A84C"></i><span class="hap" style="left:50%;top:0;transform:translateX(-50%);background:#F4F1E8;color:#0D2B22;font-size:62px;line-height:76px;letter-spacing:-2px;padding:10px 42px 16px;border:6px solid #F4F1E8">${s}</span>`,`position:absolute;top:${LN-160}px;width:400px;height:200px`);return d;}),mh=dg[1].querySelector('span'),mi=dg[1].querySelector('i');
  nesne(M34-.05,M45+.6,g,t=>{const a=p(t,M34,.5),c=p(t,M45,.42,io3),kx=KAM*git(t);T(g,{y:-120*(1-a)-160*c,z:-300*c,rx:4});G(g,p(t,M34,.25,yum)*(1-p(t,M45+.02,.32,yum)));yer(hat,-500-kx,LN-7,mx(0,2600,a));nk.forEach((n,i)=>{n.style.left=-440-kx+i*118+'px';});
    dg.forEach((d,i)=>{d.style.left=[N0,N1][i]-200-kx+'px';});const kz=ara(t,VAR+.04,DON+.1,.12,.3),sl=Math.sin((t-VAR)*42)*9*Math.exp(-5*Math.max(0,t-VAR-.05))*(t>VAR+.05?1:0);mh.style.borderColor=kz>.5?'#D63B3B':'#F4F1E8';mi.style.borderColor=kz>.5?'#D63B3B':'#C9A84C';dg[1].style.transform=`translateX(${sl}px) scale(${1+.07*kz})`;});})();
const F1=fisYap('Masa 4','Fıstıklı Künefe','160 ₺','kunefe');
(()=>{const {e,ka,m,l,f,sh}=F1,kl=el(e,'','','position:absolute;left:50%;top:-34px;width:96px;height:62px;margin-left:-48px;border-radius:14px;background:linear-gradient(#e0c268,#a98a36);box-shadow:0 8px 18px #020c0870'),gl=el(ka,'','','position:absolute;border-radius:60px;background:#0D2B22;filter:blur(26px)'),dm=damga(e,690);
  nesne(M3F+.02,CEV+.36,e,t=>{const a=p(t,M3F,.66,io3),dr=p(t,M34,.46,io3),b=p(t,M45,.56,io3),y6=p(t,M6,.6,io3),k=git(t),v=(git(t+.02)-git(t-.05))/.07,c=dr*(1-b),h=t-D2;
    const RX={x:N0-200+(N1-N0-KAM)*k,y:LN+22+26*p(t,DON,.8,yum),w:400,h:560};let r=D(PO3,FL,a);r=D(r,RX,dr);r=D(r,T5,b);r=D(r,{x:175,y:486,w:730,h:842},y6);
    const bas=h>0?p(h,0,.34)*(1-p(h,.3,.75,yum)):0,cok=p(t,SIF-.05,.9,yum)*(1-p(t,M6,.6,yum)),cv=p(t,CEV,.36,x=>x*x*x*.6+x*.4);
    F1.set(r,c,{y:yuz(t,.5)*(1-c*.8)+46*bas+34*cok,z:90*tep(t,M3F,.66)+110*tep(t,M45,.56)-150*bas,rz:cl(-v*7.5,-13,13)*c+2.6*cok+1.1*Math.sin(t*1.5)*(1-c)*(1-bas)+Math.sin((t-VAR)*11)*5*Math.exp(-3.4*Math.max(0,t-VAR))*(t>VAR&&t<DON?1:0),rx:salin(t).rx*(1-c)+7*bas-7*cok,ry:salin(t,.4).ry*(1-c)+91*cv,f:{x:2,y:2,w:PO3.h*1.07,h:PO3.h-4},fq:a});
    const cr=p(t,M3F+.02,.3,yum);G(e,p(t,M3F+.02,.16,yum)*(cv>=1?0:1));ka.style.background=rk(KOYU,KREM,cr);[m,...l.map(q=>q.q),f].forEach(q=>q.style.opacity=p(t,M3F+.26,.28,yum)*cl(Math.abs(2*c-1)*2.2-1.2));G(kl,ara(t,M34+.18,M45+.02,.2,.16));
    const so=p(t,SOL,1.0,yum);ka.style.filter=so>0?`grayscale(${so}) brightness(${1-.2*so})`:'none';
    l.forEach((q,i)=>{q.c.style.transform=`scaleX(${p(t,CIZ+i*.2,.3,yum)})`;q.q.style.color=rk(ORMAN,[120,128,122],p(t,CIZ,.5,yum));});
    const n=Math.round(160*(1-p(t,SIF,.8,yum)));f.textContent=n+' ₺';f.style.transformOrigin='0 50%';f.style.transform=`scale(${1+.16*tep(t,SIF,.95)})`;
    /* ikinci damga: yavaş, ağır; gölgesi önce düşer */
    const g=cl((t-(M45+.36))/(D2-M45-.36)),q=Math.pow(g,2.4),dx=(r.w-690)/2+10,dy=r.h*.735-120-30*y6;dm.style.left=dx+'px';dm.style.top=dy+'px';dm.style.transform=`translateY(${-250*(1-q)}px) rotate(${mx(-1,-7,q)}deg) scale(${mx(2.05,1,q)*(1-.03*bas)*mx(1,.94,y6)})`;const dc=p(t,15.42,.55,yum);G(dm,cl(g*3.2)*mx(.82,1,q)*(1-dc));dm.style.filter=so>0?`saturate(${1-.35*so})`:'none';
    yer(gl,dx-30*(1-q)-10,dy+10,690+60*(1-q),240);gl.style.opacity=h<0?.42*q*(g>0?1:0):.42*(1-p(t,D2,.12,yum));});})();

/* ═════ 6 ═════ hesap kâğıdı: fişin arka yüzü */
const H6={x:175,y:486,w:730,h:842};
const hesapH=`<div class="a" style="left:52px;top:34px;font-size:116px;line-height:130px;font-weight:800;letter-spacing:-4px">Hesap</div><div class="a" style="right:52px;top:80px;font-size:50px;line-height:60px;font-weight:700;color:#5d6a64">Masa 4</div><div style="position:absolute;left:52px;right:52px;top:196px;border-top:5px dashed #0D2B2255"></div><div class="foto" style="left:52px;top:240px;width:220px;height:220px;border-radius:26px;filter:grayscale(1) brightness(.85)"><img src="varlik/foto/kunefe.jpg"></div><div class="a" style="left:308px;top:262px;font-size:52px;line-height:64px;font-weight:800;letter-spacing:-1.6px;color:#78807a">Fıstıklı Künefe<i style="position:absolute;left:-3%;top:31px;width:106%;height:7px;border-radius:9px;background:#D63B3B"></i></div><div class="a sayi" style="left:308px;top:344px;font-size:76px;line-height:92px;font-weight:800;letter-spacing:-2px;color:#5d6a64">0 ₺</div><div style="position:absolute;left:52px;right:52px;top:510px;border-top:5px dashed #0D2B2255"></div><div class="a" style="left:52px;top:586px;font-size:64px;line-height:80px;font-weight:800;letter-spacing:-2px">Tatlı</div><div class="a sayi" style="right:52px;top:550px;font-size:128px;line-height:146px;font-weight:800;letter-spacing:-5px">0 ₺</div>`;
(()=>{const e=kutu('','transform-origin:50% 0');el(e,'','','position:absolute;left:3%;right:3%;top:4%;bottom:20px;box-shadow:0 54px 100px #020c08a8,0 12px 28px #020c0870');const ka=el(e,'',hesapH,`position:absolute;inset:0;background:#EFEBDF;color:#0D2B22;clip-path:${disli(H6.w,H6.h,20)}`),sf=ka.querySelectorAll('.sayi')[1];
  nesne(CEV+.36,M67,e,t=>{const g=yay(t,CEV+.36,.7);B(e,H6,{y:yuz(t,.5),ry:mx(-88,0,g)+salin(t,.4).ry*g,rx:salin(t).rx,rz:1.1*Math.sin(t*1.5)});sf.style.transform=`scale(${1+.14*tep(t,18.0,.5)})`;sf.style.transformOrigin='100% 60%';});})();

/* ═════ 7 ═════ kâğıt ortadan yırtılır: üst yarı mutfak, alt yarı menü */
const UST={x:140,y:240,w:800,h:590}, AL={x:140,y:890,w:800,h:590}, R8={x:140,y:690,w:800,h:420};
const yirtik=(w,h,ust,q)=>{const n=16,a=[];const z=i=>((i*53)%17-8)*1.5*(1-q);if(ust){a.push('0 0',`${w}px 0`);for(let i=n;i>=0;i--)a.push(`${w*i/n}px ${h+z(i)-12*(1-q)}px`);}else{for(let i=0;i<=n;i++)a.push(`${w*i/n}px ${z(i)+12*(1-q)}px`);a.push(`${w}px ${h}px`,`0 ${h}px`);}return`polygon(${a.join(',')})`;};
const saatH=c=>`<svg width="76" height="76" viewBox="0 0 76 76" style="position:absolute;left:0;top:0"><circle cx="38" cy="38" r="33" fill="none" stroke="${c}" stroke-width="7"/><path class="ya" d="M38 38V24" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path class="ak" d="M38 38V17" stroke="${c}" stroke-width="5" stroke-linecap="round"/></svg>`;
const yarim=(ust,ad,saat,c)=>{const e=kutu(),sh=el(e,'','','position:absolute;inset:0;border-radius:44px;box-shadow:0 46px 90px #020c08a8'),ic=el(e,'clip','',''),es=el(ic,'',hesapH,`position:absolute;left:0;top:0;width:${H6.w}px;height:${H6.h}px;transform-origin:0 0;color:#0D2B22`),y=el(ic,'',`<div class="a" style="left:48px;top:32px;font-size:68px;line-height:82px;font-weight:800;letter-spacing:-2.4px">${ad}</div><div style="position:absolute;right:258px;top:36px;width:76px;height:76px">${saatH(c)}</div><div class="a sayi st" style="right:48px;top:32px;font-size:68px;line-height:82px;font-weight:800;letter-spacing:-2.4px">${saat}</div><div style="position:absolute;left:48px;right:48px;top:140px;border-top:4px solid ${c}30"></div>`,`position:absolute;left:0;top:0;width:800px;height:590px;transform-origin:0 0;color:${c}`);return{e,sh,ic,es,y,st:y.querySelector('.st'),ya:y.querySelector('.ya'),ak:y.querySelector('.ak')};};
const kol=(q,dk)=>{q.ya.setAttribute('transform',`rotate(${dk/2} 38 38)`);q.ak.setAttribute('transform',`rotate(${dk*6} 38 38)`);};
(()=>{const u=yarim(1,'Mutfak','19:10','#0D2B22'),fo=foto(u.ic,'kunefe');const a1=el(u.y,'a','Künefe','left:424px;top:216px;font-size:104px;line-height:120px;font-weight:800;letter-spacing:-4px'),a2=el(u.y,'a','bitti','left:424px;top:336px;font-size:122px;line-height:140px;font-weight:800;letter-spacing:-5px;color:#D63B3B;transform-origin:0 60%');
  nesne(M67,M78+.6,u.e,t=>{const m=p(t,M67+.04,.66,io3),s=p(t,22.72,.4,yum),c=p(t,M78,.5,io3),r=D({x:H6.x,y:H6.y,w:H6.w,h:421},UST,m);
    B(u.e,r,{y:yuz(t,.5)-18*tep(t,M67,.3)-420*c,x:0,z:-110*s+34*tep(t,19.2,.9)-500*c,rx:salin(t).rx+30*c,ry:salin(t,.4).ry,rz:-5*tep(t,M67,.55)});G(u.e,(1-.62*s)*(1-p(t,M78+.1,.34,yum)));
    u.ic.style.background=rk([239,235,223],KREM,m);u.ic.style.clipPath=yirtik(r.w,r.h,1,m);u.ic.style.borderRadius=u.sh.style.borderRadius=44*m+'px';u.sh.style.opacity=m;u.es.style.transform=`scale(${r.w/H6.w})`;G(u.es,1-p(t,M67+.14,.18,yum));G(u.y,p(t,M67+.32,.28,yum));u.y.style.transform=`scale(${r.w/800})`;
    kol(u,(19*60+10));const uf=D({x:52,y:240,w:220,h:220},{x:48*.9125,y:184*.9125,w:330*.9125,h:330*.9125},m),us=r.w/730,gg=Math.max(1-p(t,M67+.1,.5,yum),p(t,20.78,.4,yum));yer(fo,uf.x*us,uf.y*us,uf.w*us,uf.h*us);fo.style.borderRadius=mx(26,31,m)*us+'px';fo.style.filter=`grayscale(${gg}) brightness(${1-.3*gg})`;a1.style.transform=`scale(${1+.07*tep(t,20.13,.5)})`;a1.style.transformOrigin='0 60%';a2.style.transform=`scale(${mx(.6,1,yay(t,20.76,.5))})`;G(a2,p(t,20.76,.1,yum));u.st.style.transform=`scale(${1+.06*tep(t,21.2,.6)})`;u.st.style.transformOrigin='100% 50%';});})();
const SATIR=(ad,fiyat,ft)=>{const y=document.createElement('div');y.style.cssText='position:absolute;left:0;top:0;width:800px;height:420px;transform-origin:0 0;color:#173226';const fo=foto(y,ft);yer(fo,36,36,190,190);fo.style.borderRadius='30px';el(y,'a',ad,'left:256px;top:46px;font-size:50px;line-height:62px;font-weight:700;letter-spacing:-1.7px');el(y,'a','Tatlılar','left:256px;top:118px;font-size:38px;line-height:50px;font-weight:600;color:#5b6b64;letter-spacing:-.6px');el(y,'a sayi',fiyat,'right:38px;top:46px;font-size:50px;line-height:62px;font-weight:700;letter-spacing:-1.5px;color:#0d2b22');
  el(y,'','','position:absolute;left:44px;top:292px;width:58px;height:58px;border-radius:10px;border:4px solid #8c8f94;background:#fff');el(y,'anahtar','Aktif','left:134px;top:277px;background:#e6f4ea;color:#1a7f45');const s1=el(y,'anahtar','Stokta','left:348px;top:277px;background:#fff;border-color:#dcdcde;color:#50575e');el(y,'','<i></i><i></i><i></i>','position:absolute;right:38px;top:273px;width:96px;height:96px;border-radius:22px;border:3px solid rgba(13,43,34,.12);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px').querySelectorAll('i').forEach(i=>i.style.cssText='width:10px;height:10px;border-radius:9px;background:#173226');return{y,s1,fo};};
/* komşu satırlar */
[['Havuç Dilimi','170 ₺','havuc',-444],['Fırın Sütlaç','90 ₺','sutlac',444]].forEach(([a,f,ft,dy],i)=>{const e=kutu('','width:800px;height:420px','k satir'),s=SATIR(a,f,ft);e.appendChild(s.y);
  nesne(M78+.1,M89+.6,e,t=>{const g=p(t,M78+.14+i*.05,.7),c=p(t,M89,.5,io3),w=tep(t,TAP,.5);T(e,{x:140,y:R8.y+dy*mx(.3,1,g)+yuz(t,i)+Math.sign(dy)*(26*w+300*c),z:-190-300*c,rx:mx(0,-Math.sign(dy)*9,g),ry:salin(t).ry});G(e,.5*p(t,M78+.14,.3,yum)*(1-.45*ara(t,26.5,M89,.3,.3))*(1-p(t,M89,.35,yum)));});});
/* onay dalgası */
(()=>{const w=[0,1].map(()=>kutu('','width:600px;height:600px;border-radius:50%;border:34px solid #C9A84C'));w.forEach((e,i)=>nesne(TAP,TAP+1.2,e,t=>{const q=p(t,TAP+i*.12,.95);T(e,{x:586-300,y:R8.y+321-300,s:mx(.2,3.3,q)});G(e,(1-q)*(i?.3:.55)*(t>TAP+i*.12?1:0));}));})();
const K9={k:900/390}; K9.x=90+16*K9.k; K9.y=752; K9.w=358*K9.k; K9.h=98*K9.k;
const MN3={x:555,y:540,w:385,h:660}, MU3={x:140,y:540,w:385,h:660}, SON={x:176,y:752,w:728,h:199.3}, DUG={x:150,y:1030,w:780,h:184};
/* alt yarı: menü kartı → paneldeki satır → yeni telefondaki kart (kahraman) */
const alt7=(()=>{const u=yarim(0,'Menü','19:10','#F4F1E8');el(u.y,'a','Künefe','left:424px;top:190px;font-size:104px;line-height:120px;font-weight:800;letter-spacing:-4px');const fy=el(u.y,'a sayi','160 ₺','left:424px;top:300px;font-size:104px;line-height:120px;font-weight:800;letter-spacing:-4px;color:#C9A84C;transform-origin:0 60%'),hs=el(u.y,'a','Hâlâ satışta','left:424px;top:436px;font-size:44px;line-height:54px;font-weight:700;letter-spacing:-1px;color:#0D2B22;background:#C9A84C;border-radius:99px;padding:8px 28px 12px;transform-origin:0 50%');
  const ce=el(u.e,'','','position:absolute;inset:-12px;border:12px solid #D63B3B;border-radius:56px'),pa=SATIR('Fıstıklı Künefe','160 ₺','kunefe');u.ic.appendChild(pa.y);const s2=el(pa.y,'anahtar','Tükendi','left:348px;top:277px;background:#fff4e5;border-color:#f5c88a;color:#b54708'),gf=foto(u.e,'kunefe'),ge=gr(u.e,'kunefe-tukendi');pa.fo.style.visibility='hidden';
  nesne(M67,M89+.75,u.e,t=>{u.e.style.zIndex=t>=M89?2:0;const m=p(t,M67+.04,.66,io3),on=ara(t,21.05,99,.4)*1,vr=yay(t,23.86,.55),kr=p(t,23.86,.14,yum),a=p(t,M78,.7,io3),c=p(t,M89,.7,io3);let r=D({x:H6.x,y:H6.y+421,w:H6.w,h:421},AL,m);r=D(r,{x:104,y:800,w:860,h:634},vr*(t<M78?1:1));r=D(r,R8,a);r=D(r,K9,c);const bs=t>=TAP?Math.exp(-9*(t-TAP)):0;
    B(u.e,r,{y:yuz(t,1.4)*(1-.6*c)+18*tep(t,M67,.3)+(t>=TAP?16*bs*Math.cos((t-TAP)*30):0),z:60*tep(t,23.86,.6)+70*tep(t,M78,.7)+90*tep(t,M89,.7)-46*bs,rx:salin(t).rx*(1-c),ry:mx(salin(t,.4).ry,2.2+Math.sin(t*1.1)*1.1,c),rz:4*tep(t,M67,.55)+(t>23.86?Math.sin((t-23.86)*44)*1.5*Math.exp(-7*(t-23.86)):0)});
    const s=(.5+.5*Math.max(on,0));G(u.e,m<1?1:1);u.ic.style.opacity=mx(1,s,p(t,M67+.4,.3,yum))*(1-p(t,M89+.34,.2,yum));
    u.ic.style.background=t<M78?rk([239,235,223],[17,20,18],p(t,M67+.2,.34,yum)):rk([17,20,18],BEYAZ,p(t,M78+.1,.3,yum));u.ic.style.clipPath=m<1?yirtik(r.w,r.h,0,m):'none';u.ic.style.borderRadius=u.sh.style.borderRadius=mx(mx(44*m,30,a),32,c)+'px';u.sh.style.opacity=m*(1-c);
    u.es.style.transform=`scale(${r.w/H6.w}) translateY(-421px)`;G(u.es,1-p(t,M67+.14,.18,yum));G(u.y,p(t,M67+.32,.28,yum)*(1-p(t,M78+.04,.22,yum)));u.y.style.transform=`scale(${r.w/800})`;G(pa.y,p(t,M78+.38,.26,yum));pa.y.style.transform=`scale(${r.w/800},${r.h/420})`;
    const dk=1150+60*p(t,21.2,.75,yum);kol(u,dk);u.st.textContent=String(Math.floor(dk/60+1e-6)).padStart(2,'0')+':'+String(Math.round(dk)%60).padStart(2,'0');u.st.style.transform=`scale(${1+.06*tep(t,21.6,.6)})`;u.st.style.transformOrigin='100% 50%';fy.style.transform=`scale(${1+.09*tep(t,23.1,.5)})`;hs.style.transform=`scale(${1+.1*tep(t,22.8,.5)})`;
    G(ce,kr*(1-p(t,M78,.26,yum)));ce.style.borderRadius=mx(56,42,a)+'px';
    /* anahtar */
    const by=1+.38*ara(t,26.45,28.36,.35,.22)-.16*tep(t,TAP-.08,.22)+.1*tep(t,27.72,.42),tz=p(t,TAP+.02,.26,yum);[pa.s1,s2].forEach(q=>{q.style.transformOrigin='0 50%';q.style.transform=`scale(${by})`;q.style.zIndex=3;q.style.boxShadow=`0 ${24*(by-1)*2.6}px ${50*(by-1)*2.6}px rgba(13,43,34,${.6*Math.max(0,by-1)})`;});s2.style.clipPath=`circle(${tz*170}px at 50% 50%)`;if(tz>=1)s2.style.clipPath='none';G(s2,tz>0?1:0);G(pa.s1,tz>=1?0:1);
    G(pa.y,p(t,M78+.38,.26,yum)*(1-p(t,M89+.02,.16,yum)));const kk=r.w/358,q7=r.w/800,q8=r.h/420,A7={x:48*q7,y:184*q7,w:330*q7,h:330*q7},gR=D(D(A7,{x:36*q7,y:36*q8,w:190*q7,h:190*q8},a),{x:kk,y:kk,w:106*kk,h:96*kk},c);yer(gf,gR.x,gR.y,gR.w,gR.h);const sg=mx(mx(34,30,a),0,c)+'px',so7=mx(mx(34,30,a),13*kk,c)+'px';gf.style.borderRadius=`${so7} ${sg} ${sg} ${so7}`;gf.style.filter=`grayscale(${.45*c}) brightness(${1-.3*c})`;G(gf,p(t,M67+.3,.26,yum)*mx(1,s,p(t,M67+.4,.3,yum))*(1-p(t,M89+.36,.2,yum)));
    if(t>=M89)u.ic.style.background=rk(BEYAZ,KOYU,p(t,M89+.06,.24,yum));G(ge,p(t,M89+.3,.22,yum)*(t<M89+.74?1:0));});return u;})();
/* 1 saat */
(()=>{const h=kutu('1 saat geçti','font-size:52px;line-height:64px;padding:12px 40px 18px;letter-spacing:-1.6px;background:#C9A84C;color:#0D2B22','k hap');nesne(21.2,22.95,h,t=>{const g=yay(t,21.24,.5),c=p(t,22.62,.3,io3);T(h,{x:540-190,y:811+mx(-60,0,g)+yuz(t,.9)+40*c,z:80,s:mx(.5,1,g)*(1-.3*c)});G(h,p(t,21.24,.12,yum)*(1-c));});})();
/* dokunma halkası */
(()=>{const h=kutu('<i style="position:absolute;inset:0;border-radius:50%;border:10px solid #C9A84C;background:#C9A84C40"></i><i style="position:absolute;inset:44px;border-radius:50%;background:#C9A84C"></i>','width:160px;height:160px'),d=kutu('','width:160px;height:160px;border-radius:50%;border:9px solid #C9A84C');
  const cx=140+348+116,cy=R8.y+321;nesne(26.05,27.75,h,t=>{const g=p(t,26.08,.82,io3),c=p(t,27.24,.34,io3);T(h,{x:mx(1010,cx,g)-80+130*c+60,y:mx(1560,cy,g)-80+190*c+18+yuz(t,1.4)*g,z:90,s:mx(1.35,1,g)*(1-.3*tep(t,TAP-.1,.24))});G(h,p(t,26.08,.2,yum)*(1-p(t,27.26,.28,yum)));});
  nesne(TAP,TAP+.7,d,t=>{const q=p(t,TAP,.65);T(d,{x:cx-80+60,y:cy-80+18,z:90,s:mx(.8,2.7,q)});G(d,.9*(1-q));});})();
/* bildirim: .rma-bildirim */
(()=>{const h=kutu('Ürün tükendi olarak işaretlendi.','background:#0d2b22;color:#fff;border-radius:26px;font-size:43px;line-height:54px;font-weight:600;letter-spacing:-1px;padding:32px 40px;white-space:nowrap;width:752px;text-align:center;box-shadow:0 26px 70px #020c08cc,0 0 0 3px #C9A84C66');nesne(27.26,M89+.45,h,t=>{const g=yay(t,27.28,.5),c=p(t,M89-.02,.34,io3);T(h,{x:164,y:1176+mx(70,0,g)+yuz(t,2)*.6+160*c,z:70});G(h,p(t,27.28,.14,yum)*(1-c));});})();

/* ═════ 9–10 ═════ yeni müşterinin telefonu */
const hav={}, FIS2={x:160,y:978,w:760,h:560};
(()=>{const g=telefon(dunya,936,1760,112,18),k=K9.k,al=el(g.e,'','','position:absolute;inset:0'),ls=(y0,y1,ust)=>{const d=el(al,'','<img src="varlik/gercek/liste.webp" style="position:absolute;left:0;width:900px;display:block">',`position:absolute;left:0;top:${ust}px;width:900px;height:${(y1-y0)*k}px;overflow:hidden`);d.firstChild.style.top=-y0*k+'px';return d;};
  const Y0=K9.y-468,bs=ls(YUVA-48,YUVA-4,Y0-48*k),dv=ls(YUVA+324,YUVA+540,Y0+324*k),nv=gr(g.e,'nav-2');yer(nv,0,0,900,69*k);
  nesne(M89,M11+.8,g.k,t=>{const a=p(t,M89+.02,.66),c=p(t,M11,.7,io3),d=ara(t,29.5,31.1,.35,.3);T(g.k,{x:72,y:450+mx(1500,0,a)+yuz(t,1.4)*.4+1100*c,z:-300*c,rx:mx(-22,1,a)-14*c,ry:mx(-12,2.2,a)+Math.sin(t*1.1)*1.1});G(g.k,1-p(t,M11+.3,.36,yum));
    nv.style.transform=`translateY(${mx(-170,0,p(t,M89+.24,.4))}px)`;[bs,dv].forEach((q,i)=>{const z=p(t,M89+.34+i*.2,.42);q.style.transform=`translateY(${mx(i?120:-70,0,z)}px)`;q.style.opacity=z*(1-.5*Math.max(d,p(t,M910,.3,yum)));});});
  const ch=kutu('Masa 7 menüyü açtı','font-size:56px;line-height:68px;padding:18px 48px 24px;letter-spacing:-1.8px;background:#F4F1E8;color:#0D2B22','k hap');nesne(M89+.3,M910+.1,ch,t=>{const q=yay(t,M89+.36,.55),c=p(t,30.86,.36,io3);T(ch,{x:540-305,y:300+mx(80,0,q)+yuz(t,.3),z:40,s:mx(.7,1,q)});ch.style.width='610px';ch.style.textAlign='center';G(ch,p(t,M89+.36,.16,yum)*(1-c));if(c)T(ch,{x:235,y:300-120*c,z:40});});})();
[['havuc',1],['sutlac',2]].forEach(([ad,i])=>{const e=kutu(),hl=el(e,'','','position:absolute;inset:-6px;border:7px solid #C9A84C;border-radius:38px'),gl=el(e,'','','position:absolute;inset:0;border-radius:32px;background:#111;box-shadow:0 40px 80px #000c'),ic=gr(e,ad),a0=M910+.3+(i-1)*.3;hav[ad]=e;
  nesne(M89+.4,i===2?UC+.42:M11+.6,e,t=>{const z=p(t,M89+.36+i*.09,.42),d=ara(t,29.5,31.1,.35,.3),o=yay(t,a0,.55)*(i===1?1-p(t,UC+.02,.4,yum):1),c=p(t,M11,.6,io3),f=i===2?p(t,UC,.56,io3):0,b=i===1?p(t,UC,.4,yum):0;let r={x:K9.x,y:K9.y+108*K9.k*i,w:K9.w,h:K9.h};r=D(r,{x:K9.x-18,y:r.y+(i===1?-16:16),w:K9.w+36,h:K9.h+10},o);r=D(r,FIS2,f);
    B(e,r,{y:mx(170,0,z)+yuz(t,1.4+i*.4*o)*mx(.4,1,o)+900*c,z:80*tep(t,a0,.55)+90*tep(t,UC,.56)*(i-1),ry:2.2+Math.sin(t*1.1)*1.1});e.style.zIndex=o>0?2:0;G(e,z*(1-.5*d)*(1-.6*b)*(1-p(t,M11+.05,.35,yum)));G(hl,o*(1-p(t,UC,.2,yum)));G(gl,o);G(ic,1-p(t,UC+.06,.2,yum)*(i-1));});});
/* künefe: yeni telefonda, sonra menü kartı, sonra kapanıştaki kart */
(()=>{const e=kutu(),sh=el(e,'','','position:absolute;inset:0;border-radius:32px;background:#111;box-shadow:0 40px 90px #000c'),ge=gr(e,'kunefe-tukendi'),mn=el(e,'clip','','background:#111;border-radius:40px;box-shadow:inset 0 0 0 4px #C9A84C66'),fo=foto(mn,'kunefe'),sr=el(mn,'a','?','left:0;width:100%;text-align:center;font-weight:800;color:#C9A84C;transform-origin:50% 55%'),et=el(mn,'a','Menü','left:0;width:100%;text-align:center;font-weight:800;letter-spacing:-.03em;color:#F4F1E8');e.style.zIndex=1;
  nesne(M89+.7,99,e,t=>{const o=yay(t,29.44,.55)*(1-p(t,30.62,.36,io3)),so=p(t,30.8,.5,yum),m=p(t,M11+.04,.66,io3),s=p(t,M1112,.72,io3);let r=D(K9,{x:84,y:K9.y-24,w:954,h:261},o);r=D(r,{x:K9.x+22,y:K9.y+8,w:K9.w-44,h:K9.h-12},so);r=D(r,MN3,m);r=D(r,SON,s);
    B(e,r,{y:yuz(t,m>0&&s<1?2.2:1.4)*mx(.5,1,Math.max(o,m)),z:80*tep(t,29.44,.55)+70*tep(t,M11,.7)+90*tep(t,M1112,.72)+44*ara(t,35.86,M1112,.25,.2),ry:mx(2.2+Math.sin(t*1.1)*1.1,salin(t,1).ry*1.3,m),rx:salin(t).rx*m});
    const mk=p(t,M11+.16,.3,yum)*(1-p(t,M1112+.32,.26,yum));G(sh,Math.max(o,s,m>0?1:0));G(ge,(1-.45*so*(1-m))*(1-p(t,M11+.44,.02))+p(t,M1112+.18,.12,yum));G(mn,mk);
    yer(fo,0,0,r.w,r.h*.44);fo.style.filter='brightness(.92)';sr.style.top=r.h*.44+'px';sr.style.fontSize='226px';sr.style.lineHeight='230px';const ys=t>=35.84,bl=ys?.5+.5*Math.cos((t-35.86)*2*Math.PI*1.9):0;G(sr,(ys?mx(.18,1,bl):.18)*(1-p(t,M1112,.2,yum)));et.style.opacity=1-p(t,M1112,.2,yum);sr.style.transform=`scale(${ys?mx(.8,1,yay(t,35.84,.45))*(1+.06*bl):.8+.02*Math.sin(t*3)})`;et.style.top=r.h-106+'px';et.style.fontSize='70px';et.style.lineHeight='84px';});})();
const F2=fisYap('Masa 7','Fırın Sütlaç','90 ₺','sutlac');F2.e.style.zIndex=3;
nesne(UC+.04,M11+.42,F2.e,t=>{const a=p(t,UC,.56,io3),c=p(t,M11,.62,io3),r0={x:K9.x-18,y:K9.y+216*K9.k+16,w:K9.w+36,h:K9.h+10};F2.set(D(D(r0,FIS2,a),MU3,c),0,{y:yuz(t,1),z:110*tep(t,UC,.56),rz:3*tep(t,UC,.6)+.8*Math.sin(t*1.7),ry:salin(t,.7).ry,rx:salin(t).rx,f:{x:2,y:2,w:250,h:232},fq:a});F2.ka.style.background=rk(KOYU,KREM,p(t,UC+.06,.24,yum));[F2.m,F2.f,...F2.l.map(q=>q.q)].forEach(q=>q.style.opacity=p(t,UC+.22,.22,yum)*(1-p(t,M11+.02,.18,yum)));F2.cz.style.opacity=1-p(t,M11,.2,yum);G(F2.e,p(t,UC+.04,.14,yum)*(1-p(t,M11+.18,.22,yum)));});

/* ═════ 11 ═════ mutfak kartı */
(()=>{const e=kutu('','z-index:2'),sh=el(e,'','','position:absolute;inset:0;border-radius:40px;box-shadow:0 46px 90px #020c08a8'),ic=el(e,'clip','','background:#F4F1E8;border-radius:40px'),fo=foto(ic,'sutlac'),ok=el(ic,'','<svg width="190" height="190" viewBox="0 0 190 190"><circle cx="95" cy="95" r="88" fill="#173226"/><path d="M52 98 82 128 140 64" fill="none" stroke="#F4F1E8" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1.2"/></svg>','position:absolute;left:50%;margin-left:-95px;width:190px;height:190px'),yl=ok.querySelector('path'),et=el(ic,'a','Mutfak','left:0;width:100%;text-align:center;font-weight:800;letter-spacing:-.03em;color:#0D2B22;font-size:70px;line-height:84px');
  nesne(M11+.12,M1112+.74,e,t=>{const c=p(t,M11,.62,io3),s=p(t,M1112,.62,io3),d=ara(t,35.8,M1112,.3,.2),r=D(D(FIS2,MU3,c),{...DUG,w:DUG.w/2+24},s);B(e,r,{y:yuz(t,1),z:40*ara(t,34.6,35.7,.3,.3)-70*d+60*tep(t,M1112,.62),ry:salin(t,.2).ry*1.3*(1-s),rx:salin(t).rx*(1-s)});G(e,p(t,M11+.14,.24,yum)*(1-.45*d));
    ic.style.background=rk(KREM,ALTIN,p(t,M1112+.06,.4,yum));ic.style.borderRadius=`46px ${mx(40,0,s)}px ${mx(40,0,s)}px 46px`;sh.style.opacity=cl(1-2*s);yer(fo,0,0,r.w,r.h*.44);G(fo,1-p(t,M1112+.02,.24,yum));G(et,1-p(t,M1112+.02,.18,yum));et.style.top=r.h-106+'px';ok.style.top=r.h*.44+20+'px';const g=yay(t,34.62,.5);ok.style.transform=`scale(${Math.max(.01,g)*(1+.09*tep(t,35.0,.45))})`;G(ok,p(t,34.62,.12,yum)*(1-p(t,M1112+.02,.18,yum)));yl.style.strokeDashoffset=1.2*(1-p(t,34.84,.4,yum));});})();

/* menü kartının gövdesi düğmenin sağ yarısı olur; künefesi yukarıda kalır */
(()=>{const e=kutu('','z-index:0;box-shadow:0 46px 90px #020c08a8');nesne(M1112,M1112+.74,e,t=>{const s=p(t,M1112,.62,io3),r=D(MN3,{x:DUG.x+DUG.w/2-24,y:DUG.y,w:DUG.w/2+24,h:DUG.h},s);B(e,r,{y:yuz(t,1),z:60*tep(t,M1112,.62)});e.style.background=rk(KOYU,ALTIN,p(t,M1112+.04,.36,yum));e.style.borderRadius=`${mx(40,0,s)}px 46px 46px ${mx(40,0,s)}px`;e.style.boxShadow=`0 46px 90px rgba(2,12,8,${.6*cl(1-2*s)})`;});})();

/* ═════ 12 ═════ */
(()=>{const lg=kutu('<img src="varlik/logo-white.svg" style="display:block;width:100%">','width:700px');nesne(M1112+.3,99,lg,t=>{const g=p(t,M1112+.5,.75);T(lg,{x:190,y:478+mx(110,0,g)+yuz(t,.2),z:mx(-300,0,g),rx:mx(40,0,g),ry:Math.sin(t*1.1)*3});G(lg,p(t,M1112+.5,.3,yum));});
  const hl=[0,1,2].map(()=>kutu('','border:6px solid #C9A84C;border-radius:46px')),b=kutu('<span class="a" style="left:50%;top:50%;font-size:92px;line-height:110px;font-weight:800;letter-spacing:-3.4px;color:#0D2B22">Bize mesaj atın</span><i></i>','background:#C9A84C;border-radius:46px;overflow:hidden;box-shadow:0 38px 80px #020c0899;z-index:3'),s=b.querySelector('span'),pr=b.querySelector('i');
  nesne(M1112+.6,99,b,t=>{const n=tep(t,38.4,.4)+tep(t,38.72,.36)*.7+tep(t,39.9,.6)*.5;B(b,DUG,{y:yuz(t,1),ry:Math.sin(t*1.1)*2.6,s:1+.055*n+.05*tep(t,M1112+.6,.4)});G(b,p(t,M1112+.6,.12,yum));const q=p(t,M1112+.68,.45);s.style.transform=`translate(-50%,${mx(20,-54,q)}%)`;s.style.opacity=p(t,M1112+.68,.24,yum);const l=[37.75,39.1,40.2].map(z=>cl((t-z)/.8)).find(z=>z>0&&z<1)||0;pr.style.cssText=`position:absolute;top:-40%;height:180%;width:130px;left:${mx(-30,120,l)}%;background:linear-gradient(90deg,#fff0,#ffffff80,#fff0);transform:rotate(18deg);opacity:${l?1:0}`;});
  hl.forEach((h,i)=>nesne(38.4,41,h,t=>{const q=cl((t-38.44-i*.66)/1.05);B(h,DUG,{s:1+.15*q,y:yuz(t,1)});G(h,q>0&&q<1?.7*(1-q):0);}));})();

/* ── kamera ── */
const GEC=[M12,M23,M3F,M34,M45,M6,CEV,M67,M78,M89,M910,M11,M1112];window.GEC=GEC;window.SURE=SURE;
window.seek=t=>{const ky=GEC.reduce((s,g)=>s+230*p(t,g,.9,io),0)-900*p(t,M23,.7,io3),kx=620*git(t);motif(t,kx,ky);document.getElementById('isik').style.transform=`translate(${Math.sin(t*.3)*90}px,${Math.cos(t*.24)*60}px)`;
  dunya.style.transform=`translate(${Math.sin(t*.55)*4}px,${Math.cos(t*.43)*4}px)`;an.forEach(f=>f(t));};
Promise.all([...[200,600,700,800].map(w=>document.fonts.load(w+' 60px Manrope','aşığ₺â')),...[...document.images].map(i=>i.decode())]).then(()=>{seek(0);window.ready=true;
  if(!location.search.includes('render')){const s=Math.min(innerWidth/W,innerHeight/H),g=document.getElementById('stage');g.style.transform=`scale(${s})`;g.style.transformOrigin='0 0';const b=performance.now();(function d(){seek((performance.now()-b)/1000%SURE);requestAnimationFrame(d);})();}}).catch(e=>{window.hata=String(e);console.error(e);});
