/* seek(t): karenin tamamı zamandan hesaplanır, durum tutulmaz. Her nesnenin kendi perspektifi var; böylece kesişen düzlemler birbirini bölmez. */
const W=1080,H=1920;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mx=(a,b,x)=>a+(b-a)*x;
const yum=x=>x*x*(3-2*x), cik=x=>1-Math.pow(1-x,4), io=x=>x<.5?8*x*x*x*x:1-Math.pow(-2*x+2,4)/2, io3=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const p=(t,a,d,e=cik)=>e(cl((t-a)/d));
const yay=(t,a,d=.62)=>{const x=cl((t-a)/d);return x<=0?0:x>=1?1:1-Math.exp(-6.2*x)*Math.cos(9.2*x)*(1-x*x*x);};
const tep=(t,a,d)=>{const x=(t-a)/d;return x<=0||x>=1?0:Math.sin(Math.PI*x);};                                   /* 0→1→0 vurgu */
const ara=(t,a,b,g=.25,c=.25)=>p(t,a,g,yum)*(1-p(t,b,c,yum));                                                     /* aralık boyunca 1 */
const el=(ust,cls='',html='',st='',tag='div')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;e.style.cssText=st;ust.appendChild(e);return e;};
const T=(e,{x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1})=>{e.style.transform=`translate(${x}px,${y}px) perspective(2400px) translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`;};
const G=(e,v)=>{e.style.opacity=v;e.style.visibility=v<=.002?'hidden':'visible';};
const ik=(k,b)=>`<svg class="i" width="${b}" height="${b}" viewBox="0 0 20 20"><path d="${IK[k]}"/></svg>`;
const say=n=>Math.round(n).toLocaleString('tr-TR'), ond=n=>n.toFixed(1).replace('.',',');
const dunya=document.getElementById('dunya'), basliklar=document.getElementById('basliklar');
const D=(a,b,x)=>({x:mx(a.x,b.x,x),y:mx(a.y,b.y,x),w:mx(a.w,b.w,x),h:mx(a.h,b.h,x)});                                /* dikdörtgen → dikdörtgen */
const B=(e,r,o={})=>{e.style.width=r.w+'px';e.style.height=r.h+'px';T(e,{...o,x:r.x+(o.x||0),y:r.y+(o.y||0)});};
const im=(ust,ad,x,y,w,h,st='')=>el(ust,'',`<img src="varlik/${ad}" style="display:block;width:100%;height:100%">`,`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st}`);
const gr=(ust,ad,x,y,w,h,st)=>im(ust,`gercek/${ad}.webp`,x,y,w,h,st);                                                /* panelden alınmış gerçek katman */
const fo=(ust,ad,b,r=22)=>el(ust,'',`<img src="varlik/foto/${ad}.jpg" style="display:block;width:100%;height:100%;object-fit:cover">`,`position:absolute;left:0;top:0;width:${b}px;height:${b}px;border-radius:${r}px;overflow:hidden;box-shadow:0 10px 24px #04140e38`);
const an=[];                                                                                                      /* sahne güncelleyicileri */
const nesne=(a,b,e,f)=>an.push(t=>{const on=t>=a&&t<b;e.style.display=on?'':'none';if(on)f(t);});
const kutu=(html='',st='',cls='k kart')=>el(dunya,cls,html,st);

/* ── zemin ── */
const rast=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const motif=(()=>{const c=document.getElementById('motif').getContext('2d'), r=rast(77);
  const m=[...Array(64)].map(()=>({x:r()*1240-80,y:r()*2300-190,b:r()>.72?46:26,d:.25+r()*.75,o:.018+r()*.04}));
  return (t,kx,ky)=>{c.clearRect(0,0,W,H);m.forEach(q=>{const y=((q.y-t*13*q.d-ky*q.d+190)%2300+2300)%2300-190, x=((q.x-kx*q.d+80+Math.sin(t*.22+q.y)*16*q.d)%1240+1240)%1240-80;c.fillStyle=`rgba(244,241,232,${q.o})`;c.beginPath();c.roundRect(x,y,q.b,q.b,q.b*.2);c.fill();});};})();

/* ── başlıklar: garson reel'inin düzeni (sola yaslı, rakam 154 px, yazı 62 px, orta çizgi y=336) ── */
const BAS=[[0,['Menünüz','neler biliyor?'],-1,9.5],[1,['Bugün kaç kişi baktı?'],9.5,15.2],[2,['İlgi gören, görmeyen'],15.2,21.05],[3,['Aradı, bulamadı'],21.05,26.9],[4,['Hareketli masa,','yavaşlayan masa'],26.9,32.75],[5,['Sepette kalanlar'],32.75,37.45],[6,['Kazandıran, eriten'],37.45,42.4],[7,['Hangi dilde okuyorlar?'],42.4,46.5],[8,['Size kaç puan verdiler?'],46.5,52.5],[0,['Tek panelde'],52.5,57.95]];
BAS.forEach(([no,l,a,b])=>{const e=el(basliklar,'b',(no?`<b><u>${no}</u></b>`:'')+`<p>${l.map(q=>`<span><u>${q}</u></span>`).join('')}</p>`), u=[...e.querySelectorAll('u')];
  nesne(a-.02,b+.5,e,t=>{const c=p(t,b,.34,io3);u.forEach((q,i)=>{const g=a<0?1:p(t,a+.1+i*.06,.5);q.style.transform=`translateY(${mx(112,0,g)-112*c}%)`;});});});

/* ── telefon ── */
const telefon=(ust,w,h,r,bz)=>{const k=el(ust,'k','',`width:${w}px;height:${h}px;transform-style:preserve-3d`);
  for(let i=15;i>=0;i--)el(k,'tl','',`--r:${r}px;background:${i===0?'#141513':i<3?'#8d8a7c':i<13?'#3a3b37':'#77756a'};transform:translateZ(${-i*2.6}px)${i===15?';box-shadow:0 70px 120px #020c08a8':''}`);
  const e=el(k,'ekran','',`left:${bz}px;top:${bz}px;width:${w-2*bz}px;height:${h-2*bz}px;border-radius:${r-bz}px;transform:translateZ(.6px)`);
  el(k,'tl','',`--r:${r}px;box-shadow:inset 0 0 0 3px #8d8a7c80;transform:translateZ(.9px)`);
  el(e,'','','position:absolute;inset:0;z-index:9;background:linear-gradient(115deg,#ffffff1f 0,#ffffff08 24%,#fff0 40%)');return{k,e};};
const KX=105,KW=870;

