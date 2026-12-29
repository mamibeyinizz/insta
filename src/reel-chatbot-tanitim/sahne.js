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
const dunya=document.getElementById('dunya'), basliklar=document.getElementById('basliklar');
const D=(a,b,x)=>({x:mx(a.x,b.x,x),y:mx(a.y,b.y,x),w:mx(a.w,b.w,x),h:mx(a.h,b.h,x)});                                /* dikdörtgen → dikdörtgen */
const B=(e,r,o={})=>{e.style.width=r.w+'px';e.style.height=r.h+'px';T(e,{...o,x:r.x+(o.x||0),y:r.y+(o.y||0)});};
const an=[], nesne=(a,b,e,f)=>an.push(t=>{const on=t>=a&&t<b;e.style.display=on?'':'none';if(on)f(t);});
const kutu=(html='',st='',cls='k kart')=>el(dunya,cls,html,st);
const foto=(a,b,h=b)=>`<div class="f" style="width:${b}px;height:${h}px"><img src="varlik/foto/${a}.jpg"></div>`;
const olc=(ic,r,w)=>{ic.style.transform=`scale(${r.w/w})`;};
const [M12,M23,M34,M45,M56,M67,M78,M89,M9A,MAB]=M;
const TAM={x:105,y:446,w:870,h:1040}, sal=t=>({ry:-2+Math.sin(t*.85)*1.7,rx:1.6,y:Math.sin(t*.95)*4});
/* balon: köşesinden yaylanarak çıkar */
const cik_=(e,t,a,d=.5)=>{const q=yay(t,a,d);e.style.transform=`perspective(1600px) translateY(${mx(46,0,q)}px) rotateX(${mx(-38,0,q)}deg) scale(${mx(.62,1,q)})`;G(e,p(t,a,.12,yum));};
/* akan yanıt: kelimeler sırayla gelir (chatbot.js deltaGoster) */
const kelime=s=>s.split(' ').map(k=>`<span class="w">${k}</span>`).join(' ');
const ak=(e,t,a,ad=.07)=>e.querySelectorAll('.w').forEach((w,i)=>w.style.opacity=p(t,a+.1+i*ad,.16,yum));

/* ── zemin ── */
const rast=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const motif=(()=>{const c=document.getElementById('motif').getContext('2d'), r=rast(77);
  const m=[...Array(64)].map(()=>({x:r()*1240-80,y:r()*2300-190,b:r()>.72?46:26,d:.25+r()*.75,o:.018+r()*.04}));
  return (t,kx,ky)=>{c.clearRect(0,0,W,H);m.forEach(q=>{const y=((q.y-t*13*q.d-ky*q.d+190)%2300+2300)%2300-190, x=((q.x-kx*q.d+80+Math.sin(t*.22+q.y)*16*q.d)%1240+1240)%1240-80;c.fillStyle=`rgba(244,241,232,${q.o})`;c.beginPath();c.roundRect(x,y,q.b,q.b,q.b*.2);c.fill();});};})();

/* ── başlıklar ── */
BASLIK.forEach((s,i)=>{const a=i?M[i-1]+.1:-1,b=M[i],e=el(basliklar,'b',s.split(' ').map(k=>`<span><u>${k}</u></span>`).join('')),u=[...e.querySelectorAll('u')];
  nesne(a-.02,b+.42,e,t=>{const c=p(t,b,.32,io3);u.forEach((q,j)=>{const g=i?p(t,a+.12+j*.06,.5):1;q.style.transform=`translateY(${mx(118,0,g)-118*c}%)`;});});});

/* ── sohbet penceresi ── */
const pencere=(ust,h,{dil='tr',yaz=true,durum='Çevrimiçi',ph='Bir şeyler sorun...'}={})=>{const e=el(ust,'pn',`<div class="h"><div class="ic"><i>${IK.glint}</i></div><div><div class="ad">Asistan</div><div class="du">${durum}</div></div><div class="fl">${BAYRAK[dil]}</div></div><div class="lg" style="height:${h-158-(yaz?164:0)}px"><div class="ak"></div></div>${yaz?`<div class="alt"></div><div class="cp"><div class="ar">${IK.plus}</div><div class="g">${ph}</div><div class="s">${IK.gonder}</div></div>`:''}`,`width:870px;height:${h}px`);
  return{e,ak:e.querySelector('.ak'),ad:e.querySelector('.ad'),ic:e.querySelector('.ic'),h:e.querySelector('.h'),g:e.querySelector('.g'),s:e.querySelector('.s')};};
