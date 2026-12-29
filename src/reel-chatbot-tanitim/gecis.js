/* Deneme katmanı: 20 geçiş. Yalnız ?g ile açılır; asıl reel değişmez. sahne.js'in seek'ini sarar, her karede her değeri yeniden yazar (durumsuz). */
if(/[?&]g\b/.test(location.search))(()=>{
const $=(s,k=document)=>k.querySelector(s), $$=(s,k=document)=>[...k.querySelectorAll(s)], stage=$('#stage');
const pn=$$('#dunya .pn'),[a,b,c,,son]=pn, ana=a.parentElement;
const ek=(ust,st,html='')=>el(ust,'',html,'position:absolute;'+st);
const ust=ek(stage,'left:0;top:0;width:1080px;height:1920px;pointer-events:none');
const ar=(t,x,y,g=.12)=>ara(t,x,y,g,g);
/* 2 rakam girişi: 210 ₺ */
const fy=$('.uk .p',a);fy.innerHTML=[...'210'].map(d=>`<span style="display:inline-block;height:96px;overflow:hidden;vertical-align:top"><span style="display:block">${[...Array(20)].map((_,i)=>`<span style="display:block;height:96px">${i%10}</span>`).join('')}</span></span>`).join('')+' ₺';
const rulo=[...fy.children].map(e=>e.firstChild);
/* 3 yazı değişimi: "dilinde." */
const tit=$$('#basliklar .b'),dil=$$('u',tit[3])[1];
dil.style.cssText='position:relative';dil.innerHTML=['dilinde.','language.'].map((w,i)=>`<span style="display:block;margin:0;padding:0;overflow:visible;white-space:nowrap${i?';position:absolute;left:0;top:0':''}">${w}</span>`).join('');
[...tit[3].children].forEach(e=>e.style.verticalAlign='top');
/* 4 konfeti */
const rs=rast(5),kf=[...Array(70)].map((_,i)=>({e:ek(ust,`width:${14+rs()*14}px;height:${10+rs()*8}px;border-radius:4px;background:${['#C9A84C','#D63B3B','#F4F1E8','#2f7a5a'][i%4]}`),a:-Math.PI*(.08+rs()*.84),v:700+rs()*900,d:rs()*720-360}));
/* 5 sıvı menü: + düğmesinden iki damla ayrılır (garson, hesap) */
ust.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute"><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="22"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -10"/></filter></svg>');
const goo=ek(b,'left:0;top:0;width:870px;height:1040px;filter:url(#goo);z-index:4'),yuv=(k,st,html='')=>ek(k,`width:112px;height:112px;border-radius:50%;${st}`,html),dm=[0,1,2].map(()=>yuv(goo,'background:#173226')),arti=yuv(b,'padding:30px;color:#F4F1E8;z-index:5',IK.plus),dik=['bell','receipt'].map(n=>yuv(b,'padding:30px;color:#C9A84C;z-index:5',IK[n]));
/* 6 simge değişimi: gönder → onay */
const gs=$('.cp .s',c);gs.innerHTML=`<i style="position:absolute;inset:18px">${IK.gonder}</i><i style="position:absolute;inset:18px">${IK.tik}</i>`;const [g1,g2]=gs.children;
/* 7 onay işareti çizilir */
const cz_=$$('.bl span i svg path, .bl span i svg polyline',c);cz_.forEach(e=>e.setAttribute('pathLength','1'));
/* 8 profil dalgası */
const ic=$('.ic',c),dal=[0,1,2].map(()=>ek(ic,'inset:0;border-radius:50%;border:5px solid #C9A84C'));
/* 9 kart yelpazesi */
const pl=$$('.vb').map(v=>v.closest('.k'));
/* 10 hata titremesi */
const tk=$('.tu').closest('.k');
/* 11 dağılan yazı: "Tükendi." */
const tu=$$('u',tit[6])[0];tu.innerHTML=[...tu.textContent].map(h=>`<span style="display:inline-block;margin:0;padding:0;overflow:visible">${h}</span>`).join('');
const hrf=[...tu.children],rh=rast(9),yn=hrf.map(()=>({x:rh()*700-250,y:rh()*500-200,r:rh()*240-120}));
/* 12 iskelet yükleme */
const cak=$('.ak',c),urn=$$('.uk',c),isk=urn.map(()=>ek(cak,'border-radius:42px;border:3px solid #dcd9cf',''));
isk.forEach(e=>e.innerHTML=[['left:22px;top:22px;width:196px;height:196px'],['left:250px;top:30px;width:420px;height:44px'],['left:250px;top:96px;width:180px;height:56px'],['left:250px;top:170px;width:480px;height:52px']].map(([s])=>`<i style="position:absolute;border-radius:20px;${s}"></i>`).join(''));
/* 13 yazı açılışı · 19 açılan ok */
const kapAd=$$('#dunya .k').find(e=>e.textContent==='AI Menü Asistanı'),dg=$$('#dunya div').find(e=>e.textContent==='Bize mesaj atın'&&!e.children.length);
const ok=el(dg,'','→','display:inline-block;overflow:hidden;vertical-align:bottom;white-space:nowrap');
/* 14 parlayan yazı */
const pu=$$('u',tit[1]);
/* 15 canlı parıltı */
const yz=$$('#dunya .pl h2').find(e=>e.textContent.startsWith('Yazışma')).closest('.k');
/* 16 düğmeden menü: modüldeki + menüsü (Garson Çağır / Hesap İste) */
const art=$('.cp .ar',a),mn=ek(a,'left:30px;bottom:160px;width:500px;padding:16px;border-radius:44px;background:#fff;box-shadow:0 30px 60px #0000004d;z-index:6;transform-origin:8% 100%',[['bell','Garson Çağır'],['receipt','Hesap İste']].map(([i,s])=>`<div style="display:flex;align-items:center;gap:24px;padding:18px;font-size:48px;font-weight:700"><i style="width:80px;height:80px;border-radius:50%;background:#173226;color:#C9A84C;padding:18px;flex:none">${IK[i]}</i>${s}</div>`).join(''));
/* 17 bildirim */
const roz=$$('.bd .z').map((z,i)=>{z.style.position='relative';z.style.overflow='visible';return ek(z,'right:-8px;top:-8px;width:72px;height:72px;border-radius:50%;background:#D63B3B;color:#fff;font-size:42px;font-weight:800;line-height:70px;text-align:center','1');});
/* 18 beğeni */
const KALP='<svg viewBox="0 0 24 24" width="100%" height="100%" fill="#D63B3B"><path d="M12 21s-8-5.200-8-11.200A4.600 4.600 0 0 1 12 6.600a4.600 4.600 0 0 1 8 3.200C20 15.800 12 21 12 21z"/></svg>';
const kp=ek(ust,'left:470px;top:1290px;width:140px;height:140px',KALP),kk=[...Array(8)].map(()=>ek(ust,'left:520px;top:1340px;width:40px;height:40px',KALP));
/* 20 kutu işareti */
const kt=$$('.oz .r > i',c).map(i=>{i.style.position='relative';return ek(i,'inset:0;display:grid;place-items:center;background:#173226e6;color:#C9A84C;padding:14px',IK.tik);});
kt.forEach(k=>$$('path,polyline',k).forEach(e=>e.setAttribute('pathLength','1')));
const ciz=(els,q)=>els.forEach(e=>{e.style.strokeDasharray='1';e.style.strokeDashoffset=1-q;});

const asil=window.seek;window.seek=t=>{asil(t);
  /* 1 3D eğilme */
  const eg=tep(t,6.9,1.3);if(eg)ana.style.transform+=` rotateY(${22*Math.sin((t-6.9)/1.3*Math.PI*2)*eg}deg) rotateX(${10*eg}deg)`;
  rulo.forEach((e,i)=>e.style.transform=`translateY(${-96*mx(0,10+[2,1,0][i],p(t,6.9+i*.12,.8,io3))}px)`);
  const d1=p(t,11.7,.35,io3),d2=p(t,12.7,.35,io3),dv=d1-d2,[s1,s2]=dil.children;s1.style.transform=`translateY(${-110*dv}%)`;s2.style.transform=`translateY(${110*(1-dv)}%)`;s1.style.opacity=1-dv;dil.parentElement.style.clipPath=dv?'inset(0 -400px 0 0)':'';dil.parentElement.style.overflow=dv?'visible':'';s2.style.opacity=dv;
  const kon=t-18.9,m=$('.bl span i',c).getBoundingClientRect();kf.forEach(q=>{const on=kon>0&&kon<.75;q.e.style.display=on?'':'none';if(on)T(q.e,{x:m.left+m.width/2+Math.cos(q.a)*q.v*kon*.8,y:m.top+Math.sin(q.a)*q.v*kon+1300*kon*kon,rz:q.d*kon*2}),q.e.style.opacity=1-p(t,19.4,.25,yum);});
  const sv=ar(t,12.25,13.2);goo.style.display=sv?'':'none';goo.style.opacity=sv;const ax=$('.cp .ar',b),x0=ax.offsetLeft+ax.parentElement.offsetLeft-26,y0=ax.offsetTop+ax.parentElement.offsetTop-26;
  [dm[0],dm[1],dm[2]].forEach((e,i)=>{const q=i?p(t,12.3+(i-1)*.14,.6,io3)*(1-p(t,13.0,.3,io3)):0;e.style.left=x0+(i?(i-1)*150:0)+'px';e.style.top=y0-190*q+'px';if(!i){arti.style.left=e.style.left;arti.style.top=e.style.top;arti.style.opacity=sv;arti.style.visibility=sv?'visible':'hidden';}if(i){const d=dik[i-1];d.style.left=e.style.left;d.style.top=e.style.top;d.style.opacity=cl((q-.6)/.4);d.style.visibility=q>.6?'visible':'hidden';}});
  const s=p(t,18.34,.3,io3)-p(t,19.3,.3,io3);g1.style.transform=`rotate(${90*s}deg) scale(${1-s})`;g2.style.transform=`rotate(${-90*(1-s)}deg) scale(${s})`;
  ciz(cz_,p(t,18.95,.45,io3));
  dal.forEach((e,i)=>{const w=cl((t-13.9-i*.3)/.9),x=cl((t-15.1-i*.3)/.9),v=w>0&&w<1?w:x>0&&x<1?x:0;e.style.transform=`scale(${1+1.2*v})`;e.style.opacity=v?1-v:0;});
  pl.forEach((k,i)=>{const q=1-p(t,28.15,.9,io3);if(t>28&&t<29.1&&q)k.style.transform+=` translate(${(i-1)*70*q}px,${(1-i)*330*q}px) rotate(${(i-1)*14*q}deg)`;});
  const h=t>20.62&&t<21.3?(1-(t-20.62)/.68):0;if(h){const dx=Math.sin((t-20.62)*55)*34*h;tk.style.transform+=` translateX(${dx}px)`;}
  const dg_=p(t,21.95,.65,io3);if(dg_>0){tu.style.transform='';}tu.parentElement.style.overflow=dg_>0?'visible':'';hrf.forEach((e,i)=>{e.style.transform=dg_?`translate(${yn[i].x*dg_}px,${yn[i].y*dg_}px) rotate(${yn[i].r*dg_}deg)`:'';e.style.opacity=1-p(t,22.2,.42,yum);});
  isk.forEach((e,i)=>{const u=urn[i],z=[14.16,14.86][i],v=p(t,13.6+i*.15,.2,yum)*(1-p(t,z,.22,yum));e.style.cssText+=`;left:${u.offsetLeft}px;top:${u.offsetTop}px;width:${u.offsetWidth}px;height:${u.offsetHeight||246}px;opacity:${v};visibility:${v>.002?'visible':'hidden'}`;
    $$('i',e).forEach(x=>x.style.background=`linear-gradient(100deg,#e3e0d6 30%,#fbfaf7 50%,#e3e0d6 70%) ${-(t*620%900)}px 0/900px 100%`);});
  const yzA=p(t,36.0,.8,io3);kapAd.style.clipPath=`inset(-20% ${100*(1-yzA)}% -20% 0)`;kapAd.style.filter=yzA<1?`blur(${14*(1-yzA)}px)`:'';
  const pr=cl((t-3.1)/1.5);pu.forEach(e=>{const on=pr>0&&pr<1;e.style.background=on?`linear-gradient(105deg,#F4F1E8 40%,#C9A84C 50%,#F4F1E8 60%) ${mx(900,-900,pr)-e.parentElement.offsetLeft}px 0/900px 100%`:'';e.style.webkitBackgroundClip=on?'text':'';e.style.color=on?'transparent':'';});
  const cp=ar(t,25.3,27.9,.3),nb=.6+.4*Math.sin(t*7);yz.style.boxShadow=cp?`0 0 0 ${8*cp}px #C9A84C,0 0 ${90*cp*nb}px ${28*cp*nb}px #C9A84Cb0`:'';
  const ac=yay(t,9.5,.5)*(1-p(t,10.15,.18,yum));mn.style.transform=`scale(${Math.max(.001,ac)})`;mn.style.visibility=ac>.01?'visible':'hidden';art.style.transform=`rotate(${45*cl(ac)}deg)`;
  roz.forEach((r,i)=>{const q=yay(t,CAG[i],.6);r.style.transform=`scale(${Math.max(.001,q)})`;});
  const bk=yay(t,38.7,.7);kp.style.transform=`scale(${Math.max(.001,bk)*(1+.2*tep(t,39.4,.4))})`;kp.style.visibility=bk>.01?'visible':'hidden';const pt=cl((t-38.8)/.7);kk.forEach((e,i)=>{const g=i*Math.PI/4;e.style.visibility=pt>0&&pt<1?'visible':'hidden';e.style.transform=`translate(${Math.cos(g)*220*cik(pt)}px,${Math.sin(g)*180*cik(pt)}px) scale(${1-pt})`;});
  const okq=p(t,37.0,.5,io3);ok.style.width=95*okq+'px';ok.style.marginLeft=20*okq+'px';ok.style.opacity=okq;if(t>36)dg.style.transform+=` scale(${1-.12*okq})`;
  kt.forEach((k,i)=>{const z=16.95+i*.3,q=yay(t,z,.45);k.style.transform=`scale(${Math.max(.001,q)})`;k.style.visibility=q>.01?'visible':'hidden';ciz($$('path,polyline',k),p(t,z+.1,.3,io3));});
};window.seek(0);})();
