/* seek(t): karenin tamamı zamandan hesaplanır, durum tutulmaz. */
const W=1080,H=1920,FPS=30;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mx=(a,b,x)=>a+(b-a)*x;
const yum=x=>x*x*(3-2*x), cik=x=>1-Math.pow(1-x,4), io=x=>x<.5?8*x*x*x*x:1-Math.pow(-2*x+2,4)/2;
const p=(t,a,d,e=cik)=>e(cl((t-a)/d));
const yay=(t,a,d=.62)=>{const x=cl((t-a)/d);return x<=0?0:x>=1?1:1-Math.exp(-6.2*x)*Math.cos(9.2*x)*(1-x*x*x);};   /* tek küçük taşmalı oturma */
const el=(ust,cls,html='',st='',tag='div')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;e.style.cssText=st;ust.appendChild(e);return e;};
const T=(e,o)=>{const{x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1}=o;e.style.transform=`translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`;};
const G=(e,v)=>{e.style.opacity=v;e.style.visibility=v<=.002?'hidden':'visible';};
const ik=(k,b)=>`<svg class="i" width="${b}" height="${b}" viewBox="0 0 20 20"><path d="${IK[k]}"/></svg>`;
const say=(n)=>Math.round(n).toLocaleString('tr-TR');
const dunya=document.getElementById('dunya'), basliklar=document.getElementById('basliklar');

/* ── zemin: karekod modüllerinden iki derinlik ── */
const rast=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const motif=(()=>{const c=document.getElementById('motif').getContext('2d'), r=rast(77);
  const m=[...Array(64)].map(()=>({x:r()*1240-80,y:r()*2300-190,b:r()>.72?46:26,d:.25+r()*.75,o:.018+r()*.04}));
  return t=>{c.clearRect(0,0,W,H);m.forEach(q=>{const y=((q.y-t*13*q.d+190)%2300+2300)%2300-190, x=q.x+Math.sin(t*.22+q.y)*16*q.d;c.fillStyle=`rgba(244,241,232,${q.o})`;c.beginPath();c.roundRect(x,y,q.b,q.b,q.b*.2);c.fill();});};})();

/* ── başlıklar ── */
const baslik=(no,l1,l2,a,b,orta)=>{const e=el(basliklar,'b'+(orta?' orta':''),(no?`<b>${no}</b>`:'')+`<p><span><u>${l1}</u></span><span><u>${l2}</u></span></p>`);
  const n=e.querySelector('b'), u=[...e.querySelectorAll('u')];
  return t=>{const on=t>=a&&t<b;e.style.visibility=on?'visible':'hidden';if(!on)return;const c=p(t,b-.26,.26,yum);
    if(n){const g=a<=0?1:yay(t,a,.6);n.style.transform=`translateY(${-60*c}px) scale(${mx(.4,1,g)}) rotate(${mx(-9,0,g)}deg)`;n.style.opacity=Math.min(1,g*1.6)*(1-c);}
    u.forEach((q,i)=>{const g=a<=0?1:p(t,a+.06+i*.09,.5);q.style.transform=`translateY(${mx(104,0,g)-104*c}%)`;});};};
const basl=[baslik(0,'Menünüz','<em>neler biliyor?</em>',-1,Z.s0.s-.02,1),baslik(1,'Bugün kaç kişi','baktı?',Z.s1.b-.12,Z.s1.s),baslik(3,'Aradı,','bulamadı',Z.s3.b-.12,Z.s3.s),baslik(6,'Kazandıran,','eriten',Z.s6.b-.12,Z.s6.s)];

/* ── telefon (kalınlığı olan gövde) ── */
const telefon=(ust,w,h,r,bz)=>{const k=el(ust,'g','',`width:${w}px;height:${h}px;transform-origin:50% 50%`);
  for(let i=15;i>=0;i--)el(k,'tl','',`--r:${r}px;background:${i===0?'#141513':i<3?'#8d8a7c':i<13?'#3a3b37':'#77756a'};transform:translateZ(${-i*2.6}px)${i===15?';box-shadow:0 70px 120px #020c08a8':''}`);
  const e=el(k,'ekran','',`left:${bz}px;top:${bz}px;width:${w-2*bz}px;height:${h-2*bz}px;border-radius:${r-bz}px;transform:translateZ(.6px)`);
  el(k,'tl','',`--r:${r}px;box-shadow:inset 0 0 0 3px #8d8a7c80;transform:translateZ(.9px)`);
  const cam=el(e,'','','position:absolute;inset:0;z-index:9;background:linear-gradient(115deg,#ffffff1f 0,#ffffff08 24%,#fff0 40%)');
  return{k,e,cam};};

