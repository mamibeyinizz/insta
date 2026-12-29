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
const dunya=document.getElementById('dunya'), basliklar=document.getElementById('basliklar');dunya.style.isolation='isolate';   /* z-index:-1 kartlar zeminin altına düşmesin */
const D=(a,b,x)=>({x:mx(a.x,b.x,x),y:mx(a.y,b.y,x),w:mx(a.w,b.w,x),h:mx(a.h,b.h,x)});                                /* dikdörtgen → dikdörtgen */
const B=(e,r,o={})=>{e.style.width=r.w+'px';e.style.height=r.h+'px';T(e,{...o,x:r.x+(o.x||0),y:r.y+(o.y||0)});};
const an=[], nesne=(a,b,e,f)=>an.push(t=>{const on=t>=a&&t<b;e.style.display=on?'':'none';if(on)f(t);});
const kutu=(html='',st='',cls='k kart')=>el(dunya,cls,html,st);
const foto=(a,b,h=b)=>`<div class="f" style="width:${b}px;height:${h}px"><img src="varlik/foto/${a}.jpg"></div>`;
const olc=(ic,r,w)=>{ic.style.transform=`scale(${r.w/w})`;};
const [M12,M23,M34,M45,M56,M67,M78,M89,M9A,MAB]=M;
const TAM={x:105,y:446,w:870,h:1040}, sal=()=>({ry:-2,rx:1.6,y:0});   /* kartlar durur: okunan metin sabit */
/* geldi: kısa belirme + 24 px yükselme */
const cik_=(e,t,a,d=.25)=>{e.style.transform=`translateY(${24*(1-p(t,a,d))}px)`;G(e,p(t,a,d*.8,yum));};
const kelime=s=>s;

/* ── zemin ── */
const rast=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const motif=(()=>{const c=document.getElementById('motif').getContext('2d'), r=rast(77);
  const m=[...Array(64)].map(()=>({x:r()*1240-80,y:r()*2300-190,b:r()>.72?46:26,d:.25+r()*.75,o:.018+r()*.04}));
  return (t,kx,ky)=>{c.clearRect(0,0,W,H);m.forEach(q=>{const y=((q.y-t*20*q.d-ky*q.d+190)%2300+2300)%2300-190, x=((q.x-kx*q.d+80+Math.sin(t*.22+q.y)*16*q.d)%1240+1240)%1240-80;c.fillStyle=`rgba(244,241,232,${q.o})`;c.beginPath();c.roundRect(x,y,q.b,q.b,q.b*.2);c.fill();});};})();

/* ── başlıklar ── */
/* açılışta iki başlık (iki satır), sonrakiler sahne başına bir; kartla birlikte solarak değişir */
[...ACILIS,...BASLIK.slice(1).map((s,i)=>[s,M[i]+.1,M[i+1]])].forEach(([s,a,b],i)=>{const e=el(basliklar,'b',s.split('|').map(l=>l.split(' ').map(k=>`<span><u>${k}</u></span>`).join('')).join('<br>'));if(s.includes('|'))e.classList.add('iki');
  nesne(a-.02,b+.2,e,t=>G(e,(i?p(t,a+.12,.22,yum):1)*(1-p(t,b,.18,yum))));});

/* ── sohbet penceresi ── */
const pencere=(ust,h,{dil='tr',yaz=true,durum='Çevrimiçi',ph='Bir şeyler sorun...'}={})=>{const e=el(ust,'pn',`<div class="h"><div class="ic"><i>${IK.glint}</i></div><div><div class="ad">Asistan</div><div class="du">${durum}</div></div><div class="fl">${BAYRAK[dil]}</div></div><div class="lg" style="height:${h-158-(yaz?164:0)}px"><div class="ak"></div></div>${yaz?`<div class="alt"></div><div class="cp"><div class="ar">${IK.plus}</div><div class="g">${ph}</div><div class="s">${IK.gonder}</div></div>`:''}`,`width:870px;height:${h}px`);
  return{e,ak:e.querySelector('.ak'),ad:e.querySelector('.ad'),ic:e.querySelector('.ic'),h:e.querySelector('.h'),g:e.querySelector('.g'),s:e.querySelector('.s')};};
const bal=(w,tip,html,st='')=>el(w.ak,'bl '+tip,html,st);
const yaziyor=(w,hedef,metin='Yazıyor...')=>{const e=el(w.ak,'yz',metin);return(t,a,b)=>{e.style.top=hedef.offsetTop+14+'px';G(e,ara(t,a,b,.1,.08)*(.6+.4*Math.abs(Math.sin(t*7))));};};

