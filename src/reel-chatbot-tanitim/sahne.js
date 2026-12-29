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
const cik_=(e,t,a,d=.25)=>{e.style.transform=`translateY(${24*(1-p(t,a,d))}px)`;G(e,p(t,a,d*.8,yum));};

/* ── zemin ── */
const rast=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const motif=(()=>{const c=document.getElementById('motif').getContext('2d'), r=rast(77);
  const m=[...Array(64)].map(()=>({x:r()*1240-80,y:r()*2300-190,b:r()>.72?46:26,d:.25+r()*.75,o:.018+r()*.04}));
  return (t,kx,ky)=>{c.clearRect(0,0,W,H);m.forEach(q=>{const y=((q.y-t*20*q.d-ky*q.d+190)%2300+2300)%2300-190, x=((q.x-kx*q.d+80+Math.sin(t*.22+q.y)*16*q.d)%1240+1240)%1240-80;c.fillStyle=`rgba(244,241,232,${q.o})`;c.beginPath();c.roundRect(x,y,q.b,q.b,q.b*.2);c.fill();});};})();

/* ── başlıklar: eskisi 0,1 sn'de çıkar, yenisi ardından 0,1 sn'de gelir; iki metin aynı karede olmaz ── */
const KY=.3, kayu=(t,a)=>p(t,a,KY,io3);                                          /* kaydırma: 0,3 sn, io3 */
const bm=el(basliklar,'bm');
[...ACILIS,...BASLIK.map((s,i)=>[s,M[i],M[i+1]??M[i]])].forEach(([s,a,b])=>{const e=el(bm,'b',s.split('|').join('<br>'));
  nesne(a,b+KY,e,t=>{e.style.transform=`translateY(${210*((a<0?0:1-kayu(t,a))-kayu(t,b))}px)`;});
  e.style.display='';const g=e.scrollWidth;if(g>800)e.style.fontSize=Math.floor(80*800/g)+'px';});

/* ── sohbet penceresi ── */
const pencere=(ust,h,{dil='tr',yaz=true,durum='Çevrimiçi',ph='Bir şeyler sorun...'}={})=>{const e=el(ust,'pn',`<div class="h"><div class="ic"><i>${IK.glint}</i></div><div><div class="ad">Asistan</div><div class="du">${durum}</div></div><div class="fl">${BAYRAK[dil]}</div></div><div class="lg" style="height:${h-158-(yaz?164:0)}px"><div class="ak"></div></div>${yaz?`<div class="alt"></div><div class="cp"><div class="ar">${IK.plus}</div><div class="g">${ph}</div><div class="s">${IK.gonder}</div></div>`:''}`,`width:870px;height:${h}px`);
  return{e,ak:e.querySelector('.ak'),ad:e.querySelector('.ad'),ic:e.querySelector('.ic'),h:e.querySelector('.h'),g:e.querySelector('.g'),s:e.querySelector('.s')};};
const bal=(w,tip,html,st='')=>el(w.ak,'bl '+tip,html,st);

const yaz_=(e,v)=>{if(e.dataset.v!==v){e.dataset.v=v;e.innerHTML=v;}};
const od=(t,a)=>mx(1,.74,p(t,a,.15,yum));                                        /* pasif öğe en az %74 */
const vurgu=(e,t,a,b=99)=>{const k=ara(t,a,b,.15,.15),tr=e.style.transform.replace(/ ?scale\([^)]*\)/,'');e.style.transform='';e.style.outline='';   /* stil sırası kareden bağımsız */
  e.style.transform=(tr+` scale(${1+.03*k})`).trim();e.style.outline=k>.01?`6px solid rgba(201,168,76,${k})`:'none';};
const basS=(t,a)=>t<a-.07?1:t<a?mx(1,.98,p(t,a-.07,.05,yum)):t<a+.07?mx(.98,.93,p(t,a,.05)):mx(.93,1,yay(t,a+.07,.3));  /* hazırlık → basış → yay */
const sira=(es,t,a)=>es.forEach((e,i)=>cik_(e,t,a+i*.067,.15));                  /* satırlar 2 kare arayla */
const ofs=(e,ust)=>{let x=0,y=0;for(;e&&e!==ust;e=e.offsetParent){x+=e.offsetLeft;y+=e.offsetTop;}return{x,y};};
const DURUS={ry:-2,rx:1.6};

