// Sahne 4 kaydı: menü (Kahvaltı slaytı etkin) -> bayrak GERÇEK dokunuş (liste açılır) -> liste İÇİNDE 2 gerçek touch kaydırma (aşağı, yukarı)
// -> bayrağa ikinci dokunuş (liste kapanır; DOM doğrulanır). Dil SEÇİLMEZ. Yalnızca analitik POST abort; başka yazma => abort + DUR (çıkış 3).
// kullanım: node tools/s4_rec.mjs <çıktıDizini>
import pkg from '/opt/node-tools/node_modules/playwright/index.js'; const {chromium}=pkg;
import fs from 'fs'; import path from 'path';
const OUT=path.resolve(process.argv[2]);fs.mkdirSync(OUT,{recursive:true});
const T=[0,1.80,2.40,2.50,3.10,4.92];   // R'ye göre: -, swipe1 başı, swipe1 sonu, swipe2 başı, swipe2 sonu, tap2
const b=await chromium.launch({args:['--force-device-scale-factor=2.5']});
const c=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5,isMobile:true,hasTouch:true,locale:'tr-TR'});
const p=await c.newPage();const net=[];let FAIL=null;
await p.route('**/*',r=>{const q=r.request(),m=q.method();if(['GET','HEAD','OPTIONS'].includes(m))return r.continue();
  const body=q.postData()||'';
  if(/qrms_analitik/.test(body)||/qrms_analitik/.test(q.url())){net.push({k:'ABORT_ANALITIK',m,b:body.replace(/nonce=[^&]*/,'nonce=…').slice(0,120),t:Date.now()/1000});return r.abort()}
  if(/action=rma_load_items\b/.test(body)){net.push({k:'OKUMA_rma_load_items',m,t:Date.now()/1000});return r.continue()}
  FAIL={m,u:q.url(),b:body.slice(0,200)};net.push({k:'DIGER_YAZMA',m,u:q.url(),b:body.slice(0,200),t:Date.now()/1000});return r.abort()});
const cons=[];p.on('console',m=>{if(['error','warning'].includes(m.type()))cons.push(m.type()+': '+m.text().slice(0,140))});p.on('pageerror',e=>cons.push('PAGEERR '+e.message.slice(0,140)));
const evs=[];await p.exposeFunction('__ev',(n,t)=>evs.push({n,t}));
await p.addInitScript(()=>{for(const ev of ['touchstart','touchend','click','pointerdown'])window.addEventListener(ev,()=>window.__ev(ev,performance.timeOrigin+performance.now()),true)});
const cdp=await c.newCDPSession(p);let n=0;const log=[];
cdp.on('Page.screencastFrame',f=>{const i=n++;fs.writeFileSync(`${OUT}/f${String(i).padStart(4,'0')}.jpg`,Buffer.from(f.data,'base64'));log.push({i,ts:f.metadata.timestamp});cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:1080,maxHeight:1920,everyNthFrame:1});
await p.goto('https://plus.qrmenuofficial.com/?masa=bahce-6',{waitUntil:'domcontentloaded'});
await p.locator('a.splash-cta').waitFor({state:'visible',timeout:20000});
const keep=setInterval(()=>p.keyboard.press('Shift').catch(()=>{}),1500);await p.waitForTimeout(2200);clearInterval(keep);
const cta=await p.locator('a.splash-cta').boundingBox();await p.touchscreen.tap(cta.x+cta.width/2,cta.y+cta.height/2);
await p.waitForTimeout(2500);
const flag=await p.locator('.qrmenu-current-btn').first().boundingBox();const fx=flag.x+flag.width/2,fy=flag.y+flag.height/2;
// Kahvaltı slaytı etkin ve 1.7–1.8 sn önce etkinleşmiş: T0=R−0.45 durağan karede, kapanış dokunuşu (R+4.92) ise carousel geçişleri arasında kalır
let since=null,act=false;const t0w=Date.now();
while(Date.now()-t0w<30000){const s=await p.evaluate(()=>{const ss=[...document.querySelectorAll('.qmo-banner-slide')];const e=ss.find(x=>x.classList.contains('is-active'));const i=e&&e.querySelector('img');return i?(i.currentSrc||i.src):''});
  const k=/kahvalti/.test(s);if(k&&!act){since=Date.now();}act=k;if(!k)since=null;
  if(act&&since&&Date.now()-since>=1700&&Date.now()-since<=1800)break;await p.waitForTimeout(15)}