const bal=(w,tip,html,st='')=>el(w.ak,'bl '+tip,html,st);
const yaziyor=(w,hedef,metin='Yazıyor...')=>{const e=el(w.ak,'yz',metin);return(t,a,b)=>{e.style.top=hedef.offsetTop+14+'px';G(e,ara(t,a,b,.1,.08)*(.6+.4*Math.abs(Math.sin(t*7))));};};

/* ═════ 1 ═════ dokuz masa; tek ışık masaları tek tek gezer, sonra hepsinde aynı anda pencere açılır */
const MS=[...Array(9)].map((_,i)=>({x:112+i%3*292,y:452+(i/3|0)*344,w:272,h:322})), GEZ=[0,5,6], AC=[3.78,3.62,3.86,3.94,3.5,4.02,4.1,4.18,4.26];
MS.forEach((r,i)=>{const e=kutu(`<div class="y on">Masa ${i+1}</div><div class="y ar"><header><i>${IK.glint}</i>Masa ${i+1}</header><i class="m u" style="top:112px;width:${[150,120,170][i%3]}px"></i><i class="m" style="top:182px;width:${[210,190,170][i%3]}px"></i><i class="m" style="top:252px;width:${[130,180,150][i%3]}px;height:50px"></i></div>`,'','k ms'),[on,ar]=e.querySelectorAll('.y'),m=[...e.querySelectorAll('.m')],orta=i===4,yon=[i%3-1,(i/3|0)-1];if(orta)e.style.zIndex=4;
  nesne(-1,M12+.75,e,t=>{const q=p(t,AC[i],.62,io3),c=p(t,M12,orta?.78:.6,io3),g=GEZ.indexOf(i),isik=g<0?0:ara(t,g*.72-.1,g*.72+.55,.2,.2)*(1-p(t,2.3,.2,yum)),don=p(t,.02,.5,yum);
    const R=orta?D(r,TAM,c):r;B(e,R,{y:Math.sin(t*1.1+i)*4*(1-c),x:orta?0:yon[0]*620*c,z:mx(0,44,isik)+70*tep(t,AC[i],.62)-(orta?0:500*c),ry:mx(-5,3,p(t,0,5,yum))+(orta?0:yon[0]*24*c),rx:mx(7,2,p(t,0,4,yum)),s:1+.03*isik});
    on.style.transform=`perspective(1300px) translateZ(-161px) rotateX(${-90*q}deg) translateZ(161px)`;ar.style.transform=`perspective(1300px) translateZ(-161px) rotateX(${90*(1-q)}deg) translateZ(161px)`;on.style.visibility=q<.99?'visible':'hidden';ar.style.visibility=q>.01?'visible':'hidden';if(q>=1)ar.style.transform='none';
    on.style.boxShadow=`0 0 0 ${10*isik}px #C9A84C,0 26px 50px #04140e73`;on.style.filter=`brightness(${mx(mx(1,.72,p(t,.1,.4,yum)),1.02,Math.max(isik,p(t,2.45,.5,yum)))*(1-.4*q)})`;
    m.forEach((k,j)=>{const z=yay(t,AC[i]+.42+j*.3,.45);k.style.transform=`scale(${Math.max(.001,z)})`;});G(e,orta?1-p(t,M12+.1,.3,yum):1-p(t,M12+.15,.35,yum));});});

