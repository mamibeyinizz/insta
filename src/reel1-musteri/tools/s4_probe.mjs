// Sahne 4 kuru geçiş: dil listesi sayımı + kaydırma testi. Yalnızca analitik POST abort; başka yazma => abort + FAIL.
import pkg from '/opt/node-tools/node_modules/playwright/index.js'; const {chromium}=pkg;
import fs from 'fs';
const OUT='work/s4';
const b=await chromium.launch({args:['--force-device-scale-factor=2.5']});
const c=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5,isMobile:true,hasTouch:true,locale:'tr-TR'});
const p=await c.newPage();const net=[];let FAIL=null;
await p.route('**/*',r=>{const q=r.request(),m=q.method();if(['GET','HEAD','OPTIONS'].includes(m))return r.continue();
  const body=q.postData()||'';
  if(/action=qrms_analitik/.test(body)||/qrms_analitik/.test(q.url())){net.push({k:'ABORT_ANALITIK',m,b:body.replace(/nonce=[^&]*/,'nonce=…').slice(0,120)});return r.abort()}
  if(/action=rma_load_items\b/.test(body)){net.push({k:'OKUMA_rma_load_items',m});return r.continue()}
  FAIL={m,u:q.url(),b:body.slice(0,200)};net.push({k:'DIGER_YAZMA',m,u:q.url(),b:body.slice(0,200)});return r.abort()});
await p.goto('https://plus.qrmenuofficial.com/?masa=bahce-6',{waitUntil:'domcontentloaded'});
await p.locator('a.splash-cta').waitFor({state:'visible',timeout:20000});
const keep=setInterval(()=>p.keyboard.press('Shift').catch(()=>{}),1500);await p.waitForTimeout(2500);clearInterval(keep);
const cta=await p.locator('a.splash-cta').boundingBox();await p.touchscreen.tap(cta.x+cta.width/2,cta.y+cta.height/2);
await p.waitForTimeout(3000);
const flag=await p.locator('.qrmenu-current-btn').first().boundingBox();console.log('flag',flag);
const st=()=>p.evaluate(()=>{const dd=document.querySelector('.qrmenu-lang-dropdown');const vis=e=>{const b=e.getBoundingClientRect(),cs=getComputedStyle(e);return b.width>0&&b.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'};
 return {cls:dd&&dd.className,open:dd&&[...dd.classList].filter(x=>/open|active|show/.test(x)),btnExpanded:document.querySelector('.qrmenu-current-btn')?.getAttribute('aria-expanded'),scrollY:scrollY}});
console.log('önce',JSON.stringify(await st()));
await p.touchscreen.tap(flag.x+flag.width/2,flag.y+flag.height/2);await p.waitForTimeout(1200);
console.log('sonra',JSON.stringify(await st()));
const info=await p.evaluate(()=>{const dd=document.querySelector('.qrmenu-lang-dropdown'),pn=dd.querySelector('.qrmenu-options-panel');const r=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}};
 const items=[...pn.querySelectorAll('button')].map(e=>({t:e.querySelector('.qrmenu-opt-text')?.innerText.trim(),f:(e.querySelector('.qrmenu-opt-flag img')||{}).alt||'',r:r(e)}));
 return {panel:r(pn),cs:{ov:getComputedStyle(pn).overflowY,mh:getComputedStyle(pn).maxHeight},scrollH:pn.scrollHeight,clientH:pn.clientHeight,items,cur:dd.querySelector('.qrmenu-current-text')?.innerText,curFlag:(dd.querySelector('.qrmenu-current-flag img')||{}).alt}});
fs.writeFileSync(OUT+'/probe_items.json',JSON.stringify(info));
console.log('panel',JSON.stringify(info.panel),info.cs,'scrollH',info.scrollH,'clientH',info.clientH,'öğe',info.items.length);
console.log(info.items.map(i=>i.t+'|'+i.f).join(', '));
const isOpen=()=>p.evaluate(()=>{const pn=document.querySelector('.qrmenu-options-panel');return {cls:pn.className,vis:pn.getBoundingClientRect().height>0&&getComputedStyle(pn).visibility!=='hidden'&&getComputedStyle(pn).display!=='none',top:pn.scrollTop}});
const cdp=await c.newCDPSession(p);
const swipe=async(x,y0,y1,ms)=>{const n=Math.round(ms/16);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:y0}]});
 for(let i=1;i<=n;i++){const t=i/n,e=t*t*(3-2*t);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y0+(y1-y0)*e}]});await p.waitForTimeout(16)}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
for(let k=0;k<2;k++){await swipe(90,380,230,600);await p.waitForTimeout(700);console.log('kaydırma',k+1,JSON.stringify(await isOpen()))}
await p.screenshot({path:OUT+'/probe_scrolled.png'});
await p.touchscreen.tap(flag.x+flag.width/2,flag.y+flag.height/2);await p.waitForTimeout(900);console.log('kapanış',JSON.stringify(await isOpen()));
await p.screenshot({path:OUT+'/probe_open.png'});
fs.writeFileSync(OUT+'/probe_net.json',JSON.stringify({net,FAIL}));console.log('net',JSON.stringify(net.map(x=>x.k)),FAIL);
await b.close();
