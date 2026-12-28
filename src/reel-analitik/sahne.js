/* seek(t): karenin tamamı zamandan hesaplanır, durum tutulmaz. Dil ve yardımcılar src/reel-panel ile aynı (dal: claude/clever-goodall-1a8egw). */
const W=1080,H=1920;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mx=(a,b,x)=>a+(b-a)*x;
const yum=x=>x*x*(3-2*x), cik=x=>1-Math.pow(1-x,4), io=x=>x<.5?8*x*x*x*x:1-Math.pow(-2*x+2,4)/2, io3=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const p=(t,a,d,e=cik)=>e(cl((t-a)/d));
const yay=(t,a,d=.62)=>{const x=cl((t-a)/d);return x<=0?0:x>=1?1:1-Math.exp(-6.2*x)*Math.cos(9.2*x)*(1-x*x*x);};
const tep=(t,a,d)=>{const x=(t-a)/d;return x<=0||x>=1?0:Math.sin(Math.PI*x);};
const ara=(t,a,b,g=.25,c=.25)=>p(t,a,g,yum)*(1-p(t,b,c,yum));
const el=(ust,cls='',html='',st='',tag='div')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;e.style.cssText=st;ust.appendChild(e);return e;};
const T=(e,{x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1})=>{e.style.transform=`translate(${x}px,${y}px) perspective(2400px) translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`;};
const G=(e,v)=>{e.style.opacity=v;e.style.visibility=v<=.002?'hidden':'visible';};
const ik=(k,b)=>`<svg class="i" width="${b}" height="${b}" viewBox="0 0 20 20"><path d="${IK[k]}"/></svg>`;
const say=n=>Math.round(n).toLocaleString('tr-TR',{useGrouping:'always'});
const dunya=document.getElementById('dunya'), basliklar=document.getElementById('basliklar');
const D=(a,b,x)=>({x:mx(a.x,b.x,x),y:mx(a.y,b.y,x),w:mx(a.w,b.w,x),h:mx(a.h,b.h,x)});
const B=(e,r,o={})=>{e.style.width=r.w+'px';e.style.height=r.h+'px';T(e,{...o,x:r.x+(o.x||0),y:r.y+(o.y||0)});};
const an=[], nesne=(a,b,e,f)=>an.push(t=>{const on=t>=a&&t<b;e.style.display=on?'':'none';if(on)f(t);});
const kutu=(html='',st='',cls='k kart golge')=>el(dunya,cls,html,st);
const renk=(a,b,x)=>`rgb(${a.map((q,i)=>Math.round(mx(q,b[i],x)))})`, KREM=[244,241,232], ORMAN=[13,43,34], ORMAN2=[23,50,38], ALTIN=[201,168,76];
const {M12,M23,M34,M45,M56,SURE}=Z, SON=SURE+1;

/* ── zemin ── */
const rast=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const motif=(()=>{const c=document.getElementById('motif').getContext('2d'), r=rast(77);
  const m=[...Array(64)].map(()=>({x:r()*1240-80,y:r()*2300-190,b:r()>.72?46:26,d:.25+r()*.75,o:.018+r()*.04}));
  return (t,ky)=>{c.clearRect(0,0,W,H);m.forEach(q=>{const y=((q.y-t*13*q.d-ky*q.d+190)%2300+2300)%2300-190,x=((q.x+80+Math.sin(t*.22+q.y)*16*q.d)%1240+1240)%1240-80;c.fillStyle=`rgba(244,241,232,${q.o})`;c.beginPath();c.roundRect(x,y,q.b,q.b,q.b*.2);c.fill();});};})();

/* ── başlıklar ── */
[['Kaç kişi baktı?',-1,M12],['Bu ay.',M12,M23],['İlgi nerede?',M23,M34],['3 masa sessiz.',M34,M45],['Ne bulamadı?',M45,M56]].forEach(([y,a,b])=>{const e=el(basliklar,'b',`<span><u>${y}</u></span>`),u=e.querySelector('u');
  nesne(a,b+.5,e,t=>{const g=a<0?1:p(t,a+.2,.55),c=p(t,b,.32,io3);u.style.transform=`translateY(${mx(112,0,g)-112*c}%)`;});});