/* ═════ KANCA ═════ sorular sırayla düşer, bekleme sayacı artar; sonra masa masa yanıtlanır */
const MS=[0,1,2].map(i=>({x:105,y:470+i*346,w:870,h:324})), GEL=[-1,.6,1.25], YNT=[2.55,3.45,4.35], HEPSI=5.1;
[['Acı mı?','Hayır, acı değil.'],['Vegan var mı?','Evet, Sebzeli Güveç.'],['Hesap lütfen.','Hesap talebiniz iletildi.']].forEach(([s,c],i)=>{
  const e=kutu(`<div class="ic0"><header><i>${IK.glint}</i>Masa ${i+1}<em></em></header><div class="bl us">${s}</div><div class="bl bot">${c}</div></div>`,'','k kart ms'),
    ic=e.firstChild,em=e.querySelector('em'),b=e.querySelector('.bot');
  nesne(GEL[i],M12+(i===1?0:KY),e,t=>{const g=GEL[i]<0?1:yay(t,GEL[i],.45),son=t>=YNT[i],aktif=t>=YNT[2]?2:t>=YNT[1]?1:t>=YNT[0]?0:-1,
      odakli=ara(t,YNT[i],i<2?YNT[i+1]:HEPSI,.15,.15);
    B(e,MS[i],{...DURUS,x:i===1?0:-1100*kayu(t,M12),y:-70*(1-g),s:1+.03*odakli});e.dataset.k=t>=M12?'1':'';
    const sn=Math.floor((Math.min(t,YNT[i])-Math.max(GEL[i],0))*7)+(i?1:3);
    yaz_(em,son?'✓ Yanıtlandı':'Bekliyor 0:'+String(sn).padStart(2,'0'));em.className=son?'ok':'';
    cik_(b,t,YNT[i],.15);e.style.outline=odakli>.01?`8px solid rgba(201,168,76,${odakli})`:'none';
    ic.style.opacity=aktif<0||i===aktif?1:mx(.74,1,p(t,HEPSI,.2,yum));
    G(e,GEL[i]<0?1:p(t,GEL[i],.1,yum));});});