/* ═════ 2 → 5 ═════ tek pencere: 2→3 yanına, 3→4 öne döner; 4→5 aynı sohbette akar */
const ALT6={x:105,y:986,w:870,h:500};
(()=>{const kb=kutu(),a=pencere(kb,1040),b=pencere(kb,1040,{dil:'en',durum:'Online',ph:'Ask something...'}),c=pencere(kb,1040);
  /* 2 */
  const a1=bal(a,'us','Vegan ana yemek?'),a2=bal(a,'bot',kelime('Sebzeli Güveç vegan.')),a3=el(a.ak,'uk',foto('sebzeli-guvec',330)+`<div><div class="a">Sebzeli<br>Güveç</div><div class="p" style="font-size:80px;line-height:96px">210 ₺</div><br><span class="cip" style="font-size:44px;line-height:56px;padding:6px 30px 10px">Vegan</span></div>`),a4=bal(a,'us','Kaça kadar açık?'),a5=bal(a,'bot',kelime('Bugün açığız:')+'<br><b class="sa" style="display:inline-block;font-size:92px;line-height:112px;letter-spacing:-4px">09:00–22:00</b>');
  const cip=a3.querySelector('.cip'),pr=a3.querySelector('.p'),im=a3.querySelector('img'),sa=a5.querySelector('.sa'),y5=yaziyor(a,a5);
  /* 3 */
  const b1=bal(b,'us','Is there a vegan main course?','font-size:62px;line-height:78px'),b2=bal(b,'bot',kelime('Yes. Sebzeli Güveç is vegan, 210 ₺.'),'font-size:72px;line-height:92px;font-weight:700;letter-spacing:-2.4px'),yb=yaziyor(b,b2,'Typing...');
  /* 4 */
  const urun=(f,ad,fy)=>el(c.ak,'uk',foto(f,196)+`<div style="flex:1"><div class="a" style="white-space:nowrap;font-size:46px;line-height:56px">${ad}</div><div class="p">${fy}</div><div class="d">Sepete Ekle</div></div>`);
  const c1=bal(c,'bot',kelime('Yanına bunlar iyi gider:')),c2=urun('ev-yapimi-limonata','Ev Yapımı Limonata','75 ₺'),c3=urun('firin-sutlac','Fırın Sütlaç','90 ₺');
  /* 5 */
  const c4=bal(c,'bot oz',`<div class="r"><i><img src="varlik/foto/sebzeli-guvec.jpg"></i>1 × Sebzeli Güveç<s>210 ₺</s></div><div class="r"><i><img src="varlik/foto/ev-yapimi-limonata.jpg"></i>1 × Limonata<s>75 ₺</s></div><div class="t"><span>Toplam</span><span class="tp">285 ₺</span></div><div class="n">Onaylıyor musunuz?</div>`),c5=bal(c,'us','Onaylıyorum'),c6=bal(c,'bot',`<span style="display:flex;align-items:center;gap:20px"><i style="width:66px;height:66px;border-radius:50%;background:#173226;color:#C9A84C;padding:11px">${IK.tik}</i><b>İletildi</b></span>`);
  c4.style.marginTop='60px';const sr=[...c4.querySelectorAll('.r')],tp=c4.querySelector('.t'),nn=c4.querySelector('.n'),tk=c6.querySelector('i');
  const hl=el(c.e,'','','position:absolute;right:48px;bottom:46px;width:80px;height:80px;border-radius:28px;border:7px solid #C9A84C;z-index:5');
  const ON='Onaylıyorum',YZ=17.62,GN=18.3;
  nesne(M12,M56+.75,kb,t=>{const k=p(t,M12,.78,io3),f1=p(t,M23,.78,io3),f2=p(t,M34,.72,io3),d=p(t,M56,.72,io3),q=sal(t);let r=D(MS[4],TAM,k);r=D(r,ALT6,d);
    const yon=x=>x<.5?180*x:180*x-180;B(kb,r,{y:q.y*k,ry:q.ry*k+yon(f1),rx:q.rx*k-yon(f2),z:90*tep(t,M12,.78)-260*Math.sin(Math.PI*f1)-260*Math.sin(Math.PI*f2),s:1});G(kb,p(t,M12,.1,yum)*(t<M56+.5?1:1-p(t,M56+.5,.2,yum)));
    a.e.style.display=f1<.5?'':'none';b.e.style.display=f1>=.5&&f2<.5?'':'none';c.e.style.display=f2>=.5?'':'none';[a,b,c].forEach(w=>olc(w.e,r,870));
    if(f1<.5){cik_(a1,t,6.0);cik_(a2,t,6.42);ak(a2,t,6.42);cik_(a3,t,6.78);pr.style.transform=`scale(${1+.16*tep(t,7.2,.45)})`;const z=yay(t,7.66,.55);cip.style.transform=`scale(${Math.max(.01,z)})`;im.style.transform=`scale(${1.14-.1*p(t,6.8,3,yum)})`;
      a.ak.style.transform=`translateY(${-(a4.offsetTop-34)*p(t,8.06,.62,io3)}px)`;cik_(a4,t,8.2);y5(t,8.5,8.86);cik_(a5,t,8.86);ak(a5,t,8.86);sa.style.transform=`scale(${1+.07*tep(t,9.36,.6)})`;}
    if(f1>=.5&&f2<.5){cik_(b1,t,10.86);yb(t,11.3,11.72);cik_(b2,t,11.72);ak(b2,t,11.72,.09);}
    if(f2>=.5){cik_(c1,t,13.78);ak(c1,t,13.78,.05);cik_(c2,t,14.16,.6);cik_(c3,t,14.86,.6);[[c2,14.16],[c3,14.86]].forEach(([e,z])=>{e.querySelector('img').style.transform=`scale(${1.2-.16*p(t,z,1.2)})`;e.querySelector('.p').style.transform=`scale(${1+.16*tep(t,z+.3,.45)})`;e.querySelector('.p').style.transformOrigin='0 50%';});
      c.ak.style.transform=`translateY(${-(c4.offsetTop-14)*p(t,M45,.75,io3)}px)`;cik_(c4,t,M45+.18,.6);sr.forEach((e,i)=>{const z=M45+.5+i*.24,g=p(t,z,.42);e.style.transform=`translateX(${mx(90,0,g)}px)`;e.style.opacity=p(t,z,.2,yum);});G(tp,p(t,17.2,.2,yum));tp.style.transform=`scale(${mx(.8,1,yay(t,17.2,.5))})`;nn.style.opacity=p(t,17.42,.2,yum);
      const n=cl(Math.floor((t-YZ)/.045)+1,0,ON.length),yolda=t>=GN+.08;c.g.textContent=n&&!yolda?ON.slice(0,n):'Bir şeyler sorun...';c.g.style.color=n&&!yolda?'':'#5d6a63';
      c.s.style.transform=`scale(${1-.2*tep(t,GN-.06,.3)})`;const o=cl((t-GN)/.5);hl.style.transform=`scale(${1+.8*o})`;hl.style.opacity=o>0&&o<1?1-o:0;
      cik_(c5,t,GN+.1);cik_(c6,t,18.82,.6);tk.style.transform=`scale(${1+.35*tep(t,18.95,.45)}) rotate(${mx(-60,0,yay(t,18.82,.6))}deg)`;}});})();