/* ═════ 0 ═════ */
const s0=(()=>{const g=el(dunya,'g'), on3=el(g,'','','position:absolute;left:0;top:0;width:1080px;height:1920px;perspective:2400px;perspective-origin:540px 900px'), ph=telefon(on3,500,1052,74,13), ek=474/390;   /* telefon ayrı 3B bağlamda: düzlemi kartların gölgesini bölmesin */
  const mn=el(ph.e,'','',`position:absolute;left:0;top:0;width:474px;height:${1500*ek}px;background:url(varlik/menu.jpg) 0 0/474px auto`);
  const ust=el(ph.e,'','',`position:absolute;left:0;top:0;width:474px;height:${70.6*ek}px;background:url(varlik/menu.jpg) 0 0/474px auto`);
  const pl=el(g,'k','','width:640px;height:960px;border-radius:44px;background:var(--krem);box-shadow:0 60px 120px #020c08a0');
  const k1=el(g,'k kart kpi',`<div class="et" style="white-space:nowrap;letter-spacing:-.5px">Menü Görüntüleme</div><div style="display:flex;align-items:center;gap:20px;margin-top:6px"><span class="dg" style="font-size:112px;line-height:120px">576</span><span class="ar" style="font-size:38px;line-height:48px;padding:4px 18px 6px">+16%</span></div>`,'width:416px;height:236px');
  const mxs=72, k2=el(g,'k kart',`<div class="et" style="padding:26px 34px 0">Saatlik</div><div style="position:absolute;left:34px;right:34px;bottom:0;height:190px">${[0,1,2,3].map(i=>`<i class="kl" style="top:${i*47}px"></i>`).join('')}${SAAT.map((v,i)=>`<i class="cb" style="left:${i*21.6}px;width:14px;height:${v/mxs*178}px"></i>`).join('')}</div>`,'width:416px;height:290px;overflow:hidden');
  const k3=el(g,'k kart kpi',`<div class="et">Genel Ortalama</div><div style="display:flex;align-items:center;gap:16px;margin-top:6px"><span class="dg" style="font-size:112px;line-height:120px">4,6</span><span style="color:#C9A84C">${ik('star',76)}</span></div>`,'width:416px;height:236px;border-bottom-color:#8b5cf6');
  const cb=[...k2.querySelectorAll('.cb')];
  g.appendChild(on3);
  return t=>{const on=t<Z.s0.s;g.style.display=on?'':'none';if(!on)return;
    const a=p(t,3.55,1.5,io), b=p(t,6.72,1.2,io), sal=Math.sin(t*.9);
    T(ph.k,{s:mx(1.06,mx(.95,.84,b),a),x:mx(290,mx(190,52,b),a),y:mx(506,444,b)+sal*7,z:mx(60,40,a),ry:mx(mx(-20,4,p(t,0,3.4,yum)),mx(18,31,b),a)+sal*1.4,rx:mx(5,2,a),rz:mx(-1.5,0,a)});
    const kay=mx(0,-250*ek,p(t,1.0,1.7,io))+mx(0,-160*ek,p(t,4.6,1.5,io));mn.style.transform=`translateY(${kay}px)`;
    const ry=mx(6,-9,b)+sal*1.1;
    const q=(i)=>p(t,3.7+i*.13,1.1,cik)*.45+p(t,6.8+i*.14,.95,cik)*.55;
    T(pl,{x:mx(230,372,q(0)),y:486,z:mx(-330,-230,q(0)),ry,rx:2});G(pl,p(t,3.6,.35,yum));
    [[k1,520,-90],[k2,792,-120],[k3,1118,-60]].forEach(([k,y,z],i)=>{const v=q(i+1);T(k,{x:mx(250,522,v),y:y+Math.sin(t*1.1+i*1.7)*5,z:mx(-310,z,v),ry:ry+mx(16,0,v),rx:2});G(k,p(t,3.7+i*.13,.3,yum));});
    cb.forEach((c,i)=>{c.style.transform=`scaleY(${p(t,7.1+i*.035,.6)*.999+.001})`;});};})();