/* ═════ ANA KUTU ═════ tek kutu dönüşür; geçişte taşınan öğe (başlık çubuğu, zil) hep içindedir */
const TAM={x:105,y:460,w:870,h:1040}, NC={x:105,y:640,w:870,h:620}, DU={x:140,y:1040,w:800,h:180}, P1={x:105,y:460,w:870,h:600};
const CG=23.3, INIS=20.61;
const YOL=[[M12,MS[1],TAM,.45],[CG,TAM,NC,.3],[M78,NC,TAM,.45],[M89,TAM,P1,.45],[M9A,P1,TAM,.45],[MAB,TAM,DU,.45]];
const ana=kutu('','z-index:3');
const ADIM=834;                                                                  /* 870 - 36: içerik kenar payları arasında 40 px */
const sayfalar=[];
const kat=(a,b,ilk=false)=>{const e=el(ana,'pg');sayfalar.push({e,a,b,ilk});nesne(a,b+KY,e,()=>{});return e;};
const rect=t=>{let r=MS[1];for(const [a,x,y,d] of YOL)if(t>=a)r=D(x,y,p(t,a,d,io3));return r;};
const PT=[29.85,30.75], acik=t=>{const a=p(t,PT[0],.35,io3),b=p(t,PT[1],.35,io3);return[1-a,a*(1-b),b];};
const HB=[600,480,480], yig=t=>{const w=acik(t);let y=460;return w.map((v,i)=>{const h=mx(150,HB[i],v),r={x:105,y,w:870,h};y+=h+22;return r;});};
const OTUR=[M12+.43,CG+.28,M78+.43,M89+.43,M9A+.43], YESIL=[23,50,38], ALTIN=[201,168,76], RT=33.4, AD=32.7;
const renk=t=>YESIL.map((v,l)=>mx(v,ALTIN[l],p(t,RT,.3,yum)));
/* kalıcı başlık çubuğu ve yazı alanı */
const cr=pencere(ana,1040);cr.e.classList.add('chrome');cr.du=cr.e.querySelector('.du');cr.fl=cr.e.querySelector('.fl');
const cHd=cr.h,cAlt=cr.e.querySelector('.alt'),cCp=cr.e.querySelector('.cp'),cMs=el(cHd,'msb',`<i>${IK.glint}</i>Masa 2`),cIc=[...cHd.children].filter(c=>c!==cMs);
const ON='Onaylıyorum',YZ=17.0,GNO=17.6;
nesne(M12,99,cr.e,t=>{const m=kayu(t,M12),en=t>=M23+.15&&t<M34+.15;
  const yuk=mx(94,158,m),gizli=t<M9A?kayu(t,CG):t<MAB?1-kayu(t,M9A+.15):kayu(t,MAB);
  cHd.style.height=yuk+'px';cHd.style.padding='0';cHd.style.transform=`translateY(${-160*gizli}px)`;
  cMs.style.transform=`translateY(${-100*m}px)`;cMs.style.display=m<1?'flex':'none';cIc.forEach(c=>{c.style.translate=`0 ${158*(1-m)}px`;});
  yaz_(cr.du,en?'Online':'Çevrimiçi');yaz_(cr.fl,BAYRAK[en?'en':'tr']);
  const cg=t<CG+KY||t>=M9A;cAlt.style.display=cg?'block':'none';cCp.style.display=cg?'flex':'none';
  const n=cl(Math.floor((t-YZ)/.045)+1,0,ON.length),yz=n&&t<GNO+.08,gon=t>=GNO+.1&&t<M56+.15;
  yaz_(cr.g,yz?ON.slice(0,n):en?'Ask something...':'Bir şeyler sorun...');cr.g.style.color=yz?'':'#5d6a63';
  cr.s.style.transform=`scale(${basS(t,GNO)})`;yaz_(cr.s,gon?IK.tik:IK.gonder);cr.s.style.background=gon?'#C9A84C':'';cr.s.style.color=gon?'#12251d':'';
  const R=t>=M9A?renk(t):YESIL,ko=(.2126*R[0]+.7152*R[1]+.0722*R[2])/255>.55;cr.e.style.setProperty('--ana',`rgb(${R.map(v=>Math.round(v))})`);cr.e.style.setProperty('--ust',ko?'#1a1a1a':'#ffffff');});
nesne(M12,99,ana,t=>{let r=rect(t);if(t>=M89+.45&&t<M9A)r=yig(t)[0];else if(t>=M9A&&t<M9A+.45)r=D(yig(M9A)[0],TAM,p(t,M9A,.45,io3));
  const don=[M12,CG,M78,M89,M9A,MAB].reduce((s,a)=>s+tep(t,a,.45),0),son=p(t,MAB,.45,io3),
    asim=OTUR.reduce((s,a)=>s+tep(t,a,.2),0),v=(t-INIS)/.2,sars=v>0&&v<1?4*Math.sin(v*14)*(1-v):0;
  B(ana,r,{x:sars,ry:mx(DURUS.ry+7*don,0,son),rx:mx(DURUS.rx,0,son),s:(1+.02*asim)*(1+son*.02*Math.sin((t-MAB)*4.2))});
  ana.style.borderRadius=mx(t<M12+.45?40:44,56,son)+'px';
  const krem=cl(1-kayu(t,CG)+kayu(t,M9A)),zemin_=`color-mix(in srgb,#F4F1E8 ${krem*100}%,#fff)`;ana.style.background=son>.02?`color-mix(in srgb,#C9A84C ${son*100}%,${zemin_})`:zemin_;
  ana.style.outline=t>=M89+.45&&t<M9A&&acik(t)[0]>.5?'6px solid #C9A84C':'none';
  const k=r.w/870;cr.e.style.transform=`scale(${k})`;
  sayfalar.forEach(({e,a,b,ilk})=>{const x=t<a?ADIM:ADIM*((ilk?0:1-kayu(t,a))-kayu(t,b));e.dataset.k=Math.abs(x)>.5?'1':'';e.style.height=r.h/k+'px';e.style.transform=`scale(${k}) translate(${x}px,${e===s0?64*kayu(t,M12):0}px)`;});});