/* ═════ 6 ═════ pencere alta iner, menü kartı arkasından çıkar ve "Tükendi" damgalanır */
const TK={x:105,y:452,w:870,h:500};
(()=>{const kb=kutu(),w=pencere(kb,500,{yaz:false}),b1=bal(w,'us','San Sebastian'),b2=bal(w,'bot',kelime('Bu ürün şu an tükendi.')),y=yaziyor(w,b2);
  nesne(M56+.2,M67+.75,kb,t=>{const d=p(t,M56,.72,io3),c=p(t,M67,.75,io3),q=sal(t);let r=D(TAM,ALT6,d);r=D(r,BD[1],c);B(kb,r,q);G(kb,p(t,M56+.2,.28,yum)*(1-p(t,M67+.1,.3,yum)));olc(w.e,r,870);cik_(b1,t,20.3);y(t,20.75,21.2);cik_(b2,t,21.2);ak(b2,t,21.2,.06);});
  const k=kutu('','','k kart'),ic=el(k,'',`${foto('san-sebastian',440)}<div style="position:absolute;left:500px;top:64px;font-size:70px;line-height:84px;font-weight:800;letter-spacing:-2.8px">San<br>Sebastian</div><span class="tu">Tükendi</span>`,'position:absolute;left:0;top:0;width:870px;height:500px;background:#fff;transform-origin:0 0'),f=ic.querySelector('.f'),im=ic.querySelector('img'),tu=ic.querySelector('.tu');
  f.style.cssText+=';position:absolute;left:30px;top:30px;border-radius:32px;overflow:hidden';im.style.cssText='display:block;width:100%;height:100%';tu.style.cssText='position:absolute;left:496px;top:282px;border-radius:26px;background:#D63B3B;color:#fff;font-size:70px;line-height:88px;font-weight:800;letter-spacing:-2.2px;padding:14px 38px 22px;transform-origin:50% 50%';k.style.zIndex=-1;
  const DM=20.42;nesne(M56+.05,M67+.75,k,t=>{const g=p(t,M56+.08,.8,io3),c=p(t,M67,.75,io3),q=sal(t+1),s=p(t,DM,.4,yum),r=D(TK,BD[0],c),v=tep(t,DM+.1,.34);
    B(k,r,{y:mx(560,0,g)+q.y,z:mx(-360,0,g)-46*v,rx:mx(-30,1.6,g)+3*v,ry:q.ry});G(k,p(t,M56+.08,.2,yum)*(1-p(t,M67+.1,.3,yum)));olc(ic,r,870);im.style.filter=`grayscale(${.9*s}) brightness(${1-.12*s})`;im.style.transform=`scale(${1.05+.03*Math.sin(t*.7)})`;
    const z=p(t,DM,.2,x=>x*x);tu.style.transform=`scale(${mx(2.3,1,z)+.05*tep(t,21.5,.5)}) rotate(${mx(-14,-3,z)}deg)`;G(tu,p(t,DM,.1,yum));});})();