/* ═════ 1 ═════ */
const s1=(()=>{const g=el(dunya,'g','','width:1080px;height:1920px;transform-origin:540px 960px');
  const a=el(g,'k kart kpi',`<div style="display:flex;align-items:center;gap:16px"><span style="color:#3f4a48">${ik('visibility',46)}</span><span class="et" style="font-size:38px">Menü Görüntüleme</span><span class="gun" style="margin-left:auto">Bugün</span></div><div style="display:flex;align-items:center;gap:30px;margin-top:4px"><span class="dg n" style="font-size:152px;line-height:152px">576</span><span class="ar" style="font-size:52px;line-height:62px;padding:8px 28px 10px">+16%</span></div>`,'left:104px;top:446px;width:872px;height:268px');
  const kc=[['Ürün<br>Tıklama',381,'+18%','#10b981'],['Tekil<br>Ziyaretçi',214,'+14%','#3b82f6'],['Aktif<br>Masa',15,'','#8b5cf6']].map((k,i)=>el(g,'k kart kpi',`<div class="et">${k[0]}</div><div class="dg n" style="font-size:80px;line-height:86px;margin-top:2px" data-v="${k[1]}">${k[1]}</div>${k[2]?`<span class="ar" style="font-size:36px;line-height:42px;padding:2px 16px 4px;margin-left:-4px">${k[2]}</span>`:''}`,`left:${104+i*298}px;top:738px;width:276px;height:282px;padding:22px 34px;border-bottom-color:${k[3]}`));
  const gw=752, ad=gw/16, gh=268, gr=el(g,'k kart',`<div style="display:flex;padding:24px 54px 0"><span class="et">Saatlik</span></div><div class="al" style="position:absolute;left:58px;top:92px;width:${gw}px;height:${gh}px">${[0,1,2,3,4].map(i=>`<i class="kl" style="top:${i*gh/4}px"></i>`).join('')}${SAAT.map((v,i)=>`<i class="cb" style="left:${i*ad+7}px;width:33px;height:${v/72*(gh-14)}px"></i>`).join('')}</div>${[0,4,8,12].map(i=>`<span class="sa" style="left:${58+i*ad+23.5-70}px;top:${gh+100}px${i===0?';margin-left:12px':''}">${String(i+8).padStart(2,'0')}:00</span>`).join('')}`,'left:104px;top:1044px;width:872px;height:430px');
  const cb=[...gr.querySelectorAll('.cb')], sa=[...gr.querySelectorAll('.sa')];
  const hp=el(g,'k hap','En yoğun saat 20:00','left:376px;top:1066px;font-size:46px;line-height:56px;padding:12px 34px 16px');
  const na=a.querySelector('.n'), nk=kc.map(k=>k.querySelector('.n'));
  return t=>{const S=Z.s1,on=t>=S.b-.3&&t<S.s+.2;g.style.display=on?'':'none';if(!on)return;
    const v=p(t,13.55,.8,io), sal=Math.sin(t*.8);
    T(g,{rx:mx(3.5,5.5,v),ry:-5+sal*1.6,x:6,y:mx(0,-6,v)});
    const ga=yay(t,9.86,.7);T(a,{z:mx(-500,mx(70,0,v),ga),ry:mx(38,0,ga),y:mx(120,0,ga)});G(a,p(t,9.86,.22,yum));
    na.textContent=say(576*p(t,10.35,1.75));
    kc.forEach((k,i)=>{const q=yay(t,10.75+i*.14,.7);T(k,{y:mx(180,0,q),z:mx(-260,mx(20+i*22,-10,v),q),rx:mx(-46,0,q)});G(k,p(t,10.75+i*.14,.2,yum));nk[i].textContent=say(+nk[i].dataset.v*p(t,11.0+i*.14,1.2));});
    const gg=p(t,11.7,.75);T(gr,{y:mx(260,0,gg),z:mx(-200,mx(0,64,v),gg),rx:mx(34,0,gg)});G(gr,p(t,11.7,.25,yum));
    const w=p(t,13.7,.4,yum);
    cb.forEach((c,i)=>{const b=p(t,12.35+i*.062,.55);c.style.transform=`scaleY(${b*.999+.001})`;c.style.filter=i===12?`saturate(${mx(1,1.25,w)})`:'';c.style.opacity=i===12?1:mx(1,.42,w);if(i===12)c.style.boxShadow=`0 0 0 ${5*w}px #0D2B22`;});
    sa[3].style.color=w>.5?'#0D2B22':'';sa[3].style.fontWeight=w>.5?800:700;
    const h=yay(t,13.85,.55);T(hp,{z:110,y:mx(40,0,h),s:mx(.5,1,h)});G(hp,p(t,13.85,.14,yum));hp.style.transformOrigin='86% 100%';};})();