if(!(act&&since))throw new Error('Kahvaltı slaytı zamanlaması yakalanamadı');
const R0=Date.now();await p.touchscreen.tap(fx,fy);const tapRet=Date.now();
const rel=()=>(Date.now()-R0)/1000;
const wait=async t=>{const d=t-rel();if(d>0)await p.waitForTimeout(d*1000)};
const state=()=>p.evaluate(()=>{const dd=document.querySelector('.qrmenu-lang-dropdown'),pn=dd.querySelector('.qrmenu-options-panel');const r=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}};const pr=r(pn);
  const items=[...pn.querySelectorAll('button')].map(e=>({t:e.querySelector('.qrmenu-opt-text')?.innerText.trim(),sel:e.classList.contains('active')||e.classList.contains('selected')||e.getAttribute('aria-selected')==='true'||e.getAttribute('aria-current')==='true',cls:e.className,r:r(e)}));
  const vis=items.filter(i=>i.r.y>=pr.y-0.5&&i.r.y+i.r.h<=pr.y+pr.h+0.5);const part=items.filter(i=>i.r.y<pr.y+pr.h&&i.r.y+i.r.h>pr.y);
  return {open:pn.classList.contains('open')&&pr.h>0&&getComputedStyle(pn).visibility!=='hidden',panel:pr,top:pn.scrollTop,scrollH:pn.scrollHeight,tam:vis.map(i=>i.t),kismen:part.map(i=>i.t),items:items.slice(0,3).map(i=>({t:i.t,cls:i.cls,r:i.r}))}});
const swipe=async(x,y0,y1,ms)=>{const ts=Date.now();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:y0}]});
  while(true){const e=Date.now()-ts;if(e>=ms)break;const t=e/ms,k=t*t*(3-2*t);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y0+(y1-y0)*k}]});await p.waitForTimeout(8)}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});return [ts/1000,Date.now()/1000]};
const S={};const sw=[];
await wait(0.9);S.open=await state();            // açık mı?
if(!S.open.open){FAIL=FAIL||{m:'-',u:'liste açılmadı'};}
await wait(T[1]-0.05);S.pre=await state();
await wait(T[1]);sw.push(await swipe(90,390,170,600));
await wait(T[3]-0.12);S.sw1=await state();
await wait(T[3]);sw.push(await swipe(90,170,390,600));
await wait(T[4]+0.35);S.sw2=await state();
await wait(T[5]-0.01);const t2=Date.now();await p.touchscreen.tap(fx,fy);const t2ret=Date.now();
await p.waitForTimeout(1200);S.closed=await state();
await p.waitForTimeout(1300);
await cdp.send('Page.stopScreencast');
fs.writeFileSync(OUT+'/log.json',JSON.stringify({log,net,cons,evs,R0:R0/1000,tapRet:tapRet/1000,t2:t2/1000,t2ret:t2ret/1000,sw,S,flag:{fx,fy,...flag},FAIL}));
console.log(JSON.stringify({frames:n,net:net.map(x=>x.k),open:S.open.open,closed:!S.closed.open,top:[S.sw1.top,S.sw2.top],FAIL}));
await b.close();if(FAIL||S.closed.open||!S.open.open){console.error('DUR',JSON.stringify(FAIL),S.open.open,S.closed.open);process.exit(3)}