/* ═════ 7 ═════ iki kart iki çağrı bildirimine dönüşür */
var BD=[{x:105,y:490,w:870,h:380},{x:105,y:906,w:870,h:380}];
const CAG=[22.86,23.42];
[['bell','Bahçe 6','Garson çağırıyor'],['receipt','Masa 2','Hesap istiyor']].forEach(([i,m,s],n)=>{const k=kutu('','border-radius:60px'),ic=el(k,'bd',`<div class="z">${IK[i]}</div><div><p>${m}</p><h3>${s}</h3></div>`),z=ic.querySelector('.z'),h=ic.querySelector('h3'),hk=[0,1].map(()=>{const e=kutu('','border:6px solid #C9A84C;border-radius:60px','k');k.before(e);return e;});if(!n)k.style.zIndex=3;
  const kon=t=>{const q=sal(t+n),c=p(t,M78,.78,io3);let r=D(n?ALT6:TK,BD[n],p(t,M67,.75,io3));if(!n)r=D(r,TAM,c);return[r,{...q,y:q.y+(n?260*c:0),z:80*tep(t,CAG[n],.6)+(n?-700*c:0),rx:q.rx-(n?26*c:0)}];};
  nesne(M67,M78+.8,k,t=>{const[r,o]=kon(t);B(k,r,o);G(k,p(t,M67,.12,yum)*(1-(n?p(t,M78+.15,.4,yum):p(t,M78+.1,.32,yum))));olc(ic,r,870);const w=cl((t-CAG[n])/.9);z.style.transform=`rotate(${w>0&&w<1?22*Math.sin(w*28)*(1-w):0}deg) scale(${mx(.7,1,yay(t,M67+.04+n*.1,.6))+.1*tep(t,CAG[n],.5)})`;const y0=M67+.08+n*.1;h.style.transform=`translateX(${mx(60,0,p(t,y0,.5))}px) scale(${1+.05*tep(t,CAG[n],.5)})`;h.style.transformOrigin='0 50%';G(h,p(t,y0,.2,yum));});
  hk.forEach((e,j)=>nesne(M67+.5,M78,e,t=>{const w=cl((t-CAG[n]-j*.22)/.9),[r,o]=kon(t);B(e,r,{...o,s:1+.13*w});G(e,w>0&&w<1?.8*(1-w):0);}));});

