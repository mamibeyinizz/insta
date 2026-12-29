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
[...ACILIS,...BASLIK.map((s,i)=>[s,M[i],M[i+1]??M[i]])].forEach(([s,a,b])=>{const e=el(basliklar,'b',s.split('|').join('<br>'));
  nesne(a,b+.1,e,t=>G(e,(a<0?1:p(t,a+.1,.1,yum))*(1-p(t,b,.1,yum))));
  e.style.display='';const g=e.scrollWidth;if(g>800)e.style.fontSize=Math.floor(80*800/g)+'px';});

/* ── sohbet penceresi ── */
const pencere=(ust,h,{dil='tr',yaz=true,durum='Çevrimiçi',ph='Bir şeyler sorun...'}={})=>{const e=el(ust,'pn',`<div class="h"><div class="ic"><i>${IK.glint}</i></div><div><div class="ad">Asistan</div><div class="du">${durum}</div></div><div class="fl">${BAYRAK[dil]}</div></div><div class="lg" style="height:${h-158-(yaz?164:0)}px"><div class="ak"></div></div>${yaz?`<div class="alt"></div><div class="cp"><div class="ar">${IK.plus}</div><div class="g">${ph}</div><div class="s">${IK.gonder}</div></div>`:''}`,`width:870px;height:${h}px`);
  return{e,ak:e.querySelector('.ak'),ad:e.querySelector('.ad'),ic:e.querySelector('.ic'),h:e.querySelector('.h'),g:e.querySelector('.g'),s:e.querySelector('.s')};};
const bal=(w,tip,html,st='')=>el(w.ak,'bl '+tip,html,st);

const yaz_=(e,v)=>{if(e.dataset.v!==v){e.dataset.v=v;e.innerHTML=v;}};
const odak=(t,a,d=.45)=>mx(1,d,p(t,a,.2,yum));                                   /* seslendirilmeyen öğe söner */
const bas=(e,t,a)=>{e.style.transform=`scale(${1-.12*tep(t,a,.3)})`;};           /* basma efekti */
const yuz=(t,f=0)=>({y:5*Math.sin(t*1.9+f),ry:-2+.7*Math.sin(t*1.1+f),rx:1.6});  /* 3B panel hafifçe süzülür, donuk kare kalmaz */

/* ═════ KANCA ═════ sorular sırayla düşer, bekleme sayacı artar; sonra masa masa yanıtlanır */
const MS=[0,1,2].map(i=>({x:105,y:470+i*346,w:870,h:324})), GEL=[-1,.6,1.25], YNT=[2.55,3.45,4.35];
const masa=[['Acı mı?','Hayır, acı değil.'],['Vegan var mı?','Evet, Sebzeli Güveç.'],['Hesap lütfen.','Hesap talebiniz iletildi.']].map(([s,c],i)=>{
  const e=kutu(`<div class="ic0"><header><i>${IK.glint}</i>Masa ${i+1}<em></em></header><div class="bl us">${s}</div><div class="bl bot">${c}</div></div>`,'','k kart ms'),
    ic=e.firstChild,em=e.querySelector('em'),u=e.querySelector('.us'),b=e.querySelector('.bot');
  nesne(GEL[i],M12+(i===1?.12:.25),e,t=>{const g=GEL[i]<0?1:yay(t,GEL[i],.5),y=yuz(t,i*2);
    B(e,MS[i],{...y,y:y.y-70*(1-g),s:1+.025*p(t,YNT[i],.2)*(1-p(t,YNT[i]+.9,.2))});
    const son=t>=YNT[i],sn=Math.floor((Math.min(t,YNT[i])-Math.max(GEL[i],0))*7)+(i?1:3);
    yaz_(em,son?'✓ Yanıtlandı':'Bekliyor 0:'+String(sn).padStart(2,'0'));em.className=son?'ok':'';
    cik_(b,t,YNT[i],.2);e.style.outline=son&&(i===2||t<YNT[i+1])?'8px solid #C9A84C':'none';
    let o=1;if(t>=YNT[0]){const aktif=t>=YNT[2]?2:t>=YNT[1]?1:0;o=i===aktif?1:.45;}
    G(e,(GEL[i]<0?1:p(t,GEL[i],.12,yum))*(i===1?1:1-p(t,M12,.22,yum)));ic.style.opacity=o*(1-p(t,M12,.12,yum));});
  return e;});

