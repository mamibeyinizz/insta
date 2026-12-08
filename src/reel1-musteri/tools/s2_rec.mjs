// Sahne 2 kaydı: canlı karşılama ekranı, HİÇ dokunuş yok. Canlıya yazma yok: tüm GET dışı istekler yerelde karşılanır ve kaydedilir.
// kullanım: node tools/s2_rec.mjs <çıktıDizini> [saniye]
import pkg from '/opt/node-tools/node_modules/playwright/index.js'; const {chromium}=pkg;
import fs from 'fs'; import path from 'path';
const OUT=path.resolve(process.argv[2]);const SEC=+(process.argv[3]||21);fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({args:['--force-device-scale-factor=2.5']});
const c=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5,isMobile:true,hasTouch:true,locale:'tr-TR'});
const p=await c.newPage();
const blocked=[],gets=[];
await p.route('**/*',r=>{const q=r.request();const m=q.method();
  if(!['GET','HEAD','OPTIONS'].includes(m)){blocked.push({m,u:q.url(),b:(q.postData()||'').slice(0,160)});return r.fulfill({status:200,contentType:'application/json',body:'{"success":true,"data":{}}'});}
  if(/analit|track|collect|beacon|pixel|stat/i.test(q.url()))gets.push(q.url());
  r.continue()});
const touches=[];await p.exposeFunction('__t',e=>touches.push(e));
await p.addInitScript(()=>{for(const ev of ['touchstart','touchend','click','pointerdown','mousedown'])window.addEventListener(ev,()=>window.__t(ev),true)});
const cdp=await c.newCDPSession(p);let n=0;const log=[];
cdp.on('Page.screencastFrame',f=>{const i=n++;fs.writeFileSync(`${OUT}/f${String(i).padStart(4,'0')}.jpg`,Buffer.from(f.data,'base64'));log.push({i,ts:f.metadata.timestamp});cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:1080,maxHeight:1920,everyNthFrame:1});
await p.goto('https://plus.qrmenuofficial.com/?masa=bahce-6',{waitUntil:'domcontentloaded'});
await p.locator('a.splash-cta').waitFor({state:'visible',timeout:20000});
await p.waitForTimeout(800);
const MEAS=()=>p.evaluate(()=>{const r=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,cx:b.x+b.width/2,cy:b.y+b.height/2}};
  const lab=e=>(e.getAttribute('aria-label')||e.innerText||e.id||e.className||'').toString().trim().slice(0,40);
  return {circles:[...document.querySelectorAll('.splash-badge.sp-action-circle')].map(e=>({n:lab(e),...r(e)})),
   social:[...document.querySelectorAll('.splash-badge-sm')].map(e=>({n:(e.getAttribute('aria-label')||e.title||e.href||'').slice(0,40),...r(e)})),
   cta:{...r(document.querySelector('a.splash-cta'))},
   head:[...document.querySelectorAll('header *, .splash-header *, .splash-lang, .splash-lang *, [class*=splash-top] *')].filter(e=>{const b=e.getBoundingClientRect();return b.width>20&&b.height>20&&b.y<110&&(e.tagName==='BUTTON'||e.tagName==='A'||e.tagName==='IMG'||e.tagName==='SVG'||/lang|logo|timer|ring|progress|close/i.test(e.className+''))}).map(e=>({n:e.tagName+'.'+(e.className+'').slice(0,40),...r(e)})).slice(0,12)}});
const meas0=await MEAS();
const keep=setInterval(()=>p.keyboard.press('Shift').catch(()=>{}),1500);
const urls=[];p.on('framenavigated',f=>{if(f===p.mainFrame())urls.push(f.url())});
await p.waitForTimeout(SEC*1000);
clearInterval(keep);await cdp.send('Page.stopScreencast');
const fin=await p.evaluate(()=>({url:location.href,cta:!!document.querySelector('a.splash-cta')&&getComputedStyle(document.querySelector('a.splash-cta')).visibility,wifiOpen:!!document.querySelector('#wifi-modal.open')}));
const meas1=await MEAS();
fs.writeFileSync(OUT+'/log.json',JSON.stringify({meas0,meas1,log,blocked,gets,touches,urls,fin}));
console.log(JSON.stringify({frames:n,blocked:blocked.length,touches:touches.length,urls,fin}));
await b.close();