/* ═════ 8 ═════ bildirim panelin "Canlı Sohbetler" yazışmasına açılır; personel yazar, mesajı balon olur */
const PC=[{x:105,y:446,w:870,h:330},{x:105,y:798,w:870,h:330},{x:105,y:1150,w:870,h:330}];
(()=>{const k=kutu('','background:#fff'),ic=el(k,'pl',`<h2 style="position:absolute;left:50px;top:34px;font-size:54px">Yazışma — Bahçe 6</h2>`,'width:870px;height:1040px');
  const w={ak:el(ic,'ak','','position:absolute;left:0;top:112px;width:870px;padding:26px 40px;display:flex;flex-direction:column;align-items:flex-start;gap:24px;border-top:3px solid #eceae2')};
  const sat=(kim,s,st)=>el(w.ak,'bl bot',`<span style="display:block;font-size:36px;line-height:46px;font-weight:800;letter-spacing:-.4px;${kim==='Personel'?'color:#C9A84C':'color:#4c5a53'}">${kim}</span>${s}`,'padding:18px 34px 24px;'+st);
  const l1=sat('Ziyaretçi','Pasta getirebilir miyiz?','background:#ccd2cf;font-size:46px;line-height:58px'),l2=sat('Asistan','Bu konuda emin olamadım.','background:#f1efe6;font-size:46px;line-height:58px'),l3=sat('Personel','Evet, dolapta saklarız.','background:#173226;color:#fff;font-size:62px;line-height:78px;font-weight:700;letter-spacing:-2.2px;border-radius:46px 46px 46px 14px');
  const ku=el(ic,'',`<span class="g"></span>`,'position:absolute;left:40px;right:40px;bottom:158px;height:112px;border:4px solid #cfccc1;border-radius:28px;font-size:46px;line-height:100px;font-weight:600;letter-spacing:-1.2px;padding:0 30px;white-space:nowrap'),g=ku.firstChild,bt=el(ic,'','Gönder','position:absolute;right:40px;bottom:38px;height:98px;padding:0 54px;border-radius:28px;background:#173226;color:#fff;font-size:44px;line-height:92px;font-weight:800'),hl=el(ic,'','','position:absolute;right:40px;bottom:38px;height:98px;width:260px;border-radius:28px;border:7px solid #C9A84C');
  const ME='Evet, dolapta saklarız.',Y=25.86,GN=26.94;
  nesne(M78,M89+.8,k,t=>{const m=p(t,M78,.78,io3),c=p(t,M89,.78,io3),q=sal(t);let r=D(BD[0],TAM,m);r=D(r,PC[1],c);B(k,r,{...q,z:80*tep(t,M78,.78)});G(k,p(t,M78,.12,yum)*(1-p(t,M89+.1,.32,yum)));olc(ic,r,870);
    cik_(l1,t,25.3);cik_(l2,t,25.55);const n=cl(Math.floor((t-Y)/.041)+1,0,ME.length),yol=t>=GN+.06;g.textContent=yol||!n?'Müşteriye yazın…':ME.slice(0,n);g.style.color=yol||!n?'#5d6a63':'';ku.style.borderColor=t>Y-.1&&!yol?'#C9A84C':'#cfccc1';bt.style.transform=`scale(${1-.12*tep(t,GN-.06,.3)})`;const o=cl((t-GN)/.5);hl.style.width=bt.offsetWidth+'px';hl.style.transform=`scale(${1+.35*o},${1+.8*o})`;hl.style.opacity=o>0&&o<1?1-o:0;
    const f=yay(t,GN+.08,.62);l3.style.transform=`translateY(${mx(300,0,f)}px) scale(${mx(.7,1,f)+.04*tep(t,27.5,.5)})`;G(l3,p(t,GN+.08,.12,yum));});})();

/* ═════ 9 ═════ üç panel kartı */
const VU=[28.56,29.08,29.86],SN=30.6;
const PK=[['Cevaplanamayan Sorular',`<div class="st" style="height:106px">Otopark var mı?<s>7 kez</s></div><div class="st" style="height:106px">Canlı müzik ne zaman?<s>4 kez</s></div>`],['Sohbet Geçmişi',`<div class="st" style="height:106px"><b>Bahçe 6</b>Vegan ana yemek?</div><div class="st" style="height:106px"><b>Masa 2</b>Kaça kadar açık?</div>`],['Öneri Raporu',`<div class="st" style="height:212px"><i style="width:166px;height:166px;border-radius:28px;overflow:hidden"><img src="varlik/foto/ev-yapimi-limonata.jpg" style="width:100%;height:100%;display:block"></i><div style="line-height:62px"><b style="font-size:46px">Ev Yapımı Limonata</b><br>Gösterildi <b class="n1">46</b><span style="display:inline-block;width:34px"></span>Sepete <b class="n2">19</b></div></div>`]];
PK.forEach(([b,h],i)=>{const k=kutu('','background:#fff'),ic=el(k,'pl',`<i class="vb"></i><h2 style="position:absolute;left:50px;top:26px">${b}</h2><div style="position:absolute;left:50px;right:44px;top:108px">${h}</div>`,'width:870px;height:330px;background:none'),vb=ic.querySelector('.vb'),sa=[...ic.querySelectorAll('.st')],n1=ic.querySelector('.n1'),n2=ic.querySelector('.n2'),orta=i===1;if(orta)k.style.zIndex=2;
  nesne(M89,M9A+.8,k,t=>{const c=p(t,M9A,.78,io3),q=sal(t+i*.8),g=orta?1:p(t,M89+.12+i*.06,.8,io3),v=ara(t,VU[i],i<2?VU[i+1]:SN,.2,.25),son=p(t,SN,.3,yum),don=p(t,VU[0]-.1,.3,yum)*(1-son)*(1-v);
    let r=orta?D(D(TAM,PC[1],p(t,M89,.78,io3)),TAM,c):PC[i];B(k,r,{y:q.y+(orta?0:(i?-1:1)*mx(352,0,g)+(i?300:-300)*c),z:mx(-420,0,g)+60*v-30*don+36*tep(t,SN,.6)-(orta?0:700*c),ry:q.ry,rx:q.rx+(orta?0:(i?-1:1)*mx(34,0,g)+(i?-26:26)*c)});G(k,p(t,orta?M89:M89+.12,.14,yum)*(1-p(t,M9A+(orta?.1:.15),.34,yum)));olc(ic,r,870);k.style.background=don>.01?'#d4d4d4':'#fff';vb.style.transform=`scaleY(${Math.max(v,son)})`;
    sa.forEach((s,j)=>{const z=p(t,M89+(orta?.06:.28)+j*.08,.42);s.style.transform=`translateX(${mx(70,0,z)}px)`;s.style.opacity=z;});if(n1){n1.textContent=Math.round(46*p(t,VU[2],.7));n2.textContent=Math.round(19*p(t,VU[2]+.15,.7));}});});