/* ═════ ANA KUTU ═════ tek kutu sahneden sahneye dönüşür; içindeki katmanların zamanları kesişmez */
const TAM={x:105,y:460,w:870,h:1040}, NC={x:105,y:640,w:870,h:620}, DU={x:140,y:1040,w:800,h:180}, P1={x:105,y:460,w:870,h:600};
const YOL=[[M12,MS[1],TAM,.6],[23.3,TAM,NC,.3],[M78,NC,TAM,.5],[M89,TAM,P1,.45],[M9A,P1,TAM,.55],[MAB,TAM,DU,.6]];
const ana=kutu('','z-index:3');
const kat=(a,b,bg='')=>{const e=el(ana,'kat','',bg);nesne(a,b+.12,e,t=>{e.style.opacity=p(t,a,.12,yum)*(1-p(t,b,.12,yum));});return e;};
const rect=t=>{let r=MS[1];for(const [a,x,y,d] of YOL)if(t>=a)r=D(x,y,p(t,a,d,io3));return r;};
/* panel akordeonu: sıradaki kart büyür */
const PT=[29.85,30.75], acik=t=>{const a=p(t,PT[0],.35,io3),b=p(t,PT[1],.35,io3);return[1-a,a*(1-b),b];};
const HB=[600,480,480], yig=t=>{const w=acik(t);let y=460;return w.map((v,i)=>{const h=mx(150,HB[i],v),r={x:105,y,w:870,h};y+=h+22;return r;});};
const GEC=[M12,23.3,M78,M89,M9A,MAB];
nesne(M12+.12,99,ana,t=>{let r=rect(t);if(t>=M89+.45&&t<M9A)r=yig(t)[0];else if(t>=M9A&&t<M9A+.55)r=D(yig(M9A)[0],TAM,p(t,M9A,.55,io3));
  const y=yuz(t),don=GEC.reduce((s,a)=>s+tep(t,a,.55),0),son=p(t,MAB,.6,io3);
  B(ana,r,{y:mx(y.y,0,son),ry:mx(y.ry+7*don,0,son),rx:mx(y.rx,0,son),s:1+son*.025*Math.sin((t-MAB)*4.2)});
  ana.style.borderRadius=mx(44,56,son)+'px';ana.style.background=son>.02?`color-mix(in srgb,#C9A84C ${son*100}%,#fff)`:'#fff';
  ana.querySelectorAll(':scope>.kat').forEach(k=>k.style.transform=`scale(${r.w/870})`);});

/* 2: yanıtlar */
(()=>{const a=pencere(kat(M12+.15,M23),1040),a1=bal(a,'us','Vegan ana yemek?'),a2=bal(a,'bot','Sebzeli Güveç vegan.'),a3=el(a.ak,'uk',foto('sebzeli-guvec',330)+`<div><div class="a">Sebzeli<br>Güveç</div><div class="p" style="font-size:80px;line-height:96px">210 ₺</div></div>`),a4=bal(a,'us','Kaça kadar açık?'),a5=bal(a,'bot','Bugün açığız:<br><b style="display:inline-block;font-size:92px;line-height:112px;letter-spacing:-4px">09:00–22:00</b>');
  nesne(M12,M23+.2,a.e,t=>{cik_(a1,t,5.9,.2);cik_(a2,t,6.55,.2);cik_(a3,t,6.75,.2);cik_(a4,t,8.4,.2);cik_(a5,t,8.75,.2);
    if(t>=6.55)a1.style.opacity*=odak(t,6.55);if(t>=8.4){a2.style.opacity*=odak(t,8.4);a3.style.opacity*=odak(t,8.4);}if(t>=8.75)a4.style.opacity*=odak(t,8.75);
    a.ak.style.transform=`translateY(${-(a4.offsetTop-34)*p(t,8.35,.35,io3)}px)`;});})();