/* ═════ 1 ═════ dönen soru kartı: kalınlığı olan iki yüzlü kart */
const SK={x:220,y:480,w:640,h:900}, A2={x:105,y:446,w:870,h:500}, B2={x:105,y:980,w:870,h:500};
(()=>{const g=el(dunya,'k','',`width:${SK.w}px;height:${SK.h}px;transform-style:preserve-3d`);g.style.backfaceVisibility='visible';
  for(let i=8;i>=-8;i--)el(g,'','',`position:absolute;inset:0;border-radius:56px;background:${Math.abs(i)>6?'#C9A84C':'#a88b3a'};transform:translateZ(${i*2.4}px)`);
  const yuz=(on,st)=>el(g,'',`<div style="position:absolute;left:0;right:0;top:110px;text-align:center;font-size:620px;line-height:620px;font-weight:800">?</div><div style="position:absolute;left:0;right:0;bottom:66px;display:flex;justify-content:center;align-items:center;gap:18px" class="et">${ik('visibility',56)}Menü görüntüleme</div>`,`position:absolute;inset:7px;border-radius:50px;overflow:hidden;backface-visibility:hidden;transform:rotateY(${on?0:180}deg) translateZ(21px);${st}`);
  const y1=yuz(1,'background:linear-gradient(160deg,#173226,#0D2B22);color:#F4F1E8'),y2=yuz(0,'background:#F4F1E8;color:#0D2B22');y1.firstChild.style.color='#C9A84C';
  const go=el(dunya,'k','','left:0;top:0;width:560px;height:70px;border-radius:50%;background:radial-gradient(closest-side,#020c08b0,#020c0800)');dunya.insertBefore(go,g);
  /* 0→bir tam tur, soru vurgusunda yarım tur, geçişte yarım tur daha: krem yüz bir kenara dönerken sayaç kartı aynı yerden açılır */
  const aci=t=>-16+Math.sin(t*.9)*7+360*p(t,.35,1.7,io3)+180*p(t,Z.soru,.95,io3);
  nesne(-1,M12+.42,g,t=>{const c=p(t,M12,.42,x=>x*x),v=tep(t,Z.soru,.95);T(g,{x:SK.x,y:SK.y+Math.sin(t*1.2)*9-34*v,z:-40+120*v,rx:3+Math.sin(t*.8)*2.5,ry:aci(t)+ (90-(aci(M12+.42)-540))*c,rz:-2+Math.sin(t*.7)*1.5,s:mx(1,.98,c)});});
  nesne(-1,M12+.5,go,t=>{T(go,{x:260,y:1420,s:1-.1*Math.sin(t*1.2)});G(go,1-p(t,M12,.35,yum));});})();