/* 1→2: orta masanın içeriği sola kayar */
const s0=kat(M12,M12,true);s0.classList.add('ms0');el(s0,'bl us','Vegan var mı?');el(s0,'bl bot','Evet, Sebzeli Güveç.');
/* 2: yanıtlar */
(()=>{const a=pencere(kat(M12,M23),1040),a1=bal(a,'us','Vegan ana yemek?'),a2=bal(a,'bot','Sebzeli Güveç vegan.'),a3=el(a.ak,'uk',foto('sebzeli-guvec',330)+`<div><div class="a">Sebzeli<br>Güveç</div><div class="p" style="font-size:80px;line-height:96px">210 ₺</div></div>`),a4=bal(a,'us','Kaça kadar açık?'),a5=bal(a,'bot','Bugün açığız:<br><b style="display:inline-block;font-size:92px;line-height:112px;letter-spacing:-4px">09:00–22:00</b>');
  nesne(M12,M23+KY,a.e,t=>{a1.style.opacity=1;cik_(a2,t,6.55,.15);cik_(a3,t,6.62,.15);cik_(a4,t,8.4,.15);cik_(a5,t,8.75,.15);
    vurgu(a1,t,5.95,6.55);vurgu(a3,t,6.7,8.4);vurgu(a4,t,8.5,8.75);vurgu(a5,t,8.85);
    if(t>=6.55)a1.style.opacity*=od(t,6.55);if(t>=8.4){a2.style.opacity*=od(t,8.4);a3.style.opacity*=od(t,8.4);}if(t>=8.75)a4.style.opacity*=od(t,8.75);
    a.ak.style.transform=`translateY(${-(a4.offsetTop-34)*p(t,8.35,.35,io3)}px)`;});})();
/* 3: İngilizce */
(()=>{const b=pencere(kat(M23,M34),1040),b1=bal(b,'us','Is there a vegan main course?','font-size:62px;line-height:78px'),b2=bal(b,'bot','Yes. Sebzeli Güveç is vegan, 210 ₺.','font-size:72px;line-height:92px;font-weight:700;letter-spacing:-2.4px'),y=el(b.ak,'yz','Typing...');
  nesne(M23,M34+KY,b.e,t=>{b1.style.opacity=1;cik_(b2,t,11.5,.15);y.style.top=b2.offsetTop+14+'px';G(y,ara(t,10.9,11.38,.1,.1));vurgu(b1,t,10.55,11.5);vurgu(b2,t,11.6);if(t>=11.5)b1.style.opacity*=od(t,11.5);});})();