/* 3: İngilizce */
(()=>{const b=pencere(kat(M23+.12,M34),1040,{dil:'en',durum:'Online',ph:'Ask something...'}),b1=bal(b,'us','Is there a vegan main course?','font-size:62px;line-height:78px'),b2=bal(b,'bot','Yes. Sebzeli Güveç is vegan, 210 ₺.','font-size:72px;line-height:92px;font-weight:700;letter-spacing:-2.4px'),y=el(b.ak,'yz','Typing...');
  nesne(M23,M34+.2,b.e,t=>{cik_(b1,t,10.45,.18);cik_(b2,t,11.5,.2);y.style.top=b2.offsetTop+14+'px';G(y,ara(t,10.9,11.38,.1,.1)*(.7+.3*Math.abs(Math.sin(t*7))));if(t>=11.5)b1.style.opacity*=odak(t,11.5);});})();
/* 4–5: öneri → sepet → onay (aynı sohbet akar) */
(()=>{const c=pencere(kat(M34+.12,M56),1040);
  c.ak.style.gap='18px';c.ak.style.paddingTop='18px';
  const urun=(f,ad,fy)=>el(c.ak,'uk',foto(f,208)+`<div style="flex:1"><div class="a" style="white-space:nowrap;font-size:46px;line-height:56px">${ad}</div><div class="p">${fy}</div><div class="d">Sepete Ekle</div></div>`);
  const c1=bal(c,'bot','Yanına bunlar iyi gider:'),c2=urun('ev-yapimi-limonata','Ev Yapımı Limonata','75 ₺'),c3=urun('firin-sutlac','Fırın Sütlaç','90 ₺'),d=c2.querySelector('.d');
  const c4=bal(c,'bot oz',`<div class="r"><i><img src="varlik/foto/sebzeli-guvec.jpg"></i>1 × Sebzeli Güveç<s>210 ₺</s></div><div class="r"><i><img src="varlik/foto/ev-yapimi-limonata.jpg"></i>1 × Limonata<s>75 ₺</s></div><div class="t"><span>Toplam</span><span>285 ₺</span></div><div class="n">Onaylıyor musunuz?</div>`),c5=bal(c,'us','Onaylıyorum'),c6=bal(c,'bot',`<span style="display:flex;align-items:center;gap:20px"><i style="width:66px;height:66px;border-radius:50%;background:#173226;color:#C9A84C;padding:11px">${IK.tik.replace('<path ','<path pathLength="1" ')}</i><b>İletildi</b></span>`);
  c4.style.marginTop='60px';const tk=c6.querySelector('path');tk.style.strokeDasharray='1 2';const ON='Onaylıyorum',YZ=17.0,GN=17.6,EK=15.15;
  nesne(M34,M56+.2,c.e,t=>{cik_(c1,t,13.48,.15);cik_(c2,t,13.52,.18);cik_(c3,t,13.62,.18);if(t>=14.2){c1.style.opacity*=odak(t,14.2);c3.style.opacity*=odak(t,14.2);}
    bas(d,t,EK);yaz_(d,t>=EK+.15?'✓ Sepete eklendi':'Sepete Ekle');d.style.background=t>=EK+.1?'#C9A84C':'';d.style.color=t>=EK+.1?'#12251d':'';
    c.ak.style.transform=`translateY(${-(c4.offsetTop-14)*p(t,M45,.6,io3)}px)`;cik_(c4,t,16.35,.2);
    const n=cl(Math.floor((t-YZ)/.045)+1,0,ON.length),yz=n&&t<GN+.08;yaz_(c.g,yz?ON.slice(0,n):'Bir şeyler sorun...');c.g.style.color=yz?'':'#5d6a63';
    bas(c.s,t,GN-.08);yaz_(c.s,t>=GN?IK.tik:IK.gonder);cik_(c5,t,GN+.08,.18);cik_(c6,t,17.95,.2);const z=p(t,17.98,.32,yum);tk.style.strokeDashoffset=1-z;tk.style.opacity=z?1:0;
    if(t>=GN+.08)c4.style.opacity*=odak(t,GN+.08);if(t>=17.95)c5.style.opacity*=odak(t,17.95);});})();