/* ═════ 2 ═════ iki sayaç */
const sayac=(ad,ikon)=>`<div class="ust" style="position:absolute;left:46px;right:46px;top:40px;display:flex;justify-content:space-between;align-items:center"><span class="et">${ad}</span><span class="ay">Bu ay</span></div><div class="dg n" style="position:absolute;left:46px;bottom:34px;font-size:222px;line-height:290px">0</div><div class="ro" style="position:absolute;right:44px;bottom:112px;width:134px;height:134px;border-radius:50%;background:#173226;color:#C9A84C;display:flex;align-items:center;justify-content:center">${ikon}</div>`;
const EL='<svg class="i" width="76" height="76" viewBox="0 0 24 24"><path d="M9 2.5a1.9 1.9 0 0 1 1.9 1.9v6l6.6 1.2c1.3.2 2.2 1.4 2 2.7l-.8 5.1a3 3 0 0 1-3 2.6h-4.6c-.9 0-1.700-.4-2.300-1.100L4 15.300c-.6-.8-.5-1.800.2-2.400.7-.6 1.700-.6 2.300 0l.6.6V4.400A1.900 1.900 0 0 1 9 2.500z"/></svg>';
const kA=kutu(sayac('Menü görüntüleme',ik("visibility",80)),''),kB=kutu('','');
(()=>{const n=kA.querySelector('.n'),ro=kA.querySelector('.ro');
  nesne(M12+.4,M23+.75,kA,t=>{const m=p(t,M12+.42,.62),c=p(t,M23,.7,io3),d=p(t,Z.n126-.15,.35,yum)*(1-c*.0);
    B(kA,D({x:SK.x,y:SK.y,w:SK.w,h:SK.h},A2,m),{y:Math.sin(t*.95)*4*m+150*c,z:50*tep(t,Z.n681+.2,.9)-50*d-700*c,ry:mx(-88,0,m)+(-2.5+Math.sin(t*.8)*2)*m,rx:2-10*c,s:1});G(kA,(1-.42*d)*(1-p(t,M23+.3,.35,yum)));
    n.textContent=say(SAYAC[0]*p(t,Z.n681,Z.n681s-Z.n681,yum));n.style.opacity=ro.style.opacity=p(t,M12+.62,.25,yum);kA.querySelector('.ust').style.opacity=p(t,M12+.6,.25,yum);
    ro.style.transform=`scale(${mx(.3,1,yay(t,M12+.66))*(1+.09*tep(t,Z.n681s-.1,.45))})`;ro.firstChild.style.transform=`scaleY(${1-.9*tep(t,Z.n681s+.05,.24)})`;});})();