/* 4–5: öneri → sepet → onay (aynı sohbet akar); limonata sepete kavisli yoldan gider */
(()=>{const c=pencere(kat(M34,M56),1040);
  const urun=(f,ad,fy)=>el(c.ak,'uk',foto(f,208)+`<div style="flex:1"><div class="a" style="white-space:nowrap;font-size:46px;line-height:56px">${ad}</div><div class="p">${fy}</div><div class="d">Sepete Ekle</div></div>`);
  c.ak.style.gap='18px';c.ak.style.paddingTop='18px';
  const c1=bal(c,'bot','Yanına bunlar iyi gider:'),c2=urun('ev-yapimi-limonata','Ev Yapımı Limonata','75 ₺'),c3=urun('firin-sutlac','Fırın Sütlaç','90 ₺'),d=c2.querySelector('.d');
  const c4=bal(c,'bot oz',`<div class="r"><i><img src="varlik/foto/sebzeli-guvec.jpg"></i>1 × Sebzeli Güveç<s>210 ₺</s></div><div class="r"><i><img src="varlik/foto/ev-yapimi-limonata.jpg"></i>1 × Limonata<s>75 ₺</s></div><div class="t"><span>Toplam</span><span>285 ₺</span></div><div class="n">Onaylıyor musunuz?</div>`),c5=bal(c,'us','Onaylıyorum'),c6=bal(c,'bot',`<span style="display:flex;align-items:center;gap:20px"><i style="width:66px;height:66px;border-radius:50%;background:#173226;color:#C9A84C;padding:11px">${IK.tik.replace('<path ','<path pathLength="1" ')}</i><b>İletildi</b></span>`);
  c4.style.marginTop='60px';const tk=c6.querySelector('path');tk.style.strokeDasharray='1 2';const GN=GNO,EK=15.15;
  const hedef=c4.querySelectorAll('.r i')[1],ucan=el(c.e,'uc','<img src="varlik/foto/ev-yapimi-limonata.jpg">');
  nesne(M34,M56+KY,c.e,t=>{[c1,c2,c3].forEach(e=>{e.style.opacity=1;});vurgu(c2,t,14.2,M45);if(t>=14.2){c1.style.opacity*=od(t,14.2);c3.style.opacity*=od(t,14.2);}
    d.style.transform=`scale(${basS(t,EK)})`;const ek=t>=EK+.1;yaz_(d,ek?'✓ Sepete eklendi':'Sepete Ekle');d.style.background=ek?'#C9A84C':'';d.style.color=ek?'#12251d':'';
    const kay=(c4.offsetTop-14)*p(t,M45,.45,io3);c.ak.style.transform=`translateY(${-kay}px)`;cik_(c4,t,16.3,.15);sira([...c4.children],t,16.35);vurgu(c4,t,16.5,GN+.08);
    const u=p(t,M45,.55,io3),f=c2.querySelector('.f'),a=ofs(f,c.ak),h=ofs(hedef,c.ak),A={x:a.x,y:158+a.y},Z={x:h.x,y:158+h.y-(c4.offsetTop-14)},K={x:-70,y:(A.y+Z.y)/2+60},
      bz=k=>(1-u)*(1-u)*A[k]+2*u*(1-u)*K[k]+u*u*Z[k],gen=mx(208,80,u);
    Object.assign(ucan.style,{left:bz('x')+'px',top:bz('y')+'px',width:gen+'px',height:gen+'px',display:t>=M45&&t<M45+.55?'':'none'});hedef.style.visibility=t>=M45+.55?'':'hidden';
    cik_(c5,t,GN+.1,.15);vurgu(c5,t,GN+.15,17.95);cik_(c6,t,17.95,.15);vurgu(c6,t,18.05);const z=p(t,17.98,.25,yum);tk.style.strokeDashoffset=1-z;tk.style.opacity=z?1:0;
    if(t>=17.95){c4.style.opacity*=od(t,17.95);c5.style.opacity*=od(t,17.95);}});})();
/* 6: tükendi — damga hızla iner, yatay ezilir, kart sarsılır, fotoğraf o anda griye döner */
(()=>{const w=pencere(kat(M56,M67),1040,{yaz:false});
  const ust=el(w.e,'',`${foto('san-sebastian',370)}<div style="position:absolute;left:420px;top:40px;font-size:70px;line-height:84px;font-weight:800;letter-spacing:-2.8px">San<br>Sebastian</div><span class="tu">Tükendi</span>`,'position:absolute;left:20px;top:166px;width:830px;height:410px;background:#fff;border-radius:36px'),
    f=ust.querySelector('.f'),im=ust.querySelector('img'),tu=ust.querySelector('.tu');
  f.style.cssText+=';position:absolute;left:20px;top:20px;border-radius:32px';tu.style.cssText='position:absolute;left:420px;top:250px;border-radius:26px;background:#D63B3B;color:#fff;font-size:70px;line-height:88px;font-weight:800;letter-spacing:-2.2px;padding:14px 38px 22px';
  w.ak.parentElement.style.cssText+=';top:576px;height:300px';w.ak.style.paddingTop='16px';w.ak.style.gap='18px';const b1=bal(w,'us','San Sebastian'),b2=bal(w,'bot','Bu ürün şu an tükendi.','font-size:56px;line-height:68px');
  nesne(M56,M67+KY,w.e,t=>{const s=p(t,INIS,.1,yum),z=p(t,INIS-.14,.14,x=>x*x),ez=tep(t,INIS,.18);cik_(b1,t,20.05,.15);cik_(b2,t,20.7,.15);vurgu(b2,t,20.85);if(t>=20.7)b1.style.opacity*=od(t,20.7);
    im.style.filter=`grayscale(${.9*s}) brightness(${1-.12*s})`;tu.style.transform=`rotate(${mx(-9,-3,z)}deg) scale(${mx(1.25,1,z)*(1+.06*ez)},${mx(1.25,1,z)*(1-.06*ez)})`;G(tu,p(t,INIS-.14,.05,yum));});})();