/* ═════ 3 ═════ */
const s3=(()=>{const g=el(dunya,'g','','width:1080px;height:1920px;transform-origin:540px 960px');
  const ek=856/390, ph=telefon(g,890,1500,92,17);
  const js=(y,h,ky)=>`position:absolute;left:0;top:${y*ek}px;width:856px;height:${h*ek}px;background:url(varlik/menu.jpg) 0 ${-ky*ek}px/856px auto`;
  el(ph.e,'','',js(0,70.6,0));                                                  /* gerçek üst bar */
  const ur=el(ph.e,'','',js(132,900,266));                                      /* gerçek liste */
  const bos=el(ph.e,'',`<p style="font-size:46px;line-height:56px;font-weight:700;letter-spacing:-1px;color:#f4f1e8">“vegan burger” menüde bulunamadı.</p>`,`position:absolute;left:0;top:${132*ek}px;width:856px;height:1700px;padding-top:44px;background:#0a0a0a;text-align:center`);
  el(ph.e,'','',js(71,61,203.5));
  const ku=el(ph.e,'',`<span style="position:absolute;left:34px;top:27px;color:#8d8d8d">${ik('search',46)}</span><span class="yz" style="position:absolute;left:96px;top:22px;font-size:44px;line-height:56px;font-weight:600;color:#f4f1e8;white-space:nowrap;letter-spacing:-.6px"></span><i class="im" style="position:absolute;top:24px;width:4px;height:52px;background:#C9A84C"></i>`,`position:absolute;left:${16*ek}px;top:${81.5*ek}px;width:${244.4*ek}px;height:${46*ek}px;border-radius:${16*ek}px;background:#1f1f1f;box-shadow:0 0 0 4px #C9A84C,0 0 34px #C9A84C55`);
  const yz=ku.querySelector('.yz'), im=ku.querySelector('.im'), YAZI='vegan burger';
  const olc=document.createElement('canvas').getContext('2d');
  const gn=s=>{olc.font='600 44px Manrope';return olc.measureText(s).width-.6*s.length;};
  const sn=el(g,'k','','left:-300px;top:1440px;width:1680px;height:900px;background:linear-gradient(180deg,#0d2b2200 0,#0d2b22f2 30%,#0d2b22 44%)');T(sn,{z:30});
  const li=el(g,'k kart',`<div class="pb">${ik('search',44)}Menüde Bulunamayan Aramalar</div>`,'left:104px;top:872px;width:872px;height:604px;overflow:hidden');
  const st=ARAMA.map((a,i)=>el(li,'st',`<span class="ad">${a[0]}</span><span class="cu"><i style="width:${a[1]/47*100}%"></i></span><span class="sy">${a[1]}</span>`,`top:${100+i*124}px;height:124px${i===3?';border:0':''}`));
  const vr=el(st[0],'','','position:absolute;inset:0;background:#C9A84C2e;border-left:12px solid #C9A84C');st[0].insertBefore(vr,st[0].firstChild);[...st[0].children].slice(1).forEach(c=>c.style.position='relative');
  const iz=el(g,'k','','width:10px;border-radius:9px;background:linear-gradient(180deg,#C9A84C00,#C9A84C)');
  const dk=el(g,'k hap','vegan burger','left:0;top:0;font-size:46px;line-height:56px;padding:12px 30px 16px');
  const s1n=st[0].querySelector('.sy'), s1b=st[0].querySelector('.cu i'), s1a=st[0].querySelector('.ad');
  return t=>{const S=Z.s3,on=t>=S.b-.3&&t<S.s+.2;g.style.display=on?'':'none';if(!on)return;
    const sal=Math.sin(t*.85), KOP=23.12, INIS=23.62;
    T(g,{rx:4,ry:4.5+sal*1.5});
    const gp=p(t,S.b-.2,.85);T(ph.k,{x:95,y:mx(1100,448,gp),z:mx(-300,-70,gp),rx:mx(-24,0,gp),ry:0});
    const n=cl(Math.floor((t-21.95)/.072)+1,0,YAZI.length), kopt=t>=KOP;
    yz.textContent=n?YAZI.slice(0,n):'Ürün ara…';yz.style.color=n?(kopt?'#f4f1e845':'#f4f1e8'):'#8d8d8d';
    im.style.left=98+(n?gn(YAZI.slice(0,n)):0)+'px';im.style.opacity=(t*2.2%1<.6||(n&&n<YAZI.length))?1:0;
    G(bos,p(t,22.86,.18,yum));
    const gl=p(t,21.75,.8);T(li,{y:mx(700,0,gl),z:mx(40,70,p(t,INIS,.5)),rx:mx(-30,0,gl),ry:0});G(li,p(t,21.75,.2,yum));
    st.forEach((s,i)=>{if(!i)return;const q=p(t,INIS-.22,.42,io);s.style.transform=`translateY(${mx(-124,0,q)}px)`;});
    const od=p(t,INIS,.22,yum);st[0].style.opacity=od;vr.style.opacity=mx(1,.75,p(t,INIS+.4,.8,yum));
    s1n.textContent=t<INIS+.12?46:47;s1n.style.transform=`scale(${1+.32*Math.max(0,Math.sin(Math.PI*cl((t-INIS-.12)/.36)))})`;s1n.style.display='inline-block';s1n.style.transformOrigin='100% 50%';
    s1b.style.transform=`scaleX(${p(t,INIS+.05,.5)*.999+.001})`;
    const d=cl((t-KOP)/(INIS-KOP)), y=mx(632,972,d*d), x=mx(204,112,yum(d));
    T(dk,{x,y,z:170,rz:-5*Math.sin(Math.PI*d),s:mx(1,1.02,d)});G(dk,t>=KOP&&t<INIS+.1?1-p(t,INIS,.1,yum):0);
    const zh=mx(0,y-632,cl(d*1.2));iz.style.height=Math.max(1,zh)+'px';T(iz,{x:x+170,y:y-zh,z:120});G(iz,t>=KOP&&t<INIS+.5?.85*(1-p(t,INIS,.45,yum)):0);};})();

