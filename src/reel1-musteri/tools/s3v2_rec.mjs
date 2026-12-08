// Sahne 3 v2 kaydı (genişletilmiş ölçüm: başlık düğmeleri, alt çubuk, arama, rozet/fiyat/dk, açık panel): karşılama ekranı -> "Menüye Git" GERÇEK dokunuşu (touchscreen.tap) -> menü (dokunuşsuz, kaydırmasız).
// Ağ koruması: yalnızca qrms_analitik_onyuz POST'ları abort edilir; rma_load_items (menü verisini okuyan POST) canlıya gider;
// başka herhangi bir GET dışı istek => abort + DUR (çıkış kodu 3).
// kullanım: node tools/s3_rec.mjs <çıktıDizini> <dokunuşa_kadar_sn=8> <dokunuştan_sonra_sn=10>
import pkg from '/opt/node-tools/node_modules/playwright/index.js'; const {chromium}=pkg;
import fs from 'fs'; import path from 'path';
const OUT=path.resolve(process.argv[2]),PRE=+(process.argv[3]||8),POST=+(process.argv[4]||10);fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({args:['--force-device-scale-factor=2.5']});
const c=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5,isMobile:true,hasTouch:true,locale:'tr-TR'});
const p=await c.newPage();
const net=[];let FAIL=null;
await p.route('**/*',r=>{const q=r.request(),m=q.method();if(['GET','HEAD','OPTIONS'].includes(m))return r.continue();
  const body=q.postData()||'';
  if(/action=qrms_analitik_onyuz\b/.test(body)){net.push({k:'ABORT_ANALITIK',m,u:q.url().replace(/^https?:\/\/[^/]+/,''),b:body.replace(/nonce=[^&]*/,'nonce=…').slice(0,120)});return r.abort()}
  if(/action=rma_load_items\b/.test(body)){net.push({k:'OKUMA_rma_load_items',m,u:q.url().replace(/^https?:\/\/[^/]+/,'')});return r.continue()}
  FAIL={m,u:q.url(),b:body.slice(0,200)};net.push({k:'DIGER_YAZMA',m,u:q.url(),b:body.slice(0,200)});return r.abort()});