/* 7: "+" menüsü */
(()=>{const w=pencere(kat(M67,CG),1040),m1=bal(w,'us','San Sebastian'),m2=bal(w,'bot','Bu ürün şu an tükendi.');
  const mn=el(w.e,'',[['bell','Garson Çağır'],['receipt','Hesap İste']].map(([i,s])=>`<div style="display:flex;align-items:center;gap:32px;height:150px;padding:0 40px;border-radius:30px;white-space:nowrap"><i style="width:72px;height:72px">${IK[i]}</i>${s}</div>`).join(''),
    'position:absolute;left:30px;bottom:166px;width:660px;padding:14px;background:#fff;border:3px solid #dcd9cf;border-radius:44px;box-shadow:0 30px 60px #04140e40;font-size:60px;line-height:72px;font-weight:800;letter-spacing:-1.6px;z-index:4'),[sec,oto]=mn.children;
  nesne(M67,CG+KY,w.e,t=>{m1.style.opacity=m2.style.opacity=.74;cik_(mn,t,22.6,.15);sec.style.transform=`scale(${basS(t,23.0)})`;sec.style.background=t>=23.1?'#ead9a6':'#fff';oto.style.opacity=od(t,23.0);});
  el(kat(CG,M78),'bd','<p>Bahçe 6</p><h3>Garson çağırıyor</h3>');})();
/* 8: ekip devralır */
(()=>{const ic=el(kat(M78,M89),'pl yz0',`<h2 style="position:absolute;left:140px;top:34px;font-size:56px">Yazışma — Bahçe 6</h2>`,'width:870px;height:1040px');
  const w={ak:el(ic,'ak','','position:absolute;left:0;top:124px;width:870px;padding:26px 40px;display:flex;flex-direction:column;align-items:flex-start;gap:24px;border-top:3px solid #eceae2')};
  const sat=(kim,s,st)=>el(w.ak,'bl bot',`<span style="display:block;font-size:36px;line-height:46px;font-weight:800;letter-spacing:-.4px;${kim==='Personel'?'color:#C9A84C':'color:#4c5a53'}">${kim}</span>${s}`,'padding:18px 34px 24px;'+st);
  const l1=sat('Ziyaretçi','Pasta getirebilir miyiz?','background:#ccd2cf;font-size:50px;line-height:62px'),l2=sat('Asistan','Bu konuda emin olamadım.','background:#f1efe6;font-size:50px;line-height:62px'),l3=sat('Personel','Evet, dolapta saklarız.','background:#173226;color:#fff;font-size:62px;line-height:78px;font-weight:700;letter-spacing:-2.2px;border-radius:46px 46px 46px 14px');
  const ku=el(ic,'',`<span></span>`,'position:absolute;left:40px;right:40px;bottom:168px;height:120px;border:4px solid #cfccc1;border-radius:28px;font-size:50px;line-height:108px;font-weight:600;letter-spacing:-1.2px;padding:0 30px;white-space:nowrap'),g=ku.firstChild,gb=el(ic,'','Gönder','position:absolute;right:40px;bottom:36px;height:106px;padding:0 60px;border-radius:28px;background:#173226;color:#fff;font-size:48px;line-height:100px;font-weight:800');
  const ME='Evet, dolapta saklarız.',Y=25.75,GN=26.3;
  nesne(M78,M89+KY,ic,t=>{l1.style.opacity=1;cik_(l2,t,25.35,.15);const n=cl(Math.floor((t-Y)/.0174)+1,0,ME.length),yol=t>=GN+.1;
    yaz_(g,yol||!n?'Müşteriye yazın…':ME.slice(0,n));g.style.color=yol||!n?'#5d6a63':'';ku.style.borderColor=t>Y-.1&&!yol?'#C9A84C':'#cfccc1';
    gb.style.transform=`scale(${basS(t,GN)})`;yaz_(gb,yol?'✓ Gönder':'Gönder');gb.style.background=yol?'#C9A84C':'#173226';gb.style.color=yol?'#12251d':'#fff';
    cik_(l3,t,GN+.12,.15);vurgu(l1,t,25.15,25.35);vurgu(l2,t,25.45,Y);vurgu(l3,t,GN+.2);if(t>=Y){l1.style.opacity*=od(t,Y);l2.style.opacity*=od(t,Y);}});})();