/* iskelet: ürün kartı gelmeden önce, parıltısız */
const iskelet=(w,hedef,fb)=>{const g=(w_,h_)=>`<i style="display:block;width:${w_}px;height:${h_}px;border-radius:18px;background:#dedbcf"></i>`;
  const e=el(w.ak,'uk',`${g(fb,fb)}<div style="flex:1;display:flex;flex-direction:column;gap:22px">${g(330,44)}${g(200,54)}</div>`,'position:absolute');e.firstChild.style.flex='none';
  return(t,a,b)=>{Object.assign(e.style,{left:hedef.offsetLeft+'px',top:hedef.offsetTop+'px',width:hedef.offsetWidth+'px',height:hedef.offsetHeight+'px'});G(e,t<b?p(t,a,.08,yum):0);};};
const yaz_=(e,v)=>{if(e.dataset.v!==v){e.dataset.v=v;e.innerHTML=v;}};

/* ═════ 1 ═════ üç masa aynı anda sorar; 2,3 sn'de üçü de aynı anda yanıt alır */
const MS=[0,1,2].map(i=>({x:105,y:536+i*322,w:870,h:300})), YNT=2.3;
[['Acı mı?','Hayır, acı değil.'],['Vegan var mı?','Evet, Sebzeli Güveç.'],['Hesap lütfen.','Hesap talebiniz iletildi.']].forEach(([s,c],i)=>{const r=MS[i],orta=i===1,
  e=kutu(`<header><i>${IK.glint}</i>Masa ${i+1}</header><div class="bl us">${s}</div><div class="yz">Yazıyor...</div><div class="bl bot">${c}</div>`,'','k ms'),b=e.querySelector('.bot'),y=e.querySelector('.yz');if(orta)e.style.zIndex=4;
  nesne(-1,M12+.75,e,t=>{const c=p(t,M12,orta?.78:.5,io3),R=orta?D(r,TAM,c):{...r,y:mx(r.y,MS[1].y,c)};
    B(e,R,orta?{ry:-2*c,rx:1.6*c}:{z:-160*c});G(y,ara(t,.45+i*.22,YNT-.08,.14,.08)*(.6+.4*Math.abs(Math.sin(t*7))));cik_(b,t,YNT,.22);G(e,1-p(t,M12+(orta?.1:.05),.3,yum));});});