/* 6: tükendi */
(()=>{const k=kat(M56+.12,M67,'background:#F4F1E8'),ust=el(k,'',`${foto('san-sebastian',440)}<div style="position:absolute;left:500px;top:74px;font-size:70px;line-height:84px;font-weight:800;letter-spacing:-2.8px">San<br>Sebastian</div><span class="tu">Tükendi</span>`,'position:absolute;left:0;top:0;width:870px;height:520px;background:#fff'),
  f=ust.querySelector('.f'),im=ust.querySelector('img'),tu=ust.querySelector('.tu');
  f.style.cssText+=';position:absolute;left:30px;top:40px;border-radius:32px';tu.style.cssText='position:absolute;left:466px;top:300px;border-radius:26px;background:#D63B3B;color:#fff;font-size:70px;line-height:88px;font-weight:800;letter-spacing:-2.2px;padding:14px 38px 22px';
  const alt=el(k,'ak','','position:absolute;left:0;top:560px;width:870px;padding:30px 38px;display:flex;flex-direction:column;align-items:flex-start;gap:30px'),w={ak:alt},b1=bal(w,'us','San Sebastian'),b2=bal(w,'bot','Bu ürün şu an tükendi.','font-size:62px;line-height:78px');
  nesne(M56,M67+.2,ust,t=>{const s=p(t,20.45,.2,yum),z=p(t,20.45,.2,x=>x*x);cik_(b1,t,20.05,.18);cik_(b2,t,20.65,.18);if(t>=20.65)b1.style.opacity*=odak(t,20.65);
    im.style.filter=`grayscale(${.9*s}) brightness(${1-.12*s})`;tu.style.transform=`scale(${mx(1.22,1,z)}) rotate(${mx(-14,-3,z)}deg)`;G(tu,p(t,20.45,.1,yum));});})();
/* 7: "+" menüsü → çağrı kartı */
(()=>{const w=pencere(kat(M67+.12,23.3),1040),m1=bal(w,'us','San Sebastian'),m2=bal(w,'bot','Bu ürün şu an tükendi.');
  const mn=el(w.e,'',[['bell','Garson Çağır'],['receipt','Hesap İste']].map(([i,s])=>`<div style="display:flex;align-items:center;gap:32px;height:150px;padding:0 40px;border-radius:30px;white-space:nowrap"><i style="width:72px;height:72px">${IK[i]}</i>${s}</div>`).join(''),
    'position:absolute;left:30px;bottom:166px;width:660px;padding:14px;background:#fff;border:3px solid #dcd9cf;border-radius:44px;box-shadow:0 30px 60px #04140e40;font-size:60px;line-height:72px;font-weight:800;letter-spacing:-1.6px;z-index:4'),[sec,oto]=mn.children;
  nesne(M67,23.5,w.e,t=>{m1.style.opacity=m2.style.opacity=.45;cik_(mn,t,22.55,.18);bas(sec,t,23.0);sec.style.background=t>=23.1?'#e4e1d4':'#fff';oto.style.opacity=odak(t,23.0);});
  const k=kat(23.45,M78),ic=el(k,'bd',`<div class="z">${IK.bell}</div><p>Bahçe 6</p><h3>Garson çağırıyor</h3>`),z=ic.querySelector('.z');
  nesne(23.4,M78+.2,ic,t=>{const v=cl((t-23.55)/.9);z.style.transform=`rotate(${v>0&&v<1?22*Math.sin(v*24)*(1-v):0}deg) scale(${1+.04*Math.sin(t*5)})`;});})();