/* ═════ 10 ═════ aynı pencere: ad, ikon, renk */
const DU={x:150,y:1064,w:780,h:176};
(()=>{const kb=kutu(),w=pencere(kb,1040),b1=bal(w,'bot','<b>Merhaba!</b><br>Size nasıl yardımcı<br>olabilirim?','font-size:64px;line-height:82px;letter-spacing:-2px');
  const sk=[['food','Bugünün şef önerisi nedir?'],['list','Menüde ne var?']].map(([i,s])=>el(w.ak,'uk',`<i style="width:82px;height:82px;border-radius:50%;padding:18px;background:var(--ana);color:var(--ust);flex:none">${IK[i]}</i><span style="font-size:44px;font-weight:700;letter-spacing:-1.4px;white-space:nowrap">${s}</span>`,'gap:24px;padding:20px 26px'));
  w.ic.innerHTML=`<i>${IK.glint}</i><i>${IK.chef}</i>`;const [i1,i2]=w.ic.children;
  const im=el(w.ad,'','','position:absolute;width:5px;height:50px;background:currentColor');w.ad.style.position='relative';const yz=document.createElement('span');w.ad.textContent='';w.ad.append(yz,im);
  const gd=el(kb,'','','position:absolute;inset:0;background:#C9A84C;z-index:6'),yaz=el(kb,'','Bize mesaj atın','position:absolute;left:50%;top:50%;white-space:nowrap;font-size:92px;font-weight:800;letter-spacing:-3px;color:#0D2B22;z-index:7'),pr=el(kb,'','','');
  const REN=[[23,50,38],[201,168,76],[214,59,59],[201,168,76]],RT=[33.36,34.04,34.72],h2=[0,1].map(()=>{const e=kutu('','border:5px solid #C9A84C;border-radius:50px','k');kb.before(e);return e;});
  nesne(M9A,99,kb,t=>{w.e.style.display=t<MAB+.45?'':'none';const m=p(t,M9A,.78,io3),c=p(t,MAB,.8,io3),q=sal(t),vur=tep(t,37.66,.5)+tep(t,38.9,.5);let r=D(PC[1],TAM,m);r=D(r,DU,c);B(kb,r,{...q,z:80*tep(t,M9A,.78)+60*tep(t,MAB,.8),s:1+.05*vur});kb.style.borderRadius=mx(44,50,c)+'px';G(kb,p(t,M9A,.12,yum));olc(w.e,r,870);
    /* ad: silinip yeniden yazılır */const A='Asistan',Y='Defne',sil=cl(Math.floor((t-32.1)/.03),0,7),yk=cl(Math.floor((t-32.34)/.055)+1,0,5);yz.textContent=t<32.34?A.slice(0,7-sil):Y.slice(0,yk);im.style.opacity=ara(t,32.05,32.85,.05,.1);im.style.left=yz.offsetWidth+5+'px';im.style.top='5px';
    const j=p(t,32.8,.5,io3);i1.style.transform=`rotateY(${180*j}deg) scale(${1-.4*j})`;i1.style.opacity=j<.5?1:0;i2.style.transform=`rotateY(${180*j-180}deg)`;i2.style.opacity=j<.5?0:1;w.ic.style.transform=`scale(${1+.32*tep(t,32.8,.55)})`;
    let R=REN[0];RT.forEach((z,n)=>{const x=p(t,z,.34,yum);R=R.map((v,l)=>mx(v,REN[n+1][l],x));});const ko=(.2126*R[0]+.7152*R[1]+.0722*R[2])/255>.55;w.e.style.setProperty('--ana',`rgb(${R.map(Math.round)})`);w.e.style.setProperty('--ust',ko?'#1a1a1a':'#ffffff');w.e.style.setProperty('--user',`rgb(${R.map(v=>Math.round(mx(v,255,.78)))})`);
    cik_(b1,t,M9A+.4);sk.forEach((s,n)=>cik_(s,t,M9A+.55+n*.12));w.s.style.transform=`scale(${1+.16*tep(t,33.4,.5)+.16*tep(t,34.08,.5)})`;w.h.style.filter=`brightness(${1+.12*(tep(t,33.36,.4)+tep(t,34.04,.4))})`;
    G(gd,p(t,MAB+.08,.34,yum));yaz.style.transform=`translate(-50%,-54%) scale(${cl((r.w-70)/690,.2,1)})`;G(yaz,p(t,MAB+.36,.25,yum));
    const l=[36.6,38.3,39.6].map(z=>cl((t-z)/.8)).find(z=>z>0&&z<1)||0;pr.style.cssText=`position:absolute;top:-40%;height:180%;width:120px;z-index:8;left:${mx(-30,120,l)}%;background:linear-gradient(90deg,#fff0,#ffffff80,#fff0);transform:rotate(18deg);opacity:${l?1:0}`;});
  h2.forEach((e,i)=>nesne(37.6,SURE,e,t=>{const w=cl((t-37.75-i*.5)/1);B(e,DU,{...sal(t),s:1+.16*w});G(e,w>0&&w<1?.7*(1-w):0);}));
  const lg=kutu('<img src="varlik/logo-white.svg" style="display:block;width:100%">','width:700px','k');kb.before(lg);nesne(MAB,99,lg,t=>{const g=p(t,MAB+.22,.8);T(lg,{x:190,y:mx(760,560,g)+Math.sin(t*.9)*4,z:mx(-300,0,g),rx:mx(40,0,g),ry:Math.sin(t*.7)*3});G(lg,p(t,MAB+.22,.3,yum));});
  const ad=kutu('AI Menü Asistanı','width:1080px;text-align:center;font-size:94px;line-height:120px;font-weight:800;letter-spacing:-3.4px;color:#F4F1E8','k');kb.before(ad);nesne(MAB,99,ad,t=>{const g=p(t,36.0,.6);T(ad,{x:0,y:mx(930,862,g)+Math.sin(t*.9+1)*3,z:mx(-160,0,g),rx:mx(-40,0,g),s:1+.012*p(t,36.6,3.6,yum)});G(ad,p(t,36.0,.22,yum));});})();

/* ── kamera ── */
window.SURE=SURE;window.seek=t=>{const kx=420*(p(t,M23,.8,io)+p(t,M34,.8,io)),ky=M.reduce((s,g)=>s+230*p(t,g,.9,io),0);motif(t,kx,ky);document.getElementById('isik').style.transform=`translate(${Math.sin(t*.3)*90}px,${Math.cos(t*.24)*60}px)`;
  dunya.style.transform=`translate(${Math.sin(t*.55)*4}px,${Math.cos(t*.43)*4}px)`;an.forEach(f=>f(t));};
Promise.all([...[500,600,700,800].flatMap(w=>[document.fonts.load(w+' 80px Manrope','aş₺ğİ'),document.fonts.load(w+' 40px Manrope','abç')]),...[...document.images].map(i=>i.decode())]).then(()=>{seek(0);window.ready=true;
  if(!location.search.includes('render')){const s=Math.min(innerWidth/W,innerHeight/H),g=document.getElementById('stage');g.style.transform=`scale(${s})`;g.style.transformOrigin='0 0';const b=performance.now();(function d(){seek((performance.now()-b)/1000%SURE);requestAnimationFrame(d);})();}}).catch(e=>{window.hata=String(e);console.error(e);});