/* ═════ 0 → 1 ═════ panel kartları telefonun arkasından çıkar; 576 ve saatlik kartı 1. sahnenin kartlarına büyür */
const AC=3.72, M01=9.22;
(()=>{const pl=kutu('','width:640px;height:960px;border-radius:44px;background:var(--krem);box-shadow:0 60px 120px #020c08a0','k');
  nesne(AC-.1,M01+.8,pl,t=>{const q=p(t,AC+.02,1.0),b=p(t,6.7,1.3,io),c=p(t,M01,.7,io3);T(pl,{x:mx(230,372,q)-20*b,y:486+260*c,z:mx(-200,-40,q)-700*c,ry:mx(8,-7,q)+Math.sin(t*.9),rx:2-24*c});G(pl,p(t,AC,.25,yum)*(1-p(t,M01+.18,.5,yum)));});
  const k3=kutu(`<div class="et">Genel Ortalama</div><div style="display:flex;align-items:center;gap:16px;margin-top:6px"><span class="dg n" style="font-size:112px;line-height:120px">4,6</span><span style="color:#C9A84C">${ik('star',76)}</span></div>`,'width:416px;height:236px;border-bottom-color:#3b82f6','k kart kpi');
  const n3=k3.querySelector('.n'), y3=k3.querySelector('svg');
  nesne(AC,M01+.8,k3,t=>{const v=p(t,AC+.32,.95),c=p(t,M01+.05,.6,io3);T(k3,{x:mx(250,522,v)+380*c,y:1118+Math.sin(t*1.1+3)*5+300*c,z:mx(-260,-10,v)+34*tep(t,8.2,.9),ry:mx(18,-6,v)+30*c,rx:2,rz:9*c});G(k3,p(t,AC+.32,.25,yum)*(1-p(t,M01+.25,.35,yum)));n3.textContent=ond(4.6*p(t,AC+.55,.75));y3.style.transform=`rotate(${72*p(t,8.2,.9,io)}deg)`;});
})();
const K2=(()=>{const e=kutu(`<span class="et q">Saatlik</span><div class="al">${[0,1,2,3,4].map(()=>'<i class="kl"></i>').join('')}${SAAT.map(()=>'<i class="cb"></i>').join('')}</div>${[0,4,8,12].map(i=>`<span class="sa">${String(i+8).padStart(2,'0')}:00</span>`).join('')}`,'overflow:hidden');
  const al=e.querySelector('.al'),kl=[...e.querySelectorAll('.kl')],cb=[...e.querySelectorAll('.cb')],sa=[...e.querySelectorAll('.sa')],q=e.querySelector('.q');q.style.position=al.style.position='absolute';
  nesne(AC,15.9,e,t=>{const v=p(t,AC+.2,.95),m=p(t,M01+.06,.8,io3),c=p(t,14.98,.75,io3),vr=p(t,13.7,.4,yum),r=D({x:522,y:792,w:416,h:290},{x:KX,y:1044,w:KW,h:430},m);
    B(e,r,{x:mx(-272,0,v),y:Math.sin(t*1.1+1.7)*5*(1-m)+Math.sin(t*.9+1)*3*m+420*c,z:mx(-260,-20,v)*(1-m)+30*tep(t,7.55,.9)+40*vr-500*c,ry:mx(18,-6,v)*(1-m)+(-3+Math.sin(t*.8)*1.4)*m,rx:2+2.5*vr-30*c});G(e,p(t,AC+.2,.25,yum)*(1-p(t,15.3,.4,yum)));
    const pd=mx(34,58,m),gw=r.w-2*pd-4,ad=gw/16,gh=mx(178,254,m),gb=mx(0,70,m);q.style.left=mx(34,54,m)+'px';q.style.top=mx(26,24,m)+'px';al.style.cssText=`position:absolute;left:${pd}px;width:${gw}px;bottom:${gb}px;height:${gh+14}px`;
    kl.forEach((l,i)=>{l.style.bottom=i*(gh+12)/4+'px';l.style.top='auto';});
    cb.forEach((b,i)=>{const s0=p(t,AC+.65+i*.03,.55)*(1-.0*m),y1=mx(1,.07,p(t,M01-.02+i*.012,.4,io3)),s2=p(t,12.3+i*.062,.55),k=t<12.2?s0*y1*(1+.05*tep(t,7.6+i*.035,.4)):mx(.07,1,s2),gl=p(t,M01+.1,.5,yum);b.style.cssText=`left:${i*ad+ad*mx(.16,.15,m)}px;width:${ad*.7}px;height:${SAAT[i]/72*gh}px;background:linear-gradient(180deg,#e0c268,#C9A84C) 0 100%/100% ${Math.max(.4,k*100)}% no-repeat rgba(201,168,76,${.2*gl});opacity:${i===12?1:mx(1,.42,vr)};${i===12?`box-shadow:0 0 0 ${5*vr}px #0D2B22`:''}`;});
    sa.forEach((s,i)=>{s.style.left=pd+i*4*ad+ad/2-70+(i===0?10:0)+'px';s.style.bottom='14px';s.style.opacity=p(t,M01+.5,.3,yum);if(i===3){s.style.color=vr>.5?'#0D2B22':'';s.style.fontWeight=vr>.5?800:700;}});});
  return e;})();
(()=>{const e=kutu(`<div class="u1" style="display:flex;align-items:center;white-space:nowrap"><span class="ic" style="color:#3f4a48;overflow:hidden;flex:none">${ik('visibility',46)}</span><span class="et">Menü Görüntüleme</span><span class="gun" style="position:absolute;right:34px;top:26px">Bugün</span></div><div style="display:flex;align-items:center;margin-top:4px" class="u2"><span class="dg n">576</span><span class="ar">+16%</span></div>`,'','k kart kpi');
  const ic=e.querySelector('.ic'),et=e.querySelector('.et'),gu=e.querySelector('.gun'),n=e.querySelector('.n'),ar=e.querySelector('.ar'),u2=e.querySelector('.u2');
  nesne(AC,15.75,e,t=>{const v=p(t,AC+.08,.95),m=p(t,M01,.78,io3),c=p(t,14.95,.7,io3),r=D({x:522,y:520,w:416,h:236},{x:KX,y:446,w:KW,h:268},m);
    B(e,r,{x:mx(-272,0,v),y:Math.sin(t*1.1)*5*(1-m)+Math.sin(t*.9)*3*m+330*c,z:mx(-260,10,v)*(1-m)+38*tep(t,6.95,.9)+120*tep(t,M01,.8)-900*c,ry:mx(18,-6,v)*(1-m)+(-3+Math.sin(t*.8)*1.4)*m,rx:2-20*c});G(e,p(t,AC+.08,.25,yum)*(1-p(t,15.2,.4,yum)));
    e.style.padding=`${mx(28,28,m)}px ${mx(36,38,m)}px`;ic.style.width=mx(0,62,m)+'px';ic.style.opacity=m;et.style.fontSize=mx(36.5,38,m)+'px';et.style.letterSpacing=mx(-.5,.2,m)+'px';G(gu,p(t,M01+.45,.3,yum));
    n.style.cssText=`font-size:${mx(112,152,m)}px;line-height:${mx(120,152,m)}px`;u2.style.gap=mx(18,30,m)+'px';ar.style.cssText=`font-size:${mx(38,52,m)}px;line-height:${mx(48,62,m)}px;padding:${mx(4,8,m)}px ${mx(18,28,m)}px ${mx(6,10,m)}px`;
    n.textContent=say(576*p(t,AC+.4,.85));});})();
const KC=[['Ürün<br>Tıklama',381,'+18%','#10b981'],['Tekil<br>Ziyaretçi',214,'+14%','#3b82f6'],['Aktif<br>Masa',15,'','#8b5cf6']];
const kcH=k=>`<div class="et">${k[0]}</div><div class="dg n" style="font-size:80px;line-height:86px;margin-top:2px">${k[1]}</div>${k[2]?`<span class="ar" style="font-size:36px;line-height:42px;padding:2px 16px 4px;margin-left:-4px">${k[2]}</span>`:''}`;
KC.forEach((k,i)=>{const e=kutu(kcH(k),`width:276px;height:282px;padding:22px 34px;border-bottom-color:${k[3]}`,'k kart kpi'),n=e.querySelector('.n');
  nesne(9.9,15.9,e,t=>{const q=yay(t,9.96+i*.14,.7),v=p(t,13.55,.8,io),c=i?p(t,14.98+i*.05,.65,io3):0;if(!i&&t>=15){e.style.display='none';return;}
    T(e,{x:KX+i*297+(i===1?300:520)*c,y:738+mx(170,0,q)+Math.sin(t*.95+i*1.3)*3,z:mx(-260,mx(26,-10,v),q)+44*tep(t,11.3+i*.42,.6)-300*c,rx:mx(-50,0,q),ry:(-3+Math.sin(t*.8)*1.4)+40*c});G(e,p(t,9.96+i*.14,.2,yum)*(1-p(t,15.3,.35,yum)*(i?1:0)));n.textContent=say(k[1]*p(t,10.3+i*.2,1.1));});});
(()=>{const h=kutu('En yoğun saat 20:00','font-size:46px;line-height:56px;padding:12px 34px 16px;transform-origin:86% 100%','k hap');nesne(13.8,15.5,h,t=>{const q=yay(t,13.85,.55),c=p(t,14.95,.3,io3);T(h,{x:376,y:1066+mx(40,0,q)+Math.sin(t*.9+1)*3+380*c,z:70,ry:-3+Math.sin(t*.8)*1.4,s:mx(.5,1,q)});G(h,p(t,13.85,.14,yum)*(1-p(t,15.05,.2,yum)));});})();
(()=>{const ph=telefon(dunya,500,1052,74,13),ek=474/390,mn=el(ph.e,'','',`position:absolute;left:0;top:0;width:474px;height:${1500*ek}px;background:url(varlik/menu.jpg) 0 0/474px auto`);el(ph.e,'','',`position:absolute;left:0;top:0;width:474px;height:${70.6*ek}px;background:url(varlik/menu.jpg) 0 0/474px auto`);
  nesne(-1,M01+.75,ph.k,t=>{const a=p(t,AC-.1,1.15,io),b=p(t,6.7,1.4,io),c=p(t,M01-.04,.7,io3),sal=Math.sin(t*.9);
    T(ph.k,{x:mx(290,62-22*b,a)-760*c,y:mx(506,440,a)+sal*7,z:mx(60,0,a),s:mx(1.06,.84,a),ry:mx(mx(-22,8,p(t,0,3.6,yum)),mx(27,34,b),a)+sal*1.4+38*c,rx:mx(5,2,a),rz:mx(-1.5,0,a)-6*c});
    mn.style.transform=`translateY(${mx(0,-250*ek,p(t,1.0,1.7,io))+mx(0,-160*ek,p(t,6.0,2.2,io))}px)`;});})();

/* ═════ 1 → 2 ═════ "Ürün Tıklama" kartı ürün listesine büyür; kamera hiç tıklanmayanlara kayar */
const M12=15.0, KAY=18.42, M23=20.86;
const satirlar=(ic,on,Y,fs,b)=>Y.map(([y,h],i)=>{const s=el(ic,'','',`position:absolute;left:3px;top:${y}px;width:864px;height:${h}px;transform-origin:50% 0`);const g=gr(s,`${on}-${i+1}`,0,0,864,h);return{s,g,f:fs?fo(s,fs[i],b,24):null,h};});
(()=>{const e=kutu('','overflow:hidden;border:0'),a=el(e,'',kcH([...KC[0]]),'position:absolute;inset:0;padding:22px 34px'),ic=el(e,'','','position:absolute;left:0;top:0;width:870px;height:1088px;transform-origin:0 0');
  gr(ic,'cok-bos',0,0,870,1087.5);const R=satirlar(ic,'cok',[[349.5,233.4],[582.9,233.4],[816.6,232]],['adana-kebap','kayseri-mantisi','san-sebastian'],196);
  nesne(M12,19.6,e,t=>{const m=p(t,M12,.85,io3),k=p(t,KAY,.95,io),r=D({x:KX,y:738,w:276,h:282},{x:KX,y:446,w:KW,h:1087.5},m);
    B(e,r,{x:-1010*k,y:Math.sin(t*.9)*4*m,z:90*tep(t,M12,.85)-160*Math.sin(Math.PI*k),ry:mx(-3,0,m)+(2+Math.sin(t*.75)*1.8)*m+16*k,rx:1.5*m});e.style.borderRadius='30px';ic.style.transform=`scale(${r.w/870})`;G(a,1-p(t,M12+.08,.22,yum));G(ic,p(t,M12+.18,.3,yum));
    R.forEach((q,i)=>{const g=yay(t,15.42+i*.26,.6),f=yay(t,15.54+i*.26,.6),v=ara(t,17.25+i*.36,17.55+i*.36,.18,.3);q.s.style.transform=`perspective(1600px) translateY(${mx(90,0,g)}px) rotateX(${mx(-62,0,g)}deg)`;G(q.s,p(t,15.42+i*.26,.16,yum));T(q.f,{x:46,y:18,rz:mx(-24,0,f),s:Math.max(.01,f)*(1+.07*v)});q.f.firstChild.style.transform=`scale(${1.04+.05*Math.sin(t*.8+i)})`;});});})();
const MP=(()=>{const e=kutu('','overflow:hidden;border:0'),ic=el(e,'','','position:absolute;left:0;top:0;width:870px;height:1011px');gr(ic,'az-bos',0,0,870,1011.3);
  const nt=el(ic,'','','position:absolute;left:44px;top:177px;width:322px;height:60px;border-radius:16px;background:#C9A84C33;mix-blend-mode:multiply;transform-origin:0 50%');
  const R=satirlar(ic,'az',[[274.8,232],[506.7,233.4],[740.4,232]],['yesil-cay','simit-tabagi','acili-salgam'],196);
  nesne(KAY-.1,21.75,e,t=>{const k=p(t,KAY,.95,io),m=p(t,M23,.8,io3),r=D({x:KX,y:446,w:KW,h:1011},{x:95,y:448,w:890,h:1500},m);
    B(e,r,{x:1010*(1-k),y:Math.sin(t*.9)*4*(1-m),z:-160*Math.sin(Math.PI*k)-60*tep(t,M23,.8),ry:(2+Math.sin(t*.75)*1.8)*(1-m)-16*(1-k)+4.5*m,rx:1.5+2.5*m});e.style.borderRadius=mx(30,92,m)+'px';const q=p(t,M23+.06,.34,yum),c=(a,b)=>Math.round(mx(a,b,q));e.style.background=`rgb(${c(255,20)},${c(255,21)},${c(255,19)})`;G(ic,1-p(t,M23+.1,.34,yum));
    nt.style.transform=`scaleX(${p(t,19.5,.45)})`;
    R.forEach((q,i)=>{const s=p(t,19.42+i*.2,.45,yum),f=yay(t,18.72+i*.13,.6);G(q.s,1);q.g.style.opacity=1-.38*s;q.s.style.transform='none';T(q.f,{x:46,y:18,s:Math.max(.01,f)*(1-.1*s),rz:mx(20,0,f)-3*s});q.f.style.filter=`grayscale(${s}) brightness(${1+.12*s})`;q.f.style.opacity=1-.42*s;q.f.firstChild.style.transform=`scale(${1.04+.05*Math.sin(t*.8+i)})`;});});return e;})();

/* ═════ 3 ═════ */
const M34=26.74, YB=21.84, YA=.062, BUL=22.66, LST=23.18, KOP=23.24, INIS=23.72, VUR=[0,24.22,24.92,25.62];
(()=>{const g=el(dunya,'g3','','position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px'),ek=856/390, ph=telefon(g,890,1500,92,17);
  const js=(y,h,ky)=>`position:absolute;left:0;top:${y*ek}px;width:856px;height:${h*ek}px;background:url(varlik/menu.jpg) 0 ${-ky*ek}px/856px auto`;
  el(ph.e,'','',js(0,70.6,0));el(ph.e,'','',js(132,900,266));
  const bos=el(ph.e,'',`<p style="font-size:46px;line-height:56px;font-weight:700;letter-spacing:-1px;color:#f4f1e8">“vegan burger” menüde bulunamadı.</p>`,`position:absolute;left:0;top:${132*ek}px;width:856px;height:1700px;padding-top:44px;background:#0a0a0a;text-align:center`);
  el(ph.e,'','',js(71,61,203.5));
  const ku=el(ph.e,'',`<span style="position:absolute;left:34px;top:27px;color:#8d8d8d">${ik('search',46)}</span><span class="yz" style="position:absolute;left:96px;top:22px;font-size:44px;line-height:56px;font-weight:600;color:#f4f1e8;white-space:nowrap;letter-spacing:-.6px"></span><i class="im" style="position:absolute;top:24px;width:4px;height:52px;background:#C9A84C"></i>`,`position:absolute;left:${16*ek}px;top:${81.5*ek}px;width:${244.4*ek}px;height:${46*ek}px;border-radius:${16*ek}px;background:#1f1f1f`);
  const yz=ku.querySelector('.yz'),imc=ku.querySelector('.im'),YAZI='vegan burger',olc=document.createElement('canvas').getContext('2d'),gn=s=>{olc.font='600 44px Manrope';return olc.measureText(s).width-.6*s.length;};
  const sn=el(g,'k','','left:-300px;top:1440px;width:1680px;height:900px;background:linear-gradient(180deg,#0d2b2200 0,#0d2b22f2 30%,#0d2b22 44%)');
  const li=el(g,'k kart',`<div class="pb">${ik('search',44)}Menüde Bulunamayan Aramalar</div>`,'left:104px;top:872px;width:872px;height:604px;overflow:hidden');
  const st=ARAMA.map((a,i)=>{const s=el(li,'st',`<i class="vb"></i><span class="ad">${a[0]}</span><span class="cu"><i style="width:${a[1]/47*100}%"></i></span><span class="sy">${a[1]}</span>`,`top:${100+i*124}px;height:124px${i===3?';border:0':''}`);return{s,v:s.querySelector('.vb'),n:s.querySelector('.sy'),b:s.querySelector('.cu i')};});
  const iz=el(g,'k','','width:10px;border-radius:9px;background:linear-gradient(180deg,#C9A84C00,#C9A84C)'),dk=el(g,'k hap','vegan burger','left:0;top:0;font-size:46px;line-height:56px;padding:12px 30px 16px');
  nesne(M23+.14,M34+.95,g,t=>{const sal=Math.sin(t*.85),c=p(t,M34,.85,io3);T(g,{rx:4*(1-c),ry:(4.5+sal*1.5)*(1-c)});
    T(ph.k,{x:95,y:448+1350*c,z:-120*c,rx:-26*c});G(ph.k,p(t,M23+.16,.3,yum));G(sn,p(t,M23+.16,.2,yum)*(1-c));
    const n=cl(Math.floor((t-YB)/YA)+1,0,YAZI.length),kopt=t>=KOP;yz.textContent=n?YAZI.slice(0,n):'Ürün ara…';yz.style.color=n?(kopt?'#f4f1e870':'#f4f1e8'):'#8d8d8d';imc.style.left=98+(n?gn(YAZI.slice(0,n)):0)+'px';imc.style.opacity=(t*2.2%1<.6||(n&&n<YAZI.length))?1:0;
    const od=p(t,21.6,.25,yum);ku.style.boxShadow=`0 0 0 ${4*od}px #C9A84C,0 0 34px rgba(201,168,76,${.35*od})`;G(bos,p(t,BUL,.16,yum));bos.firstChild.style.transform=`scale(${mx(.9,1,yay(t,BUL,.5))})`;
    const gl=p(t,LST,.6);T(li,{y:mx(760,0,gl)+Math.sin(t*1.1)*3*(1-c),z:mx(0,40,gl)*(1-c),rx:mx(-34,0,gl)});G(li,p(t,LST,.16,yum)*(1-p(t,M34+.16,.08,yum)));
    const od0=p(t,INIS,.2,yum);st[0].s.style.opacity=od0;
    st.forEach((s,i)=>{const h=i?ara(t,VUR[i],VUR[i]+.55,.16,.3):ara(t,INIS,24.1,.12,.4);if(i)s.s.style.transform=`translateY(${mx(-124,0,p(t,INIS-.22,.42,io))}px)`;s.v.style.opacity=Math.max(h,.28*(i?p(t,VUR[i]+.4,.3,yum):1));s.v.style.transform=`scaleX(${i?p(t,VUR[i],.32):1})`;s.n.style.transform=`scale(${1+.26*(i?tep(t,VUR[i]+.05,.42):tep(t,INIS+.1,.4))})`;s.b.style.transform=`scaleX(${i?(t<VUR[i]?1:mx(.25,1,p(t,VUR[i],.5))):Math.max(.001,p(t,INIS+.05,.5))})`;});
    st[0].n.textContent=t<INIS+.12?46:47;
    const d=cl((t-KOP)/(INIS-KOP)),y=mx(632,972,d*d),x=mx(204,112,yum(d));T(dk,{x,y,z:60,rz:-5*Math.sin(Math.PI*d)});G(dk,t>=KOP&&t<INIS+.1?1-p(t,INIS,.1,yum):0);
    const zh=mx(0,y-632,cl(d*1.2));iz.style.height=Math.max(1,zh)+'px';T(iz,{x:x+170,y:y-zh});G(iz,t>=KOP&&t<INIS+.5?.85*(1-p(t,INIS,.45,yum)):0);});})();

/* ═════ 4 ═════ dört satır on altı masaya bölünür, masalar gerçek satırlara oturur */
const MASA=[['Bahçe 1',.34],['Masa 3',.5],['Bahçe 6',1],['Masa 7',.38],['Masa 2',.94],['Bahçe 3',.46],['Masa 9',.12],['Masa 5',.6],['Masa 6',.42],['Bahçe 4',.2],['Masa 8',.54],['Bahçe 2',.3],['Bahçe 5',.36],['Masa 1',.86],['Masa 10',.44],['Masa 4',.58]];
const P4=29.0, UC={'Bahçe 6':0,'Masa 2':1,'Masa 1':2}, SY=[349.5,481,612.3,744,875.6], M45=32.66;
const ton=v=>{const a=[31,66,51],b=[201,168,76];return a.map((q,i)=>Math.round(mx(q,b[i],v)));};
const m4=(()=>{const g=el(dunya,'','','position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px');
  const M=MASA.map(([ad,v],i)=>{const e=el(g,'k',`${[[-20,'50%',52,14,'-50%,0'],['auto','50%',52,14,'-50%,0',-20]].map((c,k)=>`<i class="sn" style="left:50%;${k?'bottom:-20px':'top:-20px'};width:64px;height:14px;margin-left:-32px"></i>`).join('')}<i class="sn" style="top:50%;left:-20px;width:14px;height:64px;margin-top:-32px"></i><i class="sn" style="top:50%;right:-20px;width:14px;height:64px;margin-top:-32px"></i><span>${ad}</span>`,'','div');e.classList.add('ms');const r=i>>2,c=i%4;return{e,ad,v,r,c,s:[...e.querySelectorAll('.sn')],y:e.querySelector('span'),u:UC[ad],g:UC[ad]===undefined?null:el(e,'',`<img src="varlik/gercek/masa-${UC[ad]+1}.webp" style="display:block;height:100%;width:auto">`,'position:absolute;inset:0;overflow:hidden')};});
  const pn=el(g,'k kart','','border:0;width:870px;height:1044.5px;overflow:hidden');gr(pn,'masa-bos',0,0,870,1044.5);
  const S=[0,1,2,3,4].map(i=>{const s=el(g,'k','','width:864px;height:131.4px;background:#fff;overflow:hidden;transform-origin:50% 0');gr(s,`masa-${i+1}`,0,0,864,131.4);const h=el(s,'','','position:absolute;left:'+(199.4*3-24)+'px;top:33px;width:156px;height:64px;border-radius:18px;border:5px solid #D63B3B');return{s,h};});
  M.filter(q=>q.u!==undefined).forEach(q=>g.appendChild(q.e));
  nesne(M34,33.6,g,t=>{const eg=mx(24,4,p(t,M34,2.2,yum)),c=p(t,M45,.7,io3);T(g,{rx:eg,ry:mx(-6,1.5,p(t,M34,3,yum))+Math.sin(t*.8)*1.6,s:mx(.97,1,p(t,M34,2,yum))});
    const pg=p(t,P4,.62);
    M.forEach((q,i)=>{const m=p(t,M34+.02+(q.r+q.c)*.035,.62,io3),x1=128+q.c*210,y1=474+q.r*254,isi=p(t,27.86+(q.c+q.r)*.07,.5,yum),se=p(t,28.72,.4,yum);let r=D({x:104+q.c*218,y:972+q.r*124,w:218,h:124},{x:x1,y:y1,w:188,h:196},m);
      const b=q.u!==undefined,f=b?p(t,P4+.16+q.u*.14,.55,io3):0;if(b)r=D(r,{x:KX+3,y:446+SY[q.u],w:864,h:131.4},f);
      const krem=[255,255,255].map((k,j)=>Math.round(mx(k,ton(q.v)[j],isi))),bg=b?krem.map(k=>Math.round(mx(k,255,f))):krem;
      B(q.e,r,{z:60*tep(t,M34+(q.r+q.c)*.035,.6)+(b?90*se*(1-f):-60*se),s:b?1+.08*se*(1-f)+.03*tep(t,28.95+q.u*.08,.4):1-.03*se,rz:(1-m)*0+((i*37)%7-3)*.6*Math.sin(Math.PI*m)});
      q.e.style.background=`rgb(${bg})`;if(b)G(q.g,p(t,P4+.24+q.u*.14,.24,yum));q.e.style.borderRadius=mx(mx(4,34,m),4,f)+'px';q.e.style.boxShadow=`0 ${26*m*(1-f)}px ${50*m*(1-f)}px rgba(4,20,14,${.45*m*(1-f)})`;
      q.y.style.color=isi*q.v>.46?'#12251d':isi>.45?'#f4f1e8':'#12251d';q.y.style.opacity=p(t,M34+.08+q.r*.02,.16,yum)*(1-p(t,P4+.18+(q.u||0)*.14,.2,yum)*(b?1:0));q.s.forEach(k=>{k.style.transform=`scale(${p(t,27.25+(q.r+q.c)*.03,.35)*(1-f)})`;k.style.background=`rgb(${ton(q.v*.8).map((v,j)=>Math.round(mx([233,236,232][j],v,isi)*.86))})`;});
      const o=b?(t<P4+.72+q.u*.14?1:1-p(t,P4+.72+q.u*.14,.12,yum)):mx(1,.5,se)*(1-p(t,P4+.3,.3,yum));G(q.e,o*p(t,M34,.16,yum));});
    B(pn,{x:KX,y:446,w:870,h:1044.5},{y:mx(1150,0,pg)+240*c,z:-700*c,rx:mx(-30,0,pg)+24*c});G(pn,p(t,P4,.1,yum)*(1-p(t,M45+.2,.45,yum)));
    const ya=p(t,31.62,.35);
    S.forEach((q,i)=>{const alt=i>2,g0=alt?yay(t,30.26+(i-3)*.2,.6):1,on=alt?t>=30.26+(i-3)*.2:t>=P4+.68+i*.14;const l=alt?ya:0;
      if(alt&&t>=M45){G(q.s,0);return;}
      T(q.s,{x:KX+3-(alt?0:0),y:446+SY[i]+(alt?l*(i===3?-8:10):0)+240*c,z:alt?70*l:-700*c,rx:alt?mx(-88,0,g0):24*c,s:1});q.s.style.borderRadius=24*l+'px';q.s.style.boxShadow=l?`0 0 0 ${7*l}px #D63B3B,0 ${30*l}px ${60*l}px rgba(4,20,14,${.4*l})`:'none';G(q.s,!on?0:alt?1:mx(1,.42,ya)*(1-p(t,M45+.2,.45,yum)));if(!alt)q.s.style.background=`rgba(255,255,255,${1-ya})`;q.h.style.opacity=alt?p(t,31.8+(i-3)*.12,.2,yum):0;q.h.style.transform=`scale(${alt?mx(1.5,1,p(t,31.8+(i-3)*.12,.35)):1})`;q.h.style.display=alt?'':'none';});});return g;})();

/* ═════ 5 ═════ yavaşlayan iki masa sepet kartına dönüşür; ürünler sepete girer, sonra geri çıkar */
const M56=37.14, SEP={x:KX,y:446,w:696,h:396}, TY=866, FT=[['izgara-antrikot',154.5],['izgara-somon',292.5],['fistikli-kunefe',430.5]];
const GIR=[33.42,33.62,33.82], CIK=[34.5,34.82,35.14], t5y=t=>mx(760,0,p(t,34.42,.62))+Math.sin(t)*3, t5r=t=>1.5+Math.sin(t*.8)*1.4;
const t5=kutu('','overflow:hidden;border:0;width:870px;height:606px');gr(t5,'terk-bos',0,0,870,606);
nesne(34.4,37.7,t5,t=>{T(t5,{x:KX,y:TY+t5y(t),rx:mx(-34,0,p(t,34.42,.62)),ry:t5r(t)});G(t5,p(t,34.42,.12,yum)*(1-p(t,M56,.35,yum)));});
FT.forEach(([f,y],i)=>{const s=kutu('','width:864px;height:138px;background:#fff;overflow:hidden;transform-origin:20% 50%','k');gr(s,`terk-${i+1}`,0,0,864,i<2?138:136.5);
  nesne(34.7,M56,s,t=>{const a=CIK[i]+.3,g=p(t,a,.45);T(s,{x:KX+3,y:TY+y+t5y(t),rx:mx(-70,0,g),ry:t5r(t)});G(s,p(t,a,.14,yum));});});
FT.forEach(([f,y],i)=>{const e=kutu('','width:114px;height:114px','k');fo(e,f,114,20);
  nesne(GIR[i],M56,e,t=>{const q=cl((t-GIR[i])/.52),o=p(t,CIK[i],.56,io3);if(t<CIK[i]){const x0=[-190,1130,-190][i];T(e,{x:mx(x0,483,q),y:mx([1010,960,900][i],1120,q*q)-150*Math.sin(Math.PI*q),s:mx(1.7,.45,q*q),rz:mx([-40,40,-60][i],8,q)});G(e,q<1?1-p(t,GIR[i]+.4,.12,yum):0);}
    else{T(e,{x:mx(833,KX+48,o),y:mx(590,TY+y+12+t5y(t),o)-70*Math.sin(Math.PI*o),s:mx(.4,1,o)+.25*Math.sin(Math.PI*o),rz:mx(60,0,o),ry:t5r(t)*o});G(e,p(t,CIK[i],.08,yum));}});});
const sep=kutu(ik('cart',340),'width:340px;height:340px;color:#C9A84C;filter:drop-shadow(0 26px 40px #04140e8c)','k');
nesne(33.0,37.7,sep,t=>{const g=yay(t,33.05,.55),m=p(t,34.4,.55,io3),c=p(t,M56,.4,io3);let v=0;GIR.forEach(q=>v+=tep(t,q+.44,.26));CIK.forEach(q=>v+=tep(t,q-.06,.28));T(sep,{x:mx(370,720,m)+260*c,y:mx(1010,480,m)+Math.sin(t*1.3)*5+18*v,s:Math.max(.01,g)*mx(1,.46,m)*(1+.06*v),rz:mx(-14,0,g)+30*c,ry:-8*m});G(sep,p(t,33.05,.12,yum)*(1-p(t,M56+.1,.25,yum)));});
(()=>{const e=kutu('','overflow:hidden'),a=el(e,'','','position:absolute;left:0;top:0;width:864px;height:263px');gr(a,'masa-4',0,0,864,131.4);gr(a,'masa-5',0,131.4,864,131.4);
  const ic=el(e,'','','position:absolute;left:0;top:0;width:696px;height:396px;transform-origin:0 0');gr(ic,'sepet-kart-sayisiz',0,0,696,396);const n=el(ic,'dg','287','position:absolute;left:63px;top:194px;font-size:72px;line-height:99px;color:#16231d;letter-spacing:0;font-variant-numeric:tabular-nums');
  nesne(M45,M56,e,t=>{const m=p(t,M45,.8,io3),r=D({x:KX+3,y:446+SY[3]-8,w:864,h:281},SEP,m);
    B(e,r,{y:Math.sin(t)*3*m,z:130*tep(t,M45,.8)+26*tep(t,34.4,.4),ry:(-1.5+Math.sin(t*.8)*1.4)*m});const k=p(t,M45+.1,.4,yum);
    e.style.border='0';e.style.boxShadow=`0 0 0 ${7*(1-k)}px #D63B3B,0 40px 80px #04140e70`;G(a,1-p(t,M45+.05,.28,yum));G(ic,p(t,M45+.2,.3,yum));ic.style.transform=`scale(${r.w/696})`;n.textContent=say(287*p(t,33.1,1.0));});})();

/* ═════ 6 ═════ sepet kartı ve üç ürün satırı dört kutuya dönüşür */
const KU=[{x:112,y:446,w:424,h:472},{x:552,y:446,w:424,h:472},{x:112,y:934,w:424,h:472},{x:552,y:934,w:424,h:472}], M67=42.12, YES=39.42, KIR=40.98;
const kutuH=k=>`<i class="kb" style="background:${k.v}"></i><h4>${ik(k.ik,42)}${k.ad}</h4><div class="an">${k.an}</div><i class="kr" style="border-color:${k.v}"></i>`;
KUTU[0].v='#1f9d55';KUTU[1].v='#2b7cd3';KUTU[2].v='#e08a1e';KUTU[3].v='#D63B3B';
const urunY=(i,j,tek)=>({x:KU[i].x+28,y:KU[i].y+(tek?234:184+j*136)});
const urunH=(u,tek)=>{const[a,m]=u[1].split(' · ');return`<img src="varlik/foto/${u[2]}.jpg"><p>${tek?u[0].replace(/ (?=[^ ]+$)/,'<br>'):u[0]}<q>${a} adet</q><q class="mj">${m} marj</q></p>`;};
const oy=t=>ara(t,YES,40.42,.26,.2), ok=t=>ara(t,KIR,42.02,.24,.2), sol6=(t,i)=>i===0?ok(t):i===3?oy(t):Math.max(oy(t),ok(t)), od6=(t,i)=>i===0?oy(t):i===3?ok(t):0;
const g6=t=>({ry:(-2.2+Math.sin(t*.9)*1.5),rx:2.5});
KUTU.forEach((k,i)=>{const e=kutu('','overflow:hidden;border:0;background:#fff'),a=el(e,'','','position:absolute;left:0;top:0'),ic=el(e,'mk','',`--c:${k.c};position:absolute;left:0;top:0;width:428px;height:472px`);ic.innerHTML=kutuH(k);
  if(!i){a.style.cssText+=';width:696px;height:396px;transform-origin:0 0';gr(a,'sepet-kart',0,0,696,396);}else{a.style.cssText+=';width:864px;height:138px';gr(a,`terk-${i}`,0,0,864,i<3?138:136.5);if(i!==2){const f=fo(a,FT[i-1][0],114,20);f.style.left='45px';f.style.top='12px';}}
  const src=i?{x:KX+3,y:TY+FT[i-1][1],w:864,h:138}:SEP,kb=ic.querySelector('.kb'),kr=ic.querySelector('.kr'),h=ic.querySelector('h4'),an6=ic.querySelector('.an'),sv=h.querySelector('svg');if(i===0||i===3)e.style.zIndex=1;
  nesne(M56,i===3?M67:M67+.62,e,t=>{const m=p(t,M56+i*.05,.72,io3),f=od6(t,i),d=sol6(t,i),c=p(t,M67,.6,io3),r=D(src,KU[i],m);
    B(e,r,{...g6(t),x:(i%2?-26:26)*f,y:(i>1?-12:12)*f+Math.sin(t*1.05+i)*2.5+(i>1?160:-60)*c,z:90*f-60*d+70*tep(t,M56+i*.05,.72)-560*c,s:1+.03*f});G(e,1-p(t,M67+.22,.38,yum));e.style.zIndex=f>0?3:1;
    G(a,1-p(t,M56+.1,.3,yum));if(!i)a.style.transform=`scale(${r.w/696})`;G(ic,p(t,M56+.22,.32,yum));const q=(x,y)=>Math.round(mx(x,y,d));e.style.background=`rgb(${q(255,168)},${q(255,180)},${q(255,174)})`;
    ic.style.borderTopColor=`color-mix(in srgb,var(--c),#173226 ${38*d}%)`;kb.style.transform='none';kb.style.opacity=f;kr.style.opacity=f;const w=f>.5;h.style.color=an6.style.color=w?'#fff':'';sv.style.color=w?'#fff':'';h.style.opacity=an6.style.opacity=1-.38*d;});});
const URUN=[];KUTU.forEach((k,i)=>k.u.forEach((u,j)=>URUN.push({i,j,u,tek:k.u.length===1,a:{'adana-kebap':38.16,'kayseri-mantisi':38.36,'filtre-kahve':38.58,'izgara-somon':0,'ev-yapimi-limonata':38.8}[u[2]]})));
URUN.forEach((q,n)=>{const e=kutu(urunH(q.u,q.tek),'width:368px','ur'+(q.tek?' tek':'')),o=urunY(q.i,q.j,q.tek),pe=e.querySelector('p'),ig=e.querySelector('img'),yon=[-1,1,1,1,-1][n],ad=n===0;
  nesne(q.a?q.a:M56,ad||q.i===3?M67:M67+.62,e,t=>{const f=od6(t,q.i),d=sol6(t,q.i),c=p(t,M67,.6,io3),som=!q.a,g=som?1:yay(t,q.a,.58),b=q.i%2?1:-1;
    const kx=(q.i%2?-26:26)*f+(q.i%2?-.5:.5)*0,ky=(q.i>1?-12:12)*f+Math.sin(t*1.05+q.i)*2.5+(q.i>1?160:-60)*c;
    let x=o.x+kx,y=o.y+ky;if(som){const m=p(t,M56+.02,.74,io3);x=mx(KX+48,x,m);y=mx(TY+FT[1][1]+12,y,m)-90*Math.sin(Math.PI*m);ig.style.width=ig.style.height=mx(114,140,m)+'px';G(pe,p(t,M56+.62,.3,yum));}else{x+=mx(yon*170,0,g);y+=mx(-820,0,g);G(pe,1);}
    T(e,{...g6(t),x,y,z:mx(som?0:420,0,g)+90*f-60*d-560*c,rz:mx(yon*17,0,g),s:mx(1.25,1,g)*(1+.03*f)});const u=som?0:1-cl((t-q.a-.32)/.25);e.style.background=`rgba(255,255,255,${u})`;e.style.boxShadow=u>0?`0 ${50*u}px ${80*u}px rgba(4,20,14,${.45*u})`:'none';
    e.style.zIndex=u>0?5:f>0?4:2;G(e,(som?1:p(t,q.a,.1,yum))*(1-.42*d)*(1-p(t,M67+.18,.34,yum)));});});

/* ═════ 7 → 8 ═════ Adana Kebap satırı müşteri menüsündeki karta büyür, dil dil döner; dil satırları puan satırlarına çevrilir */
const C7={x:105,y:446,w:870,h:295.6}, P7={x:105,y:756,w:870,h:804.6}, M78=46.36, M89=52.16;
const YUZ=[['kart-tr',0,.1],['kart-en',43.2,.42],['kart-de',43.9,.42],['kart-ar',44.6,.42],['kart-ru',45.3,.42],['puan-kart',M78,.7]];
const kup=(h,q,yuz)=>{yuz.forEach(([e,a])=>{e.style.transform=`perspective(1900px) translateZ(${-h/2}px) rotateX(${a}deg) translateZ(${h/2}px)`;e.style.visibility=Math.abs(a)<89.5?'visible':'hidden';e.style.filter=`brightness(${1-.45*Math.abs(a)/90})`;});};
const SLOT8={x:620,y:1162,w:256};
(()=>{const e=kutu('','','k'),ya=YUZ.map(([k])=>k==='puan-kart'?gr(e,k,0,16.5,870,262.5):gr(e,k,0,0,870,295.6)),a=el(e,'ur',urunH(KUTU[0].u[0]),'width:368px;position:absolute;left:0;top:0;background:none'),hal=el(e,'','','position:absolute;left:0;top:16.5px;width:870px;height:262.5px;border-radius:45px;box-shadow:0 0 0 8px #C9A84C,0 40px 80px #04140e80;opacity:0');
  nesne(M67,54.4,e,t=>{const m=p(t,M67,.8,io3),o=urunY(0,0),r=D({x:o.x,y:o.y,w:368,h:122},C7,m);let k=0;YUZ.forEach((y,i)=>{if(t>=y[1])k=i;});const q=k?p(t,YUZ[k][1],YUZ[k][2],io3):1;
    e.style.zIndex=4;e.style.borderRadius='26px';const b=p(t,M67+.08,.26,yum),c=(x,y)=>Math.round(mx(x,y,b));e.style.background=t<M67+.85?`rgb(${c(255,17)},${c(255,17)},${c(255,17)})`:'none';e.style.boxShadow=t<M67+.85?`0 40px 80px rgba(4,20,14,${.45*m})`:'none';
    G(a,1-p(t,M67+.06,.26,yum));ya.forEach((y,i)=>{y.style.display=i===k||(i===k-1&&q<1)?'':'none';if(i<5)y.style.width=(k?870:r.w)+'px',y.style.height=(k?295.6:r.h)+'px';});
    if(k===0){G(ya[0],p(t,M67+.14,.26,yum));ya[0].style.transform='none';}else{kup(295.6,q,[[ya[k-1],-90*q],[ya[k],90*(1-q)]]);ya[k].style.opacity=ya[k-1].style.opacity=1;}
    if(t<M89)B(e,r,{y:Math.sin(t*1.05)*4*m,z:120*tep(t,M67,.8)+60*tep(t,YUZ[k][1],YUZ[k][2])+150*one8(t),ry:(-1.8+Math.sin(t*.85)*1.6)*m,rx:1.5*m});else kucul(e,C7,8,t);hal.style.opacity=t<M89?one8(t):0;});})();
const HIZ=48.36, TMZ=49.4, ATM=50.05, HEP=50.7, vur8=[0,0,[HIZ,TMZ,.35],[TMZ,ATM,.22],[ATM,HEP,.22]], one8=t=>p(t,HEP+.05,.35)*(1-p(t,51.84,.3,yum));   /* Hız → Temizlik → Atmosfer → hepsi parlak, Genel Ortalama öne */
const DIL=[['Türkçe',42],['English',29],['Deutsch',13],['العربية',10],['Русский',6]], DS=[156,276.9,399.6,522,644.7], DT=[42.58,43.28,43.98,44.68,45.38], PUAN=[['Lezzet',4.8],['Hijyen',4.7],['Hız',4.3],['Temizlik',4.7],['Atmosfer',4.6]];
(()=>{const e=kutu('','overflow:hidden;border:0'),eski=el(e,'mk','','--c:#c0392b;position:absolute;left:0;top:0;width:428px;height:472px');eski.innerHTML=kutuH(KUTU[3])+`<div class="ur tek" style="position:absolute;left:28px;top:225px">${urunH(KUTU[3].u[0],true)}</div>`;
  const bs=gr(e,'dil-bos',0,0,870,804.6),b8=el(e,'pb',ik('star',46)+'Yorumlar & Geri Bildirim','position:absolute;left:0;top:0;width:870px;height:153px;font-size:50px;border-bottom:2px solid #f3f4f6;background:#fff;padding:0 60px');
  const R=DIL.map(([ad,v],i)=>{const s=el(e,'','',`position:absolute;left:3px;top:${DS[i]}px;width:864px;height:122px`),d=el(s,'','','position:absolute;inset:0;background:#fff');gr(d,`dil-${i+1}`,0,0,864,i===0||i===4?121:122.4);const f=el(d,'','','position:absolute;left:384px;top:50px;height:21px;border-radius:12px;background:linear-gradient(90deg,#C9A84C,#f0d084)'),vb=el(d,'vb','','mix-blend-mode:multiply');
    const c=el(s,'st',`<i class="vb"></i><span class="ad">${PUAN[i][0]}</span><span class="cu" style="width:330px;height:21px"><i></i></span><span class="sy">0</span>`,'top:0;height:122px;background:#fff'+(i===4?';border:0':''));return{s,d,f,vb,c,v,cb:c.querySelector('.cu i'),n:c.querySelector('.sy'),vb2:c.querySelector('.vb')};});
  nesne(M67,54.4,e,t=>{const m=p(t,M67+.02,.8,io3),r=D(KU[3],P7,m),hz=p(t,HIZ,.35,yum)*(1-p(t,HEP,.3,yum));e.style.zIndex=4;if(t<M89)B(e,r,{y:Math.sin(t*.95+2)*4*m,z:90*tep(t,M67,.8),ry:(-1.8+Math.sin(t*.85)*1.6)*m,rx:1.5*m});else kucul(e,P7,8,t);
    G(eski,1-p(t,M67+.05,.28,yum));G(bs,p(t,M67+.12,.26,yum)*(t>M78+.4?0:1));G(b8,p(t,M78+.02,.3,yum));
    let ak=0;DT.forEach((q,i)=>{if(t>=q)ak=i;});
    R.forEach((q,i)=>{const g=p(t,DT[i],.4),z=M78+.04+i*.085,k=p(t,z,.55,io3);G(q.s,p(t,DT[i],.16,yum));if(k<=0){q.d.style.transform=`perspective(1500px) translateX(${mx(120,0,g)}px) rotateY(${mx(-28,0,g)}deg)`;q.d.style.visibility='visible';q.d.style.filter='none';q.c.style.visibility='hidden';}else kup(122,k,[[q.d,-90*k],[q.c,90*(1-k)]]);
      q.f.style.width=282*q.v/100*p(t,DT[i]+.1,.55)+'px';q.vb.style.opacity=.8*(i===ak?p(t,DT[i],.2,yum):1-p(t,DT[Math.min(4,i+1)],.2,yum))*(t<M78?1:0);if(i===0&&t>=DT[1])q.vb.style.opacity=.8*(1-p(t,DT[1],.2,yum));
      const v=PUAN[i][1],s=p(t,46.95+i*.08,.8);q.cb.style.transform=`scaleX(${Math.max(.001,v/5*s)})`;q.n.textContent=ond(v*s);const lz=i===0?ara(t,47.5,48.2,.2,.3):0,h=i>1?p(t,vur8[i][0],vur8[i][2],yum)*(1-p(t,vur8[i][1],.22,yum)):0;q.vb2.style.opacity=Math.max(lz*.8,h);q.vb2.style.transform=`scaleX(${i>1?p(t,vur8[i][0],.4):1})`;
      q.n.style.transform=`scale(${1+.24*(i===0?tep(t,47.55,.45):i>1?tep(t,vur8[i][0]+.09,.45):0)})`;q.c.style.opacity=i===2&&t<TMZ?1:1-.42*hz*(1-h);q.s.style.zIndex=h>0||(i===2&&t<TMZ)?2:1;});});})();

/* ═════ 9 ═════ sekiz sahnenin kartları toplanır, gerçek panelin ekranına yerleşir */
const FX=60,FY=552,SS=.75, M9B=53.42, LND=54.0, ek9=(x,y,w,h)=>({x:FX+x*SS,y:FY+y*SS,w:w*SS,h:h*SS});
const HED={1:ek9(311,402.25,220.5,168),2:ek9(446,159,99,44),3:ek9(446,159,99,44),4:ek9(553,159,101,44),5:ek9(662,159,145,44),6:ek9(14,400,231,44),7:ek9(815,159,162,44),8:ek9(14,448,231,44)};
function kucul(e,r,n,t){const h=HED[n],o=C7,b=SLOT8.w/870,q=p(t,M89,.85,io3),k=p(t,M9B+.05*(n%4),.62,io3);const hd=x=>({x:SLOT8.x+(r.x-o.x)*b,y:SLOT8.y+(r.y-o.y)*b,w:r.w*b,h:r.h*b});let c=D(r,hd(),q);c=D(c,{x:h.x+h.w/2-12,y:h.y+h.h/2-9,w:24,h:24*r.h/r.w},k);
  e.style.width=r.w+'px';e.style.height=r.h+'px';const s=c.w/r.w;T(e,{x:c.x+c.w/2-r.w/2,y:c.y+c.h/2-r.h/2,s,rz:-5*Math.sin(Math.PI*q),rx:18*Math.sin(Math.PI*k)});G(e,1-p(t,M9B+.05*(n%4)+.46,.16,yum));}
const fr=kutu('','width:992px;height:860px;transform-origin:50% 42%','k');
el(fr,'','','position:absolute;left:376px;top:690px;width:240px;height:110px;background:linear-gradient(180deg,#0a0d0c,#2c312f);clip-path:polygon(16% 0,84% 0,100% 100%,0 100%)');el(fr,'','','position:absolute;left:306px;top:796px;width:380px;height:16px;border-radius:9px;background:#3a403d;box-shadow:0 30px 50px #020c08b0');
el(fr,'','','position:absolute;left:0;top:0;width:992px;height:700px;border-radius:30px;background:#121514;box-shadow:0 0 0 2px #6d736f,0 60px 110px #020c08b8');
const ek=el(fr,'','','position:absolute;left:16px;top:16px;width:960px;height:667.5px;border-radius:16px;overflow:hidden;background:#f3f1e8');gr(ek,'panel-bos',0,0,960,667.5);
const kp=[[311,402.25,220.5,168],[543.5,402.25,220.5,168],[776,402.25,220.5,168],[1008.5,402.25,220.5,168]].map((r,i)=>gr(ek,'panel-kart-'+i,r[0]*SS,r[1]*SS,r[2]*SS,r[3]*SS)),gf=gr(ek,'panel-grafik',311*SS,588.2*SS,918*SS,252.8*SS);
const isk=[2,4,5,6,7,8].map(n=>{const h=HED[n];return{n,e:el(ek,'','',`position:absolute;left:${h.x-FX-3}px;top:${h.y-FY-3}px;width:${h.w+6}px;height:${h.h+6}px;border-radius:24px;border:4px solid #C9A84C;background:#C9A84C40`)};});
const vp=el(ek,'','','position:absolute;left:195px;top:0;width:765px;height:667.5px;overflow:hidden;background:#f4f1e9'), sy=['tam','urunler','masalar'].map(k=>{const d=el(vp,'','','position:absolute;left:0;top:0;width:765px;height:667.5px;overflow:hidden;clip-path:inset(0 0 0 1.5px)');gr(d,'panel-'+k,-195,0,960,667.5);return d;});   /* sol menü sabit; sayfalar yan yana kayar, üst üste binmez */
const SYT=[55.0,56.05,57.1], M90=57.9;
nesne(53.1,M90+1.6,fr,t=>{const g=p(t,53.2,.8),o=p(t,54.5,3.3,yum),c=p(t,M90,.85,io3),d=p(t,M90+.75,.6,io3);
  T(fr,{x:44,y:536+mx(560,0,g)+Math.sin(t*.9)*4*o,z:mx(-420,0,g)-900*c,rx:mx(24,0,g)+3*Math.sin(o*Math.PI)+16*c,ry:mx(0,-9,p(t,54.45,.9,yum))+17*p(t,55.2,2.6,yum)-14*c,s:(1+.02*o)*(1-.6*d)});G(fr,p(t,53.2,.25,yum)*(1-p(t,M90+.86,.4,yum)));
  kp.forEach((k,i)=>{const q=yay(t,LND+i*.07,.5);k.style.transform=`scale(${mx(.6,1,q)})`;G(k,p(t,LND+i*.07,.14,yum));});gf.style.transform=`translateY(${mx(60,0,p(t,LND+.2,.45))}px)`;G(gf,p(t,LND+.2,.2,yum));
  isk.forEach(({n,e})=>{const a=M9B+.05*(n%4)+.52;e.style.opacity=ara(t,a,a+.3,.1,.4);e.style.transform=`scale(${1+.12*tep(t,a,.4)})`;});
  const [k1,k2,k3]=SYT.map(q=>p(t,q,.45,io3));vp.style.display=t>=SYT[0]?'':'none';[k3>0?k3-1:-k1,1-k1-k2,1-k2+k3].forEach((x,i)=>{sy[i].style.display=Math.abs(x)<.9999?'':'none';sy[i].style.transform=`translateX(${765*x}px)`;});});
const satirH=ARAMA.map((a,i)=>`<div class="st" style="top:${100+i*124}px;height:124px"><span class="ad">${a[0]}</span><span class="cu"><i style="width:${a[1]/47*100}%"></i></span><span class="sy">${a[1]}</span></div>`).join('');
const MINI=[[1,870,268,{x:130,y:446,w:403},[-1000,30,-30]],[2,870,1087.5,{x:547,y:446,w:195},[950,160,20]],[4,870,1044.5,{x:756,y:446,w:195},[1100,60,34]],[3,872,604,{x:130,y:584,w:403},[-1000,100,24]],[6,864,960,{x:547,y:704,w:403},[1000,60,-26]],[5,696,396,{x:130,y:877,w:403},[-1000,500,-22]],[7,870,804.6,{x:130,y:1120,w:403},[-500,1100,30]]].map(([n,w,h,s,d],i)=>{
  const e=kutu('',`width:${w}px;height:${h}px;${n===6?'':'background:#fff;'}`+(n===6?'':'overflow:hidden;border-radius:30px;box-shadow:0 70px 130px #04140e80'),'k');
  if(n===1)e.innerHTML=`<div class="kart kpi" style="width:870px;height:268px;padding:28px 38px;position:relative"><div style="display:flex;align-items:center;gap:16px"><span style="color:#3f4a48">${ik('visibility',46)}</span><span class="et" style="font-size:38px">Menü Görüntüleme</span><span class="gun" style="margin-left:auto">Bugün</span></div><div style="display:flex;align-items:center;gap:30px;margin-top:4px"><span class="dg" style="font-size:152px;line-height:152px">576</span><span class="ar" style="font-size:52px;line-height:62px;padding:8px 28px 10px">+16%</span></div></div>`;
  if(n===2){gr(e,'cok-tam',0,0,870,1087.5);['adana-kebap','kayseri-mantisi','san-sebastian'].forEach((f,j)=>{const q=fo(e,f,196,24);q.style.left='49px';q.style.top=[367,601,834][j]+'px';});}
  if(n===3)e.innerHTML=`<div class="pb">${ik('search',44)}Menüde Bulunamayan Aramalar</div>${satirH}`;if(n===3)e.style.color='var(--ink)';
  if(n===4)gr(e,'masa-tam',0,0,870,1044.5);if(n===5)gr(e,'sepet-kart',0,0,696,396);if(n===7)gr(e,'dil-tam',0,0,870,804.6);
  if(n===6)KUTU.forEach((k,j)=>{const b=el(e,'kart mk',kutuH(k),`--c:${k.c};position:absolute;left:${KU[j].x-112}px;top:${KU[j].y-446}px;width:428px;height:472px;border-width:0;border-top-width:9px`);k.u.forEach((u,l)=>el(b,'ur'+(k.u.length===1?' tek':''),urunH(u,k.u.length===1),`position:absolute;left:28px;top:${(k.u.length===1?234:184+l*136)-9}px`));});
  nesne(M89,54.45,e,t=>{const q=p(t,M89+.02+i*.055,.8),z=M9B+.05*(n%4),k=p(t,z,.62,io3),H=HED[n],a={x:s.x+d[0]*(1-q),y:s.y+d[1]*(1-q),w:s.w*mx(1.7,1,q),h:0};a.h=a.w*h/w;const b=n===1?{x:H.x,y:H.y,w:H.w,h:H.w*h/w}:{x:H.x+H.w/2-12,y:H.y+H.h/2-9,w:24,h:24*h/w},c=D(a,b,k);
    T(e,{x:c.x+c.w/2-w/2,y:c.y+c.h/2-h/2+Math.sin(t*2+i)*2,s:c.w/w,rz:d[2]*(1-q)*.5,ry:d[2]*(1-q)*1.6,rx:18*Math.sin(Math.PI*k)});G(e,1-p(t,z+.46,.16,yum));});return e;});

/* ═════ 10 → 11 ═════ ekran altın çizgiye iner, çizgi "veriyle" kutusuna, kutu çağrıya dönüşür */
const ALT=61.08, M101=62.5;
(()=>{const y=kutu('<u>Tahminle</u> <u>değil,</u>','left:0;top:0;width:1080px;text-align:center;font-size:104px;line-height:130px;font-weight:800;letter-spacing:-3px;color:#F4F1E8;white-space:nowrap','k'),u=[...y.querySelectorAll('u')];u.forEach(q=>q.style.display='inline-block');
  nesne(58.5,63.2,y,t=>{const c=p(t,M101,.45,io3),s=p(t,ALT,.4,yum);T(y,{y:780-220*c+Math.sin(t)*3,z:-60*s,s:1+.012*p(t,59,3.4,yum)});y.style.opacity=(1-.38*s)*(1-p(t,M101+.05,.3,yum));u.forEach((q,i)=>{const g=p(t,58.72+i*.08,.55);q.style.transform=`translateY(${mx(90,0,g)}px)`;q.style.opacity=p(t,58.72+i*.08,.25,yum);});});
  const lg=kutu('<img src="varlik/logo-white.svg" style="display:block;width:100%">','left:0;top:0;width:680px','k');nesne(62.6,99,lg,t=>{const g=p(t,62.72,.8);T(lg,{x:200,y:mx(790,706,g)+Math.sin(t*.9)*4,z:mx(-300,0,g),rx:mx(40,0,g),ry:Math.sin(t*.7)*3});G(lg,p(t,62.72,.35,yum));});
  const k=kutu('<span>veriyle</span><span>Bize mesaj atın</span><i></i>','overflow:hidden;background:#C9A84C','k'),[a,b]=k.querySelectorAll('span'),pr=k.querySelector('i');[a,b].forEach(q=>q.style.cssText='position:absolute;left:50%;top:50%;white-space:nowrap;font-weight:800;color:#0D2B22;letter-spacing:-3px');a.style.fontSize='116px';b.style.fontSize='88px';
  const hl=[0,1].map(()=>{const h=kutu('','border:5px solid #C9A84C;border-radius:44px','k');dunya.insertBefore(h,k);return h;});
  const r0={x:512,y:992,w:56,h:56},r1={x:300,y:930,w:480,h:172},r2={x:150,y:1000,w:780,h:176};
  nesne(58.5,99,k,t=>{const o=p(t,ALT,.42,io3),c=p(t,M101,.7,io3),n=tep(t,66.95,.5)+tep(t,67.5,.45);let r=D({x:220,y:800,w:640,h:180},r0,p(t,58.72,.6,io3));r=D(r,r1,o);r=D(r,r2,c);const ne=t<ALT?1+.16*Math.sin((t-59.2)*5.2)*p(t,59.2,.4,yum):1;
    B(k,{x:r.x+r.w*(1-ne)/2,y:r.y+r.h*(1-ne)/2,w:r.w*ne,h:r.h*ne},{y:Math.sin(t+1)*3,rz:90*(p(t,59.35,.6,io)+p(t,60.15,.6,io))*(t<ALT?1:0),s:1+.05*tep(t,ALT+.1,.5)+.06*n,ry:Math.sin(t*.7)*2.5*c});G(k,p(t,58.55,.3,yum));k.style.borderRadius=mx(mx(mx(30,12,p(t,58.72,.6,io3)),30,o),40,c)+'px';k.style.boxShadow=`0 ${34*o}px ${70*o}px rgba(4,20,14,${.5*o})`;
    a.style.transform=`translate(-50%,-54%) scale(${mx(.7,1,p(t,ALT+.06,.45))})`;a.style.opacity=p(t,ALT+.1,.16,yum)*(1-p(t,M101+.02,.22,yum));b.style.transform=`translate(-50%,-54%) scale(${cl((r.w-70)/650,.2,1)})`;b.style.opacity=p(t,M101+.16,.24,yum);
    const l=[61.5,64.0,66.2,68.4].map(q=>cl((t-q)/.8)).find(q=>q>0&&q<1)||0;pr.style.cssText=`position:absolute;top:-40%;height:180%;width:120px;left:${mx(-30,120,l)}%;background:linear-gradient(90deg,#fff0,#ffffff80,#fff0);transform:rotate(18deg);opacity:${l?1:0}`;});
  hl.forEach((h,i)=>nesne(66.9,69.6,h,t=>{const q=cl((t-67.0-i*.5)/1.0);B(h,r2,{s:1+.16*q});G(h,q>0&&q<1?.7*(1-q):0);}));})();

/* ── "Bu ay" rozeti: 2–4 ve 6. sahne, başlığın sağ altında (x≤940, y 382–440). İçeriğin ARKASINDA: uçan kart sayıyı değil rozeti örter. ── */
(()=>{const k=el(document.getElementById('stage'),'','<span class="donem">Bu ay</span>');document.getElementById('stage').insertBefore(k,dunya);
  an.push(t=>G(k,Math.max(ara(t,15.6,32.7,.25,.25),ara(t,37.4,42.1,.25,.25))));})();

/* ── kamera: hafif salınım, geçişlerde zemin paralaksı ── */
const SURE=69.4, GEC=[M01,M12,M23,M34,M45,M56,M67,M78,M89,M90,M101];
window.GEC=GEC;window.SURE=SURE;window.seek=t=>{const kx=620*p(t,KAY,.95,io),ky=GEC.reduce((s,g)=>s+230*p(t,g,.9,io),0);motif(t,kx,ky);document.getElementById('isik').style.transform=`translate(${Math.sin(t*.3)*90}px,${Math.cos(t*.24)*60}px)`;
  dunya.style.transform=`translate(${Math.sin(t*.55)*4}px,${Math.cos(t*.43)*4}px)`;an.forEach(f=>f(t));};
Promise.all([document.fonts.load('800 80px Manrope','aş₺'),document.fonts.load('600 40px Manrope','ağ'),...[...document.images].map(i=>i.decode()),new Promise(r=>{const i=new Image();i.onload=r;i.src='varlik/menu.jpg';})]).then(()=>{seek(0);window.ready=true;
  if(!location.search.includes('render')){const s=Math.min(innerWidth/W,innerHeight/H),g=document.getElementById('stage');g.style.transform=`scale(${s})`;g.style.transformOrigin='0 0';const b=performance.now();(function d(){seek((performance.now()-b)/1000%SURE);requestAnimationFrame(d);})();}}).catch(e=>{window.hata=String(e);console.error(e);});