/* 8: ekip devralır */
(()=>{const k=kat(M78+.12,M89),ic=el(k,'pl',`<h2 style="position:absolute;left:50px;top:34px;font-size:56px">Yazışma — Bahçe 6</h2>`,'width:870px;height:1040px');
  const w={ak:el(ic,'ak','','position:absolute;left:0;top:124px;width:870px;padding:26px 40px;display:flex;flex-direction:column;align-items:flex-start;gap:24px;border-top:3px solid #eceae2')};
  const sat=(kim,s,st)=>el(w.ak,'bl bot',`<span style="display:block;font-size:36px;line-height:46px;font-weight:800;letter-spacing:-.4px;${kim==='Personel'?'color:#C9A84C':'color:#4c5a53'}">${kim}</span>${s}`,'padding:18px 34px 24px;'+st);
  const l1=sat('Ziyaretçi','Pasta getirebilir miyiz?','background:#ccd2cf;font-size:50px;line-height:62px'),l2=sat('Asistan','Bu konuda emin olamadım.','background:#f1efe6;font-size:50px;line-height:62px'),l3=sat('Personel','Evet, dolapta saklarız.','background:#173226;color:#fff;font-size:62px;line-height:78px;font-weight:700;letter-spacing:-2.2px;border-radius:46px 46px 46px 14px');
  const ku=el(ic,'',`<span></span>`,'position:absolute;left:40px;right:40px;bottom:168px;height:120px;border:4px solid #cfccc1;border-radius:28px;font-size:50px;line-height:108px;font-weight:600;letter-spacing:-1.2px;padding:0 30px;white-space:nowrap'),g=ku.firstChild,gb=el(ic,'','Gönder','position:absolute;right:40px;bottom:36px;height:106px;padding:0 60px;border-radius:28px;background:#173226;color:#fff;font-size:48px;line-height:100px;font-weight:800');
  const ME='Evet, dolapta saklarız.',Y=25.75,GN=26.3;
  nesne(M78,M89+.2,ic,t=>{cik_(l1,t,25.1,.18);cik_(l2,t,25.35,.18);const n=cl(Math.floor((t-Y)/.0174)+1,0,ME.length),yol=t>=GN+.05;
    yaz_(g,yol||!n?'Müşteriye yazın…':ME.slice(0,n));g.style.color=yol||!n?'#5d6a63':'';ku.style.borderColor=t>Y-.1&&!yol?'#C9A84C':'#cfccc1';
    bas(gb,t,GN-.1);gb.style.background=t>=GN-.02&&t<GN+.3?'#C9A84C':'#173226';cik_(l3,t,GN+.08,.18);
    if(t>=Y){l1.style.opacity*=odak(t,Y);l2.style.opacity*=odak(t,Y);}});})();
/* 9: panel; önce ve en büyük Cevaplanamayan Sorular */
const PK=[['Cevaplanamayan Sorular',`<div class="st">Otopark var mı?<s>7 kez</s></div><div class="st">Canlı müzik ne zaman?<s>4 kez</s></div>`],
  ['Sohbet Geçmişi',`<div class="st iki"><b>Bahçe 6</b>Vegan ana yemek?</div><div class="st iki"><b>Masa 2</b>Kaça kadar açık?</div>`],
  ['Öneri Raporu',`<div class="st iki" style="height:auto;padding-top:30px;gap:30px"><i style="width:210px;height:210px;border-radius:28px;overflow:hidden;flex:none"><img src="varlik/foto/ev-yapimi-limonata.jpg" style="width:100%;height:100%;display:block;object-fit:cover"></i><div style="line-height:72px"><b>Limonata</b><br>Gösterildi <b>46</b><br>Sepete <b>19</b></div></div>`]];
const pl=(u,[b,h])=>{const ic=el(u,'pl pk',`<h2>${b}</h2><div>${h}</div>`);return[ic,ic.children[0],ic.children[1]];};
const panelCiz=(t,i,[ic,h2,d])=>{const v=acik(t)[i],g=t<M89+.45?1:v;h2.style.opacity=mx(.5,1,v);d.style.opacity=cl((g-.6)/.4);};
(()=>{const k=kat(M89+.18,M9A),x=pl(k,PK[0]);nesne(M89,M9A+.2,x[0],t=>panelCiz(t,0,x));})();
[1,2].forEach(i=>{const k=kutu('','z-index:2'),x=pl(k,PK[i]);
  nesne(M89+.3,M9A+.3,k,t=>{B(k,yig(Math.min(t,M9A))[i],yuz(t));G(k,p(t,M89+.3,.15,yum)*(1-p(t,M9A+.1,.15,yum)));x[0].style.opacity=p(t,M89+.42,.12,yum)*(1-p(t,M9A,.1,yum));panelCiz(Math.min(t,M9A),i,x);});});