/* 9: panel; aynı anda en çok bir kart açık, en çok 2 veri satırı */
const PK=[['Cevaplanamayan Sorular',`<div class="st">Otopark var mı?<s>7 kez</s></div><div class="st">Canlı müzik ne zaman?<s>4 kez</s></div>`],
  ['Sohbet Geçmişi',`<div class="st iki"><b>Bahçe 6</b>Vegan ana yemek?</div><div class="st iki"><b>Masa 2</b>Kaça kadar açık?</div>`],
  ['Öneri Raporu',`<div class="st iki" style="height:auto;padding-top:30px;gap:30px"><i style="width:200px;height:200px;border-radius:28px;overflow:hidden;flex:none"><img src="varlik/foto/ev-yapimi-limonata.jpg" style="width:100%;height:100%;display:block;object-fit:cover"></i><div style="line-height:86px"><div>Limonata: <b>46</b> gösterim</div><div>Sepete <b>19</b></div></div></div>`]];
const pl=(u,[b,h])=>{const ic=el(u,'pl pk',`<h2>${b}</h2><div>${h}</div>`),d=ic.children[1];return[ic,ic.children[0],d,[...d.querySelectorAll(d.querySelector('div div')?'div div':'.st')]];};
const BAS=[M89+.12,PT[0]+.2,PT[1]+.2];
const panelCiz=(t,i,[ic,h2,d,satir])=>{const v=acik(t)[i],g=t<M89+.45?1:v;h2.style.opacity=mx(.75,1,v);d.style.opacity=cl((g-.6)/.4);sira(satir,t,BAS[i]);};
(()=>{const x=pl(kat(M89,M9A),PK[0]);x[1].style.left='136px';nesne(M89,M9A+KY,x[0],t=>{panelCiz(t,0,x);x[3].forEach((e,i)=>{e.style.opacity=1;e.style.transform=`translateY(${24*(1-p(t,M89+i*.067,.3))}px)`;});});})();
[1,2].forEach(i=>{const k=kutu('','z-index:2'),x=pl(k,PK[i]);
  nesne(M89,M9A+KY,k,t=>{const r=yig(Math.min(t,M9A))[i];B(k,r,{...DURUS,x:1100*(1-kayu(t,M89+(i-1)*.04)),y:1400*kayu(t,M9A)});   /* çıkışta büyüyen kutunun önünden aşağı itilir */k.dataset.k=t<M89+.4||t>=M9A?'1':'';
    k.style.outline=acik(t)[i]>.5?'6px solid #C9A84C':'none';panelCiz(Math.min(t,M9A),i,x);});});
const ornek=kutu('<span>Örnek veri</span>','width:870px;text-align:center','k not');nesne(M89+.35,M9A+.12,ornek,t=>{T(ornek,{x:105,y:1432});G(ornek,p(t,M89+.35,.12,yum)*(1-p(t,M9A,.12,yum)));});
/* 10: ad ve renk */
(()=>{const w=pencere(kat(M9A,MAB),1040),b1=bal(w,'bot','<b>Merhaba!</b><br>Size nasıl yardımcı<br>olabilirim?','font-size:64px;line-height:82px;letter-spacing:-2px');
  const sk=[['food','Bugünün şef önerisi nedir?'],['list','Menüde ne var?']].map(([i,s])=>el(w.ak,'uk',`<i style="width:82px;height:82px;border-radius:50%;padding:18px;background:var(--ana);color:var(--ust);flex:none">${IK[i]}</i><span style="font-size:46px;font-weight:700;letter-spacing:-1.5px;white-space:nowrap">${s}</span>`,'gap:24px;padding:24px 26px'));
  cr.ic.innerHTML=`<i>${IK.glint}</i><i>${IK.chef}</i>`;const [i1,i2]=cr.ic.children;
  nesne(M9A,MAB+KY,w.e,t=>{b1.style.opacity=1;sk.forEach((e,i)=>{e.style.opacity=1;e.style.transform=`translateY(${24*(1-p(t,M9A+.1+i*.067,.3))}px)`;});
    if(t>=AD){b1.style.opacity=od(t,AD);sk.forEach(e=>e.style.opacity=od(t,AD));}});
  nesne(M12,99,cr.ic,t=>{yaz_(cr.ad,t<AD+.12?'Asistan':'Defne');cr.ad.style.opacity=t<AD+.12?1-p(t,AD,.12,yum):p(t,AD+.12,.12,yum);const j=p(t,AD,.3,yum);i1.style.opacity=1-j;i2.style.opacity=j;
    cr.ad.style.display='inline-block';cr.ad.style.transformOrigin='0 50%';cr.ad.style.transform=`scale(${1+.3*tep(t,AD+.12,.5)})`;});})();