/* ═════ 2 → 3 ═════ "Ürün tıklaması" kartı sıralama kartına büyür */
const P3={x:105,y:446,w:870,h:1044}, SY=[128,434,740], SH=290;
(()=>{const a=el(kB,'',sayac('Ürün tıklaması',EL),'position:absolute;left:0;top:0;width:870px;height:500px'),n=a.querySelector('.n'),ro=a.querySelector('.ro'),ust=a.querySelector('.et');
  const b=el(kB,'','','position:absolute;left:0;top:0;width:870px;height:1044px'),bas=el(b,'et','En çok tıklananlar','position:absolute;left:46px;top:44px'),ay=el(b,'ay','Bu ay','position:absolute;right:46px;top:40px');
  const R=URUN.map(([ad,v,f],i)=>{const s=el(b,'k','',`left:0;top:${SY[i]}px;width:870px;height:${SH}px;transform-origin:50% 0`);
    const vb=el(s,'','',`position:absolute;inset:0 18px;border-radius:30px;background:#C9A84C;opacity:0`),fo=el(s,'k',`<img src="varlik/foto/${f}.jpg" style="display:block;width:100%;height:100%;object-fit:cover">`,'left:38px;top:22px;width:246px;height:246px;border-radius:30px;overflow:hidden;box-shadow:0 14px 30px #04140e55');
    el(s,'',ad.replace('|','<br>'),`position:absolute;left:316px;top:${ad.includes('|')?34:62}px;font-size:48px;line-height:54px;font-weight:700;letter-spacing:-1.4px;white-space:nowrap`);
    const cu=el(s,'','<i style="display:block;height:100%;border-radius:20px;background:#173226;transform-origin:0 50%"></i>','position:absolute;left:316px;top:184px;width:310px;height:22px;border-radius:20px;background:#0D2B221f;overflow:hidden').firstChild;
    const sy=el(s,'dg','0','position:absolute;right:46px;top:145px;font-size:96px;line-height:96px');return{s,vb,fo,cu,sy,v};});
  const on3=(t,i)=>i===0?ara(t,Z.manti,Z.adana-.1,.25,.25):i===1?ara(t,Z.adana,Z.adanas+.05,.25,.25):0, son3=t=>ara(t,Z.manti,Z.adanas+.05,.25,.3);
  nesne(M12+.55,M34+.42,kB,t=>{const g=p(t,M12+.62,.75),m=p(t,M23,.85,io3),d=ara(t,Z.n681,Z.n126-.2,.3,.3),r=D(D({x:105,y:560,w:870,h:380},B2,g),P3,m);
    B(kB,r,{y:Math.sin(t*.95+1.4)*4,z:mx(-420,0,g)+60*tep(t,Z.n126+.1,.9)+110*tep(t,M23,.85),ry:(-2.5+Math.sin(t*.8)*2)*(1-p(t,M34-.3,.3,yum)),rx:mx(-38,2,g)*(1-p(t,M34-.3,.3,yum))});G(kB,p(t,M12+.6,.25,yum)*(1-.42*d)*(t>=M34+.02?0:1));kB.style.zIndex=t>=M23?2:0;
    n.textContent=say(SAYAC[1]*p(t,Z.n126,Z.n126s-Z.n126,yum));ro.style.transform=`scale(${1+.1*tep(t,Z.n126s-.05,.45)}) translateY(${10*tep(t,Z.n126s-.05,.3)}px)`;
    const k=p(t,M23+.08,.25,yum);G(n,1-k);G(ro,1-k);G(ust,1-k);a.querySelector('.ay').style.opacity=k?0:1;G(bas,p(t,M23+.24,.3,yum));G(ay,k?1:0);
    R.forEach((q,i)=>{const z=M23+.3+i*.16,g=yay(t,z,.65),h=on3(t,i),so=son3(t),c=p(t,M34-.24+i*.04,.24,io3);q.s.style.transform=`perspective(1600px) translateY(${mx(110,0,g)}px) rotateX(${mx(-64,0,g)}deg)`;G(q.s,p(t,z,.16,yum)*(1-.5*so*(1-h)));
      q.vb.style.opacity=.42*h;q.vb.style.transform=`scaleX(${mx(.9,1,h)})`;T(q.fo,{rz:mx(-22,0,yay(t,z+.1,.65)),s:Math.max(.01,yay(t,z+.1,.65))*(1+.05*h)*(1-c)});q.fo.firstChild.style.transform=`scale(${1.06+.05*Math.sin(t*.8+i)})`;
      const u=i===2?z+.3:[z+.3,z+.3][i],w=p(t,u,.9);q.cu.style.transform=`scaleX(${Math.max(.001,q.v/URUN[0][1]*w)})`;q.sy.textContent=Math.round(q.v*w);q.sy.style.transform=`scale(${1+.1*tep(t,[Z.manti,Z.adana,99][i]+.1,.5)})`;q.sy.style.transformOrigin='100% 50%';
      [...q.s.children].forEach((x,j)=>{if(j>1)x.style.opacity=1-c;});});G(bas,p(t,M23+.24,.3,yum)*(1-p(t,M34-.2,.2,yum)));if(t>=M34-.2)G(ay,1-p(t,M34-.2,.2,yum));});})();