/* ═════ 2 → 5 ═════ tek pencere: 2→3 ve 3→4 aynı kartın içeriği değişir; 4→5 aynı sohbette akar */
const ALT6={x:105,y:986,w:870,h:500};
(()=>{const kb=kutu(),a=pencere(kb,1040),b=pencere(kb,1040,{dil:'en',durum:'Online',ph:'Ask something...'}),c=pencere(kb,1040);
  /* 2 */
  const a1=bal(a,'us','Vegan ana yemek?'),a2=bal(a,'bot','Sebzeli Güveç vegan.'),a3=el(a.ak,'uk',foto('sebzeli-guvec',330)+`<div><div class="a">Sebzeli<br>Güveç</div><div class="p" style="font-size:80px;line-height:96px">210 ₺</div></div>`),a4=bal(a,'us','Kaça kadar açık?'),a5=bal(a,'bot','Bugün açığız:<br><b style="display:inline-block;font-size:92px;line-height:112px;letter-spacing:-4px">09:00–22:00</b>'),ia=iskelet(a,a3,330);
  /* 3 */
  const b1=bal(b,'us','Is there a vegan main course?','font-size:62px;line-height:78px'),b2=bal(b,'bot','Yes. Sebzeli Güveç is vegan, 210 ₺.','font-size:72px;line-height:92px;font-weight:700;letter-spacing:-2.4px'),yb=yaziyor(b,b2,'Typing...');
  /* 4 */
  const urun=(f,ad,fy)=>el(c.ak,'uk',foto(f,196)+`<div style="flex:1"><div class="a" style="white-space:nowrap;font-size:46px;line-height:56px">${ad}</div><div class="p">${fy}</div><div class="d">Sepete Ekle</div></div>`);
  const c1=bal(c,'bot','Yanına bunlar iyi gider:'),c2=urun('ev-yapimi-limonata','Ev Yapımı Limonata','75 ₺'),c3=urun('firin-sutlac','Fırın Sütlaç','90 ₺');
  /* 5 */
  const c4=bal(c,'bot oz',`<div class="r"><i><img src="varlik/foto/sebzeli-guvec.jpg"></i>1 × Sebzeli Güveç<s>210 ₺</s></div><div class="r"><i><img src="varlik/foto/ev-yapimi-limonata.jpg"></i>1 × Limonata<s>75 ₺</s></div><div class="t"><span>Toplam</span><span>285 ₺</span></div><div class="n">Onaylıyor musunuz?</div>`),c5=bal(c,'us','Onaylıyorum'),c6=bal(c,'bot',`<span style="display:flex;align-items:center;gap:20px"><i style="width:66px;height:66px;border-radius:50%;background:#173226;color:#C9A84C;padding:11px">${IK.tik.replace('<path ','<path pathLength="1" ')}</i><b>İletildi</b></span>`),ic2=iskelet(c,c2,196),ic3=iskelet(c,c3,196);
  c4.style.marginTop='60px';const tk=c6.querySelector('path');tk.style.strokeDasharray='1 2';
  const ON='Onaylıyorum',YZ=17.0,GN=17.6;
  nesne(M12,M56+.75,kb,t=>{const k=p(t,M12,.78,io3),d=p(t,M56,.72,io3),q=sal();let r=D(MS[1],TAM,k);r=D(r,ALT6,d);
    B(kb,r,{ry:q.ry*k,rx:q.rx*k,s:1-.03*(tep(t,M23,.5)+tep(t,M34,.5))});G(kb,p(t,M12,.1,yum)*(t<M56+.5?1:1-p(t,M56+.5,.2,yum)));
    const hang=t<M23+.2?a:t<M34+.2?b:c;[a,b,c].forEach(w=>{w.e.style.display=w===hang?'':'none';olc(w.e,r,870);});
    a.ak.style.opacity=1-p(t,M23,.2,yum);b.ak.style.opacity=p(t,M23+.2,.25,yum)*(1-p(t,M34,.2,yum));c.ak.style.opacity=p(t,M34+.2,.25,yum)*(1-p(t,M56,.25,yum));
    cik_(a1,t,6.0);ia(t,6.4,6.7);cik_(a2,t,6.7,.22);cik_(a3,t,6.7,.22);a.ak.style.transform=`translateY(${-(a4.offsetTop-34)*p(t,8.45,.3,io3)}px)`;cik_(a4,t,8.45,.2);cik_(a5,t,8.6,.2);
    cik_(b1,t,10.55);yb(t,11.15,11.47);cik_(b2,t,11.55,.22);
    cik_(c1,t,13.75);ic2(t,14.1,14.45);ic3(t,14.1,14.45);cik_(c2,t,14.45,.2);cik_(c3,t,14.45,.2);
    c.ak.style.transform=`translateY(${-(c4.offsetTop-14)*p(t,M45,.6,io3)}px)`;cik_(c4,t,16.4);
    const n=cl(Math.floor((t-YZ)/.045)+1,0,ON.length),yaz=n&&t<GN+.05;yaz_(c.g,yaz?ON.slice(0,n):'Bir şeyler sorun...');c.g.style.color=yaz?'':'#5d6a63';
    yaz_(c.s,t>=GN?IK.tik:IK.gonder);cik_(c5,t,GN+.05,.2);cik_(c6,t,17.75,.2);const z=p(t,17.78,.32,yum);tk.style.strokeDashoffset=1-z;tk.style.opacity=z?1:0;});})();