const ornek=kutu('<span>Örnek veri</span>','width:870px;text-align:center','k not');nesne(M89+.4,M9A+.12,ornek,t=>{T(ornek,{x:105,y:1432});G(ornek,p(t,M89+.4,.15,yum)*(1-p(t,M9A,.12,yum)));});
/* 10: ad ve renk */
(()=>{const k=kat(M9A+.15,MAB),w=pencere(k,1040),b1=bal(w,'bot','<b>Merhaba!</b><br>Size nasıl yardımcı<br>olabilirim?','font-size:64px;line-height:82px;letter-spacing:-2px');
  const sk=[['food','Bugünün şef önerisi nedir?'],['list','Menüde ne var?']].map(([i,s])=>el(w.ak,'uk',`<i style="width:82px;height:82px;border-radius:50%;padding:18px;background:var(--ana);color:var(--ust);flex:none">${IK[i]}</i><span style="font-size:46px;font-weight:700;letter-spacing:-1.5px;white-space:nowrap">${s}</span>`,'gap:24px;padding:24px 26px'));
  w.ic.innerHTML=`<i>${IK.glint}</i><i>${IK.chef}</i>`;const [i1,i2]=w.ic.children;
  const YESIL=[23,50,38],ALTIN=[201,168,76],RT=33.4,AD=32.7;
  nesne(M9A,MAB+.2,w.e,t=>{yaz_(w.ad,t<AD+.12?'Asistan':'Defne');w.ad.style.opacity=t<AD+.12?1-p(t,AD,.12,yum):p(t,AD+.12,.12,yum);const j=p(t,AD,.3,yum);i1.style.opacity=1-j;i2.style.opacity=j;
    w.ad.style.display='inline-block';w.ad.style.transformOrigin='0 50%';w.ad.style.transform=`scale(${1+.35*tep(t,AD+.12,.7)})`;
    const x=p(t,RT,.34,yum),R=YESIL.map((v,l)=>mx(v,ALTIN[l],x)),ko=(.2126*R[0]+.7152*R[1]+.0722*R[2])/255>.55;w.e.style.setProperty('--ana',`rgb(${R.map(Math.round)})`);w.e.style.setProperty('--ust',ko?'#1a1a1a':'#ffffff');
    cik_(b1,t,M9A+.3,.2);sk.forEach((s,n)=>{cik_(s,t,M9A+.4+n*.1,.2);if(t>=AD)s.style.opacity*=odak(t,AD,.6);});if(t>=AD)b1.style.opacity*=odak(t,AD,.6);});})();
/* kapanış */
const cta=el(kat(MAB+.3,99),'cta','DM\'den DEMO yazın');
const satir=(cls,html,y,a,f)=>{const e=kutu(html,'width:800px;text-align:center',cls);nesne(a,99,e,t=>{const g=p(t,a,.3);T(e,{x:140,y:y+24*(1-g)+(f?f(t):0)});G(e,p(t,a,.2,yum));});return e;};
satir('k lg0','<img src="varlik/logo-white.svg" style="display:block;width:640px;margin:auto">',540,MAB+.12,t=>7*Math.sin((t-MAB)*2.4));
satir('k ad0','AI Menü Asistanı',850,MAB+.42);
satir('k alt0','Kendi menünüzle gösterelim',1262,36.2);
satir('k not','<span>Plus pakette</span>',1380,36.4);

/* ── kamera ── */
window.SURE=SURE;window.seek=t=>{motif(t,0,0);an.forEach(f=>f(t));};   /* kamera durur; yalnız zemin kareleri yavaşça akar */
Promise.all([...[500,600,700,800].flatMap(w=>[document.fonts.load(w+' 80px Manrope','aş₺ğİ'),document.fonts.load(w+' 40px Manrope','abç')]),...[...document.images].map(i=>i.decode())]).then(()=>{seek(0);window.ready=true;
  if(!location.search.includes('render')){const s=Math.min(innerWidth/W,innerHeight/H),g=document.getElementById('stage');g.style.transform=`scale(${s})`;g.style.transformOrigin='0 0';const b=performance.now();(function d(){seek((performance.now()-b)/1000%SURE);requestAnimationFrame(d);})();}}).catch(e=>{window.hata=String(e);console.error(e);});