/* taşınan zil: menü → çağrı kartı → yazışma başlığı → panel başlığı → sohbet başlığı */
const zil=el(ana,'tz',`<i>${IK.bell}</i><i>${IK.list}</i>`),halka=el(ana,'hl'),[zi,li]=zil.children;
const KONUM=[[CG,{x:87,y:596,s:72},{x:315,y:81,s:240},.3],[M78,{x:315,y:81,s:240},{x:36,y:26,s:84},.2],[M89,{x:36,y:26,s:84},{x:36,y:34,s:80},.45],[M9A,{x:36,y:34,s:80},{x:40,y:32,s:94},.45]];
nesne(CG-.15,M9A+.45,zil,t=>{let q=KONUM[0][1];for(const [a,x,y,d] of KONUM)if(t>=a){const u=p(t,a,d,io3);q={x:mx(x.x,y.x,u)+(a===CG?-110*Math.sin(Math.PI*u):0),y:mx(x.y,y.y,u),s:mx(x.s,y.s,u)};}
  zil.style.transform=`translate(${q.x}px,${q.y}px) scale(${q.s/240})`;G(zil,p(t,CG-.15,.1,yum)*(1-p(t,M9A+.3,.1,yum)));
  const h=ara(t,CG+.32,CG+.44,.12,.01),v=cl((t-CG-.44)/.75),aci=v>0?(v<1?22*Math.sin(v*22)*(1-v):0):-10*h;zi.style.transform=`rotate(${aci}deg)`;
  const j=p(t,M89+.05,.2,yum);zi.style.opacity=1-j;li.style.opacity=j;});
nesne(CG+.5,CG+1.05,halka,t=>{const u=p(t,CG+.5,.5);halka.style.transform=`scale(${mx(1,1.55,u)})`;G(halka,1-u);});

/* kapanış: tek eylem */
el(kat(MAB,99),'cta','DM\'den DEMO yazın');
const satir=(cls,html,y,a,f,o=1)=>{const e=kutu(html,'width:800px;text-align:center',cls);nesne(a,99,e,t=>{const g=p(t,a,.3);T(e,{x:140,y:y+24*(1-g)+(f?f(t):0)});G(e,o*p(t,a,.15,yum));});return e;};
satir('k lg0','<img src="varlik/logo-white.svg" style="display:block;width:640px;margin:auto">',540,MAB+.22,t=>7*Math.sin((t-MAB)*2.4));
satir('k ad0','AI Menü Asistanı',850,MAB+.3,null,.72);
satir('k alt0','Kendi menünüzle gösterelim',1262,36.2,null,.62);
satir('k not plus','<span>Plus pakette</span>',1372,36.4);

/* ── kamera ── */
window.SURE=SURE;window.seek=t=>{motif(t,0,0);an.forEach(f=>f(t));};   /* kamera durur; yalnız zemin kareleri yavaşça akar */
Promise.all([...[500,600,700,800].flatMap(w=>[document.fonts.load(w+' 80px Manrope','aş₺ğİ'),document.fonts.load(w+' 40px Manrope','abç')]),...[...document.images].map(i=>i.decode())]).then(()=>{seek(0);window.ready=true;
  if(!location.search.includes('render')){const s=Math.min(innerWidth/W,innerHeight/H),g=document.getElementById('stage');g.style.transform=`scale(${s})`;g.style.transformOrigin='0 0';const b=performance.now();(function d(){seek((performance.now()-b)/1000%SURE);requestAnimationFrame(d);})();}}).catch(e=>{window.hata=String(e);console.error(e);});