/* ═════ 6 ═════ pencere alta iner, menü kartı gelir ve "Tükendi" damgalanır */
const TK={x:105,y:452,w:870,h:500}, DM=20.45;
(()=>{const kb=kutu(),w=pencere(kb,500,{yaz:false}),b1=bal(w,'us','San Sebastian'),b2=bal(w,'bot','Bu ürün şu an tükendi.');
  nesne(M56+.2,M67+.3,kb,t=>{const d=p(t,M56,.72,io3),r=D(TAM,ALT6,d);B(kb,r,sal());G(kb,p(t,M56+.2,.28,yum)*(t<M67+.02?1:0));olc(w.e,r,870);cik_(b1,t,20.05);cik_(b2,t,20.6,.18);});
  const k=kutu('','','k kart'),ic=el(k,'',`${foto('san-sebastian',440)}<div style="position:absolute;left:500px;top:64px;font-size:70px;line-height:84px;font-weight:800;letter-spacing:-2.8px">San<br>Sebastian</div><span class="tu">Tükendi</span>`,'position:absolute;left:0;top:0;width:870px;height:500px;background:#fff;transform-origin:0 0'),f=ic.querySelector('.f'),im=ic.querySelector('img'),tu=ic.querySelector('.tu');
  f.style.cssText+=';position:absolute;left:30px;top:30px;border-radius:32px;overflow:hidden';im.style.cssText='display:block;width:100%;height:100%';tu.style.cssText='position:absolute;left:496px;top:282px;border-radius:26px;background:#D63B3B;color:#fff;font-size:70px;line-height:88px;font-weight:800;letter-spacing:-2.2px;padding:14px 38px 22px;transform-origin:50% 50%';k.style.zIndex=-1;
  nesne(M56+.05,M67+.3,k,t=>{const g=p(t,M56+.08,.6,io3),q=sal(),s=p(t,DM,.2,yum),z=p(t,DM,.2,x=>x*x);
    B(k,TK,{y:120*(1-g),ry:q.ry,rx:q.rx});G(k,p(t,M56+.08,.25,yum)*(1-p(t,M67,.2,yum)));olc(ic,TK,870);im.style.filter=`grayscale(${.9*s}) brightness(${1-.12*s})`;
    tu.style.transform=`scale(${mx(2.3,1,z)}) rotate(${mx(-14,-3,z)}deg)`;G(tu,p(t,DM,.1,yum));});})();

/* ═════ 7 ═════ aynı sohbet büyür, "+" menüsü açılır, "Garson Çağır" seçilir; tek çağrı kartı */
const NC={x:105,y:700,w:870,h:380}, AC=22.4, SEC=23.1, KP=23.3, ZIL=23.5;
(()=>{const kb=kutu(),w=pencere(kb,1040);bal(w,'us','San Sebastian');bal(w,'bot','Bu ürün şu an tükendi.');
  const mn=el(w.e,'',[['bell','Garson Çağır'],['receipt','Hesap İste']].map(([i,s])=>`<div style="display:flex;align-items:center;gap:28px;height:124px;padding:0 36px;border-radius:30px;white-space:nowrap"><i style="width:62px;height:62px">${IK[i]}</i>${s}</div>`).join(''),
    'position:absolute;left:30px;bottom:166px;width:540px;padding:14px;background:#fff;border:3px solid #dcd9cf;border-radius:44px;box-shadow:0 30px 60px #04140e40;font-size:48px;line-height:60px;font-weight:800;letter-spacing:-1.3px;z-index:4'),sec=mn.firstChild;
  nesne(M67,KP+.2,kb,t=>{const q=sal(),r=D(D(ALT6,TAM,p(t,M67,.24,io3)),NC,p(t,KP,.15,io3));B(kb,r,q);G(kb,1-p(t,KP,.15,yum));olc(w.e,r,870);
    cik_(mn,t,AC,.2);if(t>=KP)G(mn,1-p(t,KP,.1,yum));sec.style.background=t>=SEC?'#e4e1d4':'#fff';});
  const k=kutu('','border-radius:60px'),ic=el(k,'bd',`<div class="z">${IK.bell}</div><div><p>Bahçe 6</p><h3>Garson çağırıyor</h3></div>`),z=ic.querySelector('.z');
  nesne(KP,M78+.45,k,t=>{const q=sal(),r=D(NC,TAM,p(t,M78,.78,io3));B(k,r,{...q,s:mx(.94,1,p(t,KP,.15))});G(k,p(t,KP,.12,yum)*(1-p(t,M78+.1,.32,yum)));olc(ic,r,870);
    const v=cl((t-ZIL)/.6);z.style.transform=`rotate(${v>0&&v<1?22*Math.sin(v*19)*(1-v):0}deg)`;});})();