const cons=[];p.on('console',m=>{if(['error','warning'].includes(m.type()))cons.push(m.type()+': '+m.text().slice(0,140))});p.on('pageerror',e=>cons.push('PAGEERR '+e.message.slice(0,140)));
const urls=[];p.on('framenavigated',f=>{if(f===p.mainFrame())urls.push(f.url())});
const evs=[];await p.exposeFunction('__ev',(n,t)=>evs.push({n,t}));
await p.addInitScript(()=>{for(const ev of ['touchstart','touchend','click','pointerdown'])window.addEventListener(ev,()=>window.__ev(ev,performance.timeOrigin+performance.now()),true)});
await p.addInitScript(()=>{window.__bs=[];setInterval(()=>{const e=document.querySelector('.qmo-banner-slide.is-active');if(!e)return;const b=e.getBoundingClientRect();const v=document.querySelector('.qmo-banner-viewport');const bv=v?v.getBoundingClientRect():null;window.__bs.push([performance.timeOrigin+performance.now(),b.x,b.y,b.width,b.height,bv?bv.x:0])},50)});
const cdp=await c.newCDPSession(p);let n=0;const log=[];
cdp.on('Page.screencastFrame',f=>{const i=n++;fs.writeFileSync(`${OUT}/f${String(i).padStart(4,'0')}.jpg`,Buffer.from(f.data,'base64'));log.push({i,ts:f.metadata.timestamp});cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:1080,maxHeight:1920,everyNthFrame:1});
await p.goto('https://plus.qrmenuofficial.com/?masa=bahce-6',{waitUntil:'domcontentloaded'});
await p.locator('a.splash-cta').waitFor({state:'visible',timeout:20000});
const tvis=Date.now();
const keep=setInterval(()=>p.keyboard.press('Shift').catch(()=>{}),1500);
const cta=await p.locator('a.splash-cta').boundingBox();
const cx=cta.x+cta.width/2,cy=cta.y+cta.height/2;
await p.waitForTimeout(Math.max(0,PRE*1000-(Date.now()-tvis)-600));clearInterval(keep);
await p.waitForTimeout(Math.max(0,PRE*1000-(Date.now()-tvis)));
const tcall=Date.now()/1000;await p.touchscreen.tap(cx,cy);const tret=Date.now()/1000;
await p.waitForTimeout(2600);
const MEAS=()=>p.evaluate(()=>{const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}};
  const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
  return {banner:r(q('.qmo-banner-root')),slide:r(q('.qmo-banner-slide.is-active')),slides:qa('.qmo-banner-slide').slice(0,4).map(e=>({c:e.className,...r(e)})),bannerViewport:r(q('.qmo-banner-viewport')),title:r(q('.rma-section-title')),titleText:(q('.rma-section-title')||{}).innerText,
   cards:qa('.rma-card').slice(0,2).map(e=>({n:e.getAttribute('aria-label'),...r(e)})),nav:r(q('#rma-nav')),navWrapper:r(q('.rma-nav-wrapper')),
   chips:qa('#rma-nav .rma-nav-btn').slice(0,6).map(e=>({n:e.innerText.trim(),...r(e)})),fab:r(q('.gemini-chat-toggle-btn')),fabC:r(q('.gemini-shortcode-container')),
   hdr:{flag:r(q('.qrmenu-current-btn')),logo:r(q('.hfb-brand__img')),tema:r(q('.hfb-tema-switch')),menu:r(q('.hfb-header__toggle')),header:r(q('header.hfb-header'))},
   bar:(()=>{const bs=qa('.hfb-footer__call-btn');let a=bs[0];while(a&&a.parentElement&&getComputedStyle(a).position!=='fixed')a=a.parentElement;return {btns:bs.map(r),fixed:a&&a!==document.documentElement?r(a):null}})(),
   cardparts:qa('.rma-card').slice(0,2).map(c=>({badges:[...c.querySelectorAll('.rma-badge')].map(r),title:r(c.querySelector('.rma-card-title')),price:r(c.querySelector('.rma-card-price')),prep:r(c.querySelector('.rma-card-prep')),arrow:r(c.querySelector('.rma-card-arrow')),img:r(c.querySelector('.rma-card-img-wrap'))})),
   panels:qa('[role=dialog],.modal,.gemini-chat-panel,[class*=toast],[class*=drawer],[class*=popup]').filter(e=>{const b=e.getBoundingClientRect(),cs=getComputedStyle(e);return b.width>20&&b.height>20&&cs.display!=='none'&&cs.visibility!=='hidden'&&cs.opacity!=='0'&&b.y<768&&b.y+b.height>0}).map(e=>({c:(e.className||'').toString().slice(0,40),...r(e)})),
   toolbar:r(q('.rma-toolbar')),scrollY:scrollY,splash:!!q('a.splash-cta')&&q('a.splash-cta').getBoundingClientRect().width>0}});
const measEarly=await MEAS();
await p.waitForTimeout(Math.max(0,POST*1000-2600));
const meas=await MEAS();
const bs=await p.evaluate(()=>window.__bs);
await cdp.send('Page.stopScreencast');
fs.writeFileSync(OUT+'/log.json',JSON.stringify({log,net,cons,urls,evs,tcall,tret,tvis:tvis/1000,cta:{cx,cy,...cta},meas,measEarly,FAIL,bs}));
console.log(JSON.stringify({frames:n,net:net.map(x=>x.k),urls,evs:evs.map(e=>e.n),FAIL}));
await b.close();if(FAIL){console.error('DUR: analitik dışı yazma isteği',JSON.stringify(FAIL));process.exit(3)}