/* ═════ 3 → 4 → 5 ═════ sıralama kartı on altı masaya bölünür; masa sıraları arama kutusuna ve üç sonuç satırına kapanır */
const PN={x:105,y:446,w:870,h:1044}, gx=c=>29+c*207, gy=r=>126+r*226, GW=191, GH=202;
const AK={x:29,y:126,w:812,h:150}, SS=i=>({x:29,y:300+i*240,w:812,h:216});
(()=>{const g=el(dunya,'k','','width:870px;height:1044px'),pn=el(g,'golge','','position:absolute;inset:0;border-radius:34px;background:#173226;border:2px solid #F4F1E826');
  const bs=[['Masalara göre okutma',M34,M45],['Bulunamayan aramalar',M45,M56]].map(([y,a,b])=>({e:el(g,'et',`<div>${y}</div>`,'position:absolute;left:46px;top:36px;overflow:hidden'),a,b})),ay=el(g,'ay ac','Bu ay','position:absolute;right:46px;top:32px');
  const son=el(g,'k','','background:#0D2B22;border-radius:30px;overflow:hidden');                                                       /* arama kutusu */
  const lup=el(son,'',ik('search',62),'position:absolute;left:36px;top:44px;color:#C9A84C'),yz=el(son,'kl','','position:absolute;left:122px;top:38px;font-size:54px;line-height:74px;color:#F4F1E8'),im=el(son,'','','position:absolute;top:46px;width:4px;height:58px;background:#C9A84C'),yok=el(son,'ay ac','Bulunamadı','position:absolute;right:34px;top:44px');
  const M=MASA.map(([ad,v],i)=>{const e=el(g,'k ms',`<i class="sn" style="left:50%;top:-15px;width:64px;height:11px;margin-left:-32px"></i><i class="sn" style="left:50%;bottom:-15px;width:64px;height:11px;margin-left:-32px"></i><span class="ad">${ad}</span>${v>1?'<span class="dg" style="color:#0D2B22">0</span>':''}`),r=i>>2,c=i%4;return{e,v,r,c,s:[...e.querySelectorAll('.sn')],y:e.querySelector('.ad'),n:e.querySelector('.dg')};});
  const S=ARAMA.map(([ad,v],i)=>{const e=el(g,'k',`<span class="kl" style="position:absolute;left:40px;top:42px;font-size:58px;line-height:70px">${ad}</span><span style="position:absolute;left:40px;top:148px;width:560px;height:22px;border-radius:20px;background:#0D2B221f;overflow:hidden"><i style="display:block;height:100%;border-radius:20px;background:#173226;transform-origin:0 50%"></i></span><span class="dg" style="position:absolute;right:44px;top:44px;font-size:128px;line-height:128px;transform-origin:100% 50%">${v}</span>`,'background:#F4F1E8;color:#0D2B22;border-radius:30px;overflow:hidden');return{e,v,b:e.querySelector('i'),n:e.querySelector('.dg')};});
  const dk=el(g,'k kl',ARAMA[0][0],'background:#C9A84C;color:#0D2B22;border-radius:99px;font-size:54px;line-height:70px;padding:8px 34px 14px');
  const YAZI=ARAMA[0][0],olc=document.createElement('canvas').getContext('2d'),gn=s=>{olc.font='700 54px Manrope';return olc.measureText(s).width-1.4*s.length;};
  const SA=[Z.yazs+.22,Z.yazs+.34,Z.yazs+.46];
  nesne(M34,M56,g,t=>{const v=p(t,M34,.5,yum),eg=tep(t,M34,1.5);T(g,{x:105,y:446+Math.sin(t*.9)*4*v,rx:2*v+13*eg,ry:(1.6+Math.sin(t*.8)*2)*v,z:-60*eg});
    G(pn,p(t,M34+.02,.4,yum));bs.forEach(q=>{G(q.e,1);q.e.firstChild.style.transform=`translateY(${mx(115,0,p(t,q.a+.35,.45))-115*p(t,q.b+.05,.3,io3)}%)`;q.e.style.display=t<q.b+.4?'':'none';});G(ay,p(t,M34+.35,.3,yum));
    M.forEach((q,i)=>{const go=M34+(q.r+q.c)*.04,m=p(t,go,.7,io3),k=p(t,M45+q.c*.03,.62,io3),ac=q.v>0,b=q.v>1;
      let r=D({x:q.c*217.5,y:q.r*261,w:218,h:261.5},{x:gx(q.c),y:gy(q.r),w:GW,h:GH},m);
      const hd=q.r===0?AK:SS(q.r-1);r=D(r,{x:hd.x+q.c*203,y:hd.y,w:203.5,h:hd.h},k);
      const is=ac?p(t,Z.masa+.05+(q.r+q.c)*.05,.4,yum):0,se=ac?0:p(t,Z.hic+((i*7)%10)*.045,.4,yum),vr=b?ara(t,Z.masa+.45,Z.hic-.1,.3,.3):0;
      B(q.e,r,{z:70*tep(t,go,.7)+80*vr-40*se*(1-k),rz:((i*37)%7-3)*.7*Math.sin(Math.PI*m),rx:26*tep(t,Z.hic+((i*7)%10)*.045,.4)*(ac?0:1),s:1+.05*tep(t,Z.gor+.05+(ac?0:((i*7)%10)*.02),.4)*(ac?0:1)});
      const zem=ac?(b?renk(KREM,ALTIN,is):renk(KREM,KREM,1)):renk(KREM,[19,45,35],se);
      q.e.style.background=k>0?`color-mix(in srgb,${zem},#0D2B22 ${100*k}%)`:zem;const kk=30*m;q.e.style.borderRadius=`${k>.0?mx(kk,q.c===0?30:0,k):(m<1?mx(q.r===0&&q.c===0?34:0,30,m):30)}px ${k>0?mx(kk,q.c===3?30:0,k):(m<1?mx(q.r===0&&q.c===3?34:0,30,m):30)}px ${k>0?mx(kk,q.c===3?30:0,k):(m<1?mx(q.r===3&&q.c===3?34:0,30,m):30)}px ${k>0?mx(kk,q.c===0?30:0,k):(m<1?mx(q.r===3&&q.c===0?34:0,30,m):30)}px`;
      q.e.style.boxShadow=`inset 0 0 0 2px rgba(244,241,232,${.16*se*(1-k)}),0 ${18*m*(1-se)*(1-k)}px ${34*m*(1-se)*(1-k)}px rgba(4,20,14,${.45*m*(1-se)*(1-k)})`;
      q.y.style.color=renk(ORMAN,KREM,se);q.y.style.opacity=p(t,go+.18,.22,yum)*(1-.4*se)*(1-p(t,M45-.02,.2,yum));if(q.n){q.n.textContent=Math.round(q.v*p(t,Z.masa+.35,.9,yum));q.n.style.height=78*p(t,Z.masa+.2,.35)+'px';q.n.style.opacity=p(t,Z.masa+.3,.2,yum)*(1-p(t,M45-.02,.2,yum));}
      q.s.forEach(x=>{x.style.background=ac?(b?renk(KREM,ALTIN,is):'#F4F1E8'):`rgba(244,241,232,${mx(1,.16,se)})`;x.style.opacity=.85;x.style.transform=`scale(${p(t,go+.5,.35)*(1-p(t,M45,.2,yum))})`;});
      G(q.e,t>=M45+.74?0:1);});
    /* 5: arama */
    const ku=t>=M45+.72;B(son,AK,{x:0,rz:0,y:0});son.style.transform+=` translateX(${Math.sin((t-Z.bul)*46)*11*(1-cl((t-Z.bul)/.45))*(t>=Z.bul?1:0)}px)`;G(son,ku?1:0);const od=p(t,M45+.7,.25,yum);son.style.boxShadow=`inset 0 0 0 ${5*od}px #C9A84C`;lup.style.transform=`scale(${yay(t,M45+.72,.5)})`;
    const n=cl(Math.floor((t-Z.yaz)/((Z.yazs-Z.yaz)/YAZI.length))+1,0,YAZI.length),yk=t<Z.yaz?0:n;yz.textContent=YAZI.slice(0,yk);im.style.left=126+gn(YAZI.slice(0,yk))+'px';im.style.opacity=ku&&((t*2.2%1<.6)||(yk&&yk<YAZI.length))?1:0;const by=yay(t,Z.bul,.5);yok.style.transform=`scale(${Math.max(.01,by)})`;G(yok,p(t,Z.bul,.12,yum));
    const dt=cl((t-Z.yazs)/.25),dy=yum(dt);T(dk,{x:mx(AK.x+86,SS(0).x+12,dy),y:mx(AK.y+28,SS(0).y+34,dt*dt),z:90*Math.sin(Math.PI*dt),rz:-6*Math.sin(Math.PI*dt),s:1});G(dk,t>=Z.yazs&&dt<1?1:0);yz.style.opacity=t>=Z.yazs?.55:1;
    S.forEach((q,i)=>{const o=yay(t,SA[i],.62),r=SS(i);if(t<M45+.72){G(q.e,0);return;}
      B(q.e,r,{z:mx(0,30*tep(t,SA[i],.5),1),rx:t<SA[i]?0:mx(-80,0,o)});const du=t<SA[i];q.e.style.background=du?'#0D2B22':'#F4F1E8';q.e.style.color=du?'transparent':'#0D2B22';q.b.parentNode.style.opacity=du?0:1;G(q.e,1);q.b.style.transform=`scaleX(${Math.max(.001,q.v/ARAMA[0][1]*p(t,SA[i]+.1,.7))})`;q.n.textContent=Math.round(q.v*p(t,SA[i]+.02,.6));q.n.style.transform=`scale(${1+.12*tep(t,SA[i]+.3,.45)})`;});});

  /* ═════ 5 → 6 ═════ satırlar içe çekilir, panel düğmeye iner */
  const kop=el(dunya,'k golge','','overflow:hidden'),ic=el(kop,'','','position:absolute;left:50%;top:50%;width:870px;height:1044px;margin:-522px 0 0 -435px'),yy=el(kop,'','Bize mesaj atın','position:absolute;left:50%;top:50%;white-space:nowrap;font-weight:800;color:#0D2B22;letter-spacing:-3px;font-size:88px;line-height:110px'),pr=el(kop,'','');
  const ks=[AK,SS(0),SS(1),SS(2)].map((r,i)=>el(ic,'',i?`<span class="kl" style="position:absolute;left:40px;top:42px;font-size:58px;line-height:70px">${ARAMA[i-1][0]}</span><span style="position:absolute;left:40px;top:148px;width:560px;height:22px;border-radius:20px;background:#0D2B221f;overflow:hidden"><i style="display:block;height:100%;width:${ARAMA[i-1][1]/ARAMA[0][1]*100}%;border-radius:20px;background:#173226"></i></span><span class="dg" style="position:absolute;right:44px;top:44px;font-size:128px;line-height:128px">${ARAMA[i-1][1]}</span>`:`<span style="position:absolute;left:36px;top:44px;color:#C9A84C">${ik('search',62)}</span><span class="kl" style="position:absolute;left:122px;top:38px;font-size:54px;line-height:74px;color:#F4F1E8;opacity:.55">${ARAMA[0][0]}</span><span class="ay ac" style="position:absolute;right:34px;top:44px">Bulunamadı</span>`,`position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;border-radius:30px;background:${i?'#F4F1E8':'#0D2B22;box-shadow:inset 0 0 0 5px #C9A84C'};color:#0D2B22`));
  const us=el(ic,'','<span class="et" style="position:absolute;left:46px;top:36px">Bulunamayan aramalar</span><span class="ay ac" style="position:absolute;right:46px;top:32px">Bu ay</span>','position:absolute;inset:0');
  const DG={x:150,y:1130,w:780,h:180};
  const hl=[0,1].map(()=>{const h=el(dunya,'k','','border:5px solid #C9A84C;border-radius:44px');dunya.insertBefore(h,kop);return h;});
  nesne(M56,SON,kop,t=>{const m=p(t,M56+.12,.8,io3),nb=tep(t,Z.mesaj+.05,.5)+.7*tep(t,Z.mesaj+1.2,.5),sal=1-p(t,M56,.3,yum);
    B(kop,D(PN,DG,m),{y:Math.sin(t*.9)*4,z:80*tep(t,M56+.1,.8),rx:mx(2,0,m)+22*Math.sin(Math.PI*m),ry:mx((1.6+Math.sin(t*.8)*2),Math.sin(t*.7)*2.5,m),s:1+.06*nb});kop.style.borderRadius=mx(34,44,m)+'px';kop.style.background=renk(ORMAN2,ALTIN,p(t,M56+.2,.45,yum));kop.style.border=`${2*(1-m)}px solid #F4F1E826`;
    ks.forEach((k,i)=>{const c=p(t,M56+(3-i)*.05,.42,io3);k.style.transform=`translateY(${(522-(SS(1).y+108))*c+(1-i)*0+(i-1.5)*-150*c}px) scale(${mx(1,.35,c)})`;k.style.opacity=1-p(t,M56+.2+(3-i)*.04,.25,yum);});us.style.opacity=1-p(t,M56,.25,yum);ic.style.display=t<M56+.7?'':'none';
    yy.style.transform=`translate(-50%,-54%) scale(${mx(.7,1,p(t,M56+.62,.5))})`;yy.style.opacity=p(t,M56+.62,.25,yum);
    const l=[Z.mesaj+.3,Z.mesaj+1.6].map(q=>cl((t-q)/.8)).find(q=>q>0&&q<1)||0;pr.style.cssText=`position:absolute;top:-40%;height:180%;width:120px;left:${mx(-30,120,l)}%;background:linear-gradient(90deg,#f4f1e800,#f4f1e890,#f4f1e800);transform:rotate(18deg);opacity:${l?1:0}`;});
  hl.forEach((h,i)=>nesne(Z.mesaj,SON,h,t=>{const q=cl((t-Z.mesaj-.1-i*.45)/1.1);B(h,DG,{s:1+.15*q});G(h,q>0&&q<1?.7*(1-q):0);}));
  const lg=el(dunya,'k','<img src="varlik/logo-white.svg" style="display:block;width:100%">','width:620px');nesne(M56,SON,lg,t=>{const q=p(t,M56+.5,.85);T(lg,{x:230,y:mx(980,846,q)+Math.sin(t*.9)*4,z:mx(-420,0,q),rx:mx(46,0,q),ry:Math.sin(t*.7)*3});G(lg,p(t,M56+.5,.35,yum));});
  [['Tahmin değil,',452,Z.tahmin],['veri.',596,Z.veri]].forEach(([y,yy0,z])=>{const e=el(dunya,'k',`<u style="display:block">${y}</u>`,`width:1080px;height:160px;overflow:hidden;text-align:center;font-size:${128}px;line-height:150px;font-weight:800;letter-spacing:-5px;color:#F4F1E8`),u=e.firstChild;nesne(M56,SON,e,t=>{T(e,{y:yy0+Math.sin(t*.9+.4)*3,s:1+.05*tep(t,z+.1,.5)});u.style.transform=`translateY(${mx(112,0,p(t,z,.6))}%)`;if(y==='veri.')u.style.color='#C9A84C';});});})();

/* ── kamera ── */
const GEC=[M12,M23,M34,M45,M56];window.GEC=GEC;window.SURE=SURE;
window.seek=t=>{motif(t,GEC.reduce((s,g)=>s+230*p(t,g,.9,io),0));document.getElementById('isik').style.transform=`translate(${Math.sin(t*.3)*90}px,${Math.cos(t*.24)*60}px)`;dunya.style.transform=`translate(${Math.sin(t*.55)*4}px,${Math.cos(t*.43)*4}px)`;an.forEach(f=>f(t));};
Promise.all([document.fonts.load('800 80px Manrope','aş'),document.fonts.load('700 40px Manrope','ağ'),...[...document.images].map(i=>i.decode())]).then(()=>{seek(0);window.ready=true;
  if(!location.search.includes('render')){const s=Math.min(innerWidth/W,innerHeight/H),g=document.getElementById('stage');g.style.transform=`scale(${s})`;g.style.transformOrigin='0 0';const b=performance.now();(function d(){seek((performance.now()-b)/1000%SURE);requestAnimationFrame(d);})();}}).catch(e=>{window.hata=String(e);console.error(e);});