/* ═════ 8 ═════ çağrı kartı panelin "Canlı Sohbetler" yazışmasına açılır; personel yazar, mesajı balon olur */
const PC=[{x:105,y:446,w:870,h:330},{x:105,y:798,w:870,h:330},{x:105,y:1150,w:870,h:330}];
(()=>{const k=kutu('','background:#fff'),ic=el(k,'pl',`<h2 style="position:absolute;left:50px;top:34px;font-size:54px">Yazışma — Bahçe 6</h2>`,'width:870px;height:1040px');
  const w={ak:el(ic,'ak','','position:absolute;left:0;top:112px;width:870px;padding:26px 40px;display:flex;flex-direction:column;align-items:flex-start;gap:24px;border-top:3px solid #eceae2')};
  const sat=(kim,s,st)=>el(w.ak,'bl bot',`<span style="display:block;font-size:36px;line-height:46px;font-weight:800;letter-spacing:-.4px;${kim==='Personel'?'color:#C9A84C':'color:#4c5a53'}">${kim}</span>${s}`,'padding:18px 34px 24px;'+st);
  const l1=sat('Ziyaretçi','Pasta getirebilir miyiz?','background:#ccd2cf;font-size:46px;line-height:58px'),l2=sat('Asistan','Bu konuda emin olamadım.','background:#f1efe6;font-size:46px;line-height:58px'),l3=sat('Personel','Evet, dolapta saklarız.','background:#173226;color:#fff;font-size:62px;line-height:78px;font-weight:700;letter-spacing:-2.2px;border-radius:46px 46px 46px 14px');
  const ku=el(ic,'',`<span class="g"></span>`,'position:absolute;left:40px;right:40px;bottom:158px;height:112px;border:4px solid #cfccc1;border-radius:28px;font-size:46px;line-height:100px;font-weight:600;letter-spacing:-1.2px;padding:0 30px;white-space:nowrap'),g=ku.firstChild;el(ic,'','Gönder','position:absolute;right:40px;bottom:38px;height:98px;padding:0 54px;border-radius:28px;background:#173226;color:#fff;font-size:44px;line-height:92px;font-weight:800');
  const ME='Evet, dolapta saklarız.',Y=25.75,GN=26.25;
  nesne(M78,M89+.8,k,t=>{const m=p(t,M78,.78,io3),c=p(t,M89,.78,io3);let r=D(NC,TAM,m);r=D(r,PC[1],c);B(k,r,sal());G(k,p(t,M78,.12,yum)*(1-p(t,M89+.1,.32,yum)));olc(ic,r,870);
    cik_(l1,t,25.25);cik_(l2,t,25.4);const n=cl(Math.floor((t-Y)/.0174)+1,0,ME.length),yol=t>=GN+.03;yaz_(g,yol||!n?'Müşteriye yazın…':ME.slice(0,n));g.style.color=yol||!n?'#5d6a63':'';ku.style.borderColor=t>Y-.1&&!yol?'#C9A84C':'#cfccc1';
    cik_(l3,t,26.3,.2);});})();

/* ═════ 9 ═════ üç panel kartı: gelir ve durur */
const PK=[['Cevaplanamayan Sorular',`<div class="st" style="height:106px">Otopark var mı?<s>7 kez</s></div><div class="st" style="height:106px">Canlı müzik ne zaman?<s>4 kez</s></div>`],['Sohbet Geçmişi',`<div class="st" style="height:106px"><b>Bahçe 6</b>Vegan ana yemek?</div><div class="st" style="height:106px"><b>Masa 2</b>Kaça kadar açık?</div>`],['Öneri Raporu',`<div class="st" style="height:212px"><i style="width:166px;height:166px;border-radius:28px;overflow:hidden"><img src="varlik/foto/ev-yapimi-limonata.jpg" style="width:100%;height:100%;display:block"></i><div style="line-height:62px"><b style="font-size:46px">Ev Yapımı Limonata</b><br>Gösterildi <b>46</b><span style="display:inline-block;width:34px"></span>Sepete <b>19</b></div></div>`]];
PK.forEach(([b,h],i)=>{const k=kutu('','background:#fff'),ic=el(k,'pl',`<h2 style="position:absolute;left:50px;top:26px">${b}</h2><div style="position:absolute;left:50px;right:44px;top:108px">${h}</div>`,'width:870px;height:330px;background:none'),orta=i===1;if(orta)k.style.zIndex=2;
  nesne(M89,M9A+.8,k,t=>{const c=p(t,M9A,.78,io3),g=p(t,M89+.12,.6,io3);const r=orta?D(D(TAM,PC[1],p(t,M89,.78,io3)),TAM,c):D(D(PC[1],PC[i],g),PC[1],c);
    B(k,r,sal());G(k,p(t,orta?M89:M89+.2,.2,yum)*(1-p(t,M9A+(orta?.1:.05),.3,yum)));olc(ic,r,870);});});