/* ═════ 6 ═════ */
const s6=(()=>{const g=el(dunya,'g','','width:1080px;height:1920px;transform-origin:540px 960px');
  const BW=428,BH=472,X=[104,548],Y=[446,934], gel=[38.35,38.85,39.35,39.85,40.55];
  const kt=KUTU.map((k,i)=>el(g,'k kart mk',`<h4>${ik(k.ik,42)}${k.ad}</h4><div class="an">${k.an}</div>`,`--c:${k.c};left:${X[i%2]}px;top:${Y[i>>1]}px;width:${BW}px;height:${BH}px`));
  const kr=el(kt[3],'','','position:absolute;left:-2px;right:-2px;top:-9px;bottom:-2px;border:9px solid #D63B3B;border-radius:28px');
  const kb=el(kt[3],'','','position:absolute;left:0;right:0;top:0;height:172px;background:#D63B3B;z-index:0');kt[3].insertBefore(kb,kt[3].firstChild);kt[3].querySelector('h4').style.position='relative';kt[3].querySelector('.an').style.position='relative';kt[3].style.overflow='hidden';
  const ur=[];KUTU.forEach((k,i)=>k.u.forEach((u,j)=>{const tek=k.u.length===1, ad=tek?u[0].replace(/ (?=[^ ]+$)/,'<br>'):u[0];
    ur.push({i,j,e:el(g,'ur'+(tek?' tek':''),`<img src="varlik/foto/${u[2]}.jpg"><p>${ad}<q>${u[1]}</q></p>`,`left:${X[i%2]+34}px;top:${Y[i>>1]+(tek?236:190+j*134)}px;width:${BW-58}px`)});}));
  const ac=el(g,'acik','Satış adedi · Marj','top:1440px');
  return t=>{const S=Z.s6,on=t>=S.b-.3&&t<S.s+.2;g.style.display=on?'':'none';if(!on)return;
    const e=p(t,S.eriten-.1,.5,io), sal=Math.sin(t*.9);
    T(g,{x:6,rx:mx(9,3.5,p(t,S.b,2.4,yum)),ry:mx(-7,3,p(t,S.b,4,yum))+sal*.8,z:mx(-160,0,p(t,S.b,1.2))});
    kt.forEach((k,i)=>{const q=yay(t,37.62+i*.09,.62), zy=i===3;T(k,{z:mx(-420,zy?120*e:-70*e,q),ry:mx(i%2?-60:60,0,q),s:zy?1+.045*e:1,x:zy?-30*e:0,y:zy?-14*e:0});G(k,p(t,37.62+i*.09,.2,yum));if(!zy){const r=(a,b)=>Math.round(mx(a,b,e));k.style.backgroundColor=`rgb(${r(255,166)},${r(255,178)},${r(255,172)})`;k.style.borderTopColor=`color-mix(in srgb,var(--c),#173226 ${40*e}%)`;[...k.children].forEach(c=>c.style.opacity=1-.35*e);}});   /* kutu opak kalır, zemin deseni içinden görünmez */
    G(kr,e);kb.style.transform=`scaleY(${e})`;kb.style.transformOrigin='0 0';
    const kc=kt[3], h=kc.querySelector('h4'), an=kc.querySelector('.an'), beyaz=e>.5;h.style.color=beyaz?'#fff':'';an.style.color=beyaz?'#fff':'';h.querySelector('svg').style.color=beyaz?'#fff':'';
    ur.forEach((u,n)=>{const q=yay(t,gel[n],.6), zy=u.i===3, yon=[-1,1,-1,1,1][n];
      T(u.e,{x:mx(yon*150,zy?-27*e:0,q),y:mx(-760,zy?-14*e:0,q),z:mx(520,zy?150*e:12-70*e,q),rz:mx(yon*16,0,q),rx:mx(48,0,q),s:mx(1.3,1,q)*(zy?1+.045*e:1)});
      const ucus=1-cl((t-gel[n]-.3)/.3);u.e.style.boxShadow=ucus>0?`0 ${50*ucus}px ${80*ucus}px rgba(4,20,14,${.45*ucus})`:'none';G(u.e,p(t,gel[n],.12,yum));u.e.style.background=`rgba(255,255,255,${ucus})`;if(!zy)u.e.style.opacity=Math.min(+u.e.style.opacity,1-.4*e);});
    T(ac,{y:-28,z:125});G(ac,p(t,39.2,.4,yum));};})();

const SURE=69.4;
window.seek=t=>{motif(t);document.getElementById('isik').style.transform=`translate(${Math.sin(t*.3)*90}px,${Math.cos(t*.24)*60}px)`;basl.forEach(f=>f(t));s0(t);s1(t);s3(t);s6(t);};
Promise.all([document.fonts.load('800 80px Manrope','aş₺'),document.fonts.load('600 40px Manrope','ağ'),...[...document.images].map(i=>i.decode().catch(()=>{})),new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src='varlik/menu.jpg';})]).then(()=>{seek(0);window.ready=true;
  if(!location.search.includes('render')){const s=Math.min(innerWidth/W,innerHeight/H),g=document.getElementById('stage');g.style.transform=`scale(${s})`;g.style.transformOrigin='0 0';const b=performance.now();(function d(){seek((performance.now()-b)/1000%SURE);requestAnimationFrame(d);})();}});