/* ═════ 10 ═════ aynı pencere: ad ve ikon, sonra tek renk değişimi */
const DU={x:150,y:1064,w:780,h:176};
(()=>{const kb=kutu(),w=pencere(kb,1040),b1=bal(w,'bot','<b>Merhaba!</b><br>Size nasıl yardımcı<br>olabilirim?','font-size:64px;line-height:82px;letter-spacing:-2px');
  const sk=[['food','Bugünün şef önerisi nedir?'],['list','Menüde ne var?']].map(([i,s])=>el(w.ak,'uk',`<i style="width:82px;height:82px;border-radius:50%;padding:18px;background:var(--ana);color:var(--ust);flex:none">${IK[i]}</i><span style="font-size:44px;font-weight:700;letter-spacing:-1.4px;white-space:nowrap">${s}</span>`,'gap:24px;padding:20px 26px'));
  w.ic.innerHTML=`<i>${IK.glint}</i><i>${IK.chef}</i>`;const [i1,i2]=w.ic.children;
  const gd=el(kb,'','','position:absolute;inset:0;background:#C9A84C;z-index:6'),yaz=el(kb,'','Bize mesaj atın','position:absolute;left:50%;top:50%;white-space:nowrap;font-size:92px;font-weight:800;letter-spacing:-3px;color:#0D2B22;z-index:7');
  const YESIL=[23,50,38],ALTIN=[201,168,76],RT=33.3,AD=32.6;
  nesne(M9A,99,kb,t=>{w.e.style.display=t<MAB+.45?'':'none';const m=p(t,M9A,.78,io3),c=p(t,MAB,.8,io3),q=sal();let r=D(PC[1],TAM,m);r=D(r,DU,c);B(kb,r,q);kb.style.borderRadius=mx(44,50,c)+'px';G(kb,p(t,M9A,.12,yum));olc(w.e,r,870);
    yaz_(w.ad,t<AD+.15?'Asistan':'Defne');w.ad.style.opacity=t<AD+.15?1-p(t,AD,.15,yum):p(t,AD+.15,.15,yum);const j=p(t,AD,.3,yum);i1.style.opacity=1-j;i2.style.opacity=j;
    const x=p(t,RT,.34,yum),R=YESIL.map((v,l)=>mx(v,ALTIN[l],x)),ko=(.2126*R[0]+.7152*R[1]+.0722*R[2])/255>.55;w.e.style.setProperty('--ana',`rgb(${R.map(Math.round)})`);w.e.style.setProperty('--ust',ko?'#1a1a1a':'#ffffff');w.e.style.setProperty('--user',`rgb(${R.map(v=>Math.round(mx(v,255,.78)))})`);
    cik_(b1,t,M9A+.4);sk.forEach((s,n)=>cik_(s,t,M9A+.55+n*.12));
    G(gd,p(t,MAB+.08,.34,yum));yaz.style.transform=`translate(-50%,-54%) scale(${cl((r.w-70)/690,.2,1)})`;G(yaz,p(t,MAB+.36,.25,yum));});
  const lg=kutu('<img src="varlik/logo-white.svg" style="display:block;width:100%">','width:700px','k');kb.before(lg);nesne(MAB,99,lg,t=>{const g=p(t,MAB+.22,.6);T(lg,{x:190,y:mx(620,560,g)});G(lg,p(t,MAB+.22,.3,yum));});
  const ad=kutu('AI Menü Asistanı','width:1080px;text-align:center;font-size:94px;line-height:120px;font-weight:800;letter-spacing:-3.4px;color:#F4F1E8','k');kb.before(ad);nesne(MAB,99,ad,t=>{const g=p(t,36.0,.5);T(ad,{x:0,y:mx(900,862,g)});G(ad,p(t,36.0,.22,yum));});})();

/* ── kamera ── */
window.SURE=SURE;window.seek=t=>{motif(t,0,0);an.forEach(f=>f(t));};   /* kamera durur; yalnız zemin kareleri yavaşça akar */
Promise.all([...[500,600,700,800].flatMap(w=>[document.fonts.load(w+' 80px Manrope','aş₺ğİ'),document.fonts.load(w+' 40px Manrope','abç')]),...[...document.images].map(i=>i.decode())]).then(()=>{seek(0);window.ready=true;
  if(!location.search.includes('render')){const s=Math.min(innerWidth/W,innerHeight/H),g=document.getElementById('stage');g.style.transform=`scale(${s})`;g.style.transformOrigin='0 0';const b=performance.now();(function d(){seek((performance.now()-b)/1000%SURE);requestAnimationFrame(d);})();}}).catch(e=>{window.hata=String(e);console.error(e);});
