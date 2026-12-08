// Sahne 1 kare üretici: node tools/s1_render.mjs <çıktıDizini>
import pkg from '/opt/node-tools/node_modules/playwright/index.js'; const {chromium}=pkg;
import fs from 'fs'; import path from 'path';
const OUT=path.resolve(process.argv[2]);fs.mkdirSync(OUT,{recursive:true});
const ROOT=path.resolve('.');
const W=path.join(ROOT,'work/s1');
const log=JSON.parse(fs.readFileSync(W+'/land/log.json')).log;const t0=log[0].ts;
const DUR=4.2,FPS=30,N=Math.round(DUR*FPS);
// canlı içerik: kayıtta oturmuş karşılama sayfası (≈5.0 s), 1:1 gerçek zaman
function liveFor(t){const ct=5.0+Math.max(0,t-2.0);let k=0;for(let i=0;i<log.length;i++){if(log[i].ts-t0<=ct)k=i;else break}return `file://${W}/land/f${String(k).padStart(4,'0')}.jpg`}
const b=await chromium.launch();
const pg=await (await b.newContext({viewport:{width:1080,height:1920},deviceScaleFactor:1})).newPage();
await pg.goto('file://'+ROOT+'/tools/'+(process.env.S1_HTML||'s1_qr_acilis.html'));
const qr=JSON.parse(fs.readFileSync(W+'/qr.json'));
const logo=fs.readFileSync(ROOT+'/assets/qr-menu-official-logo-v4-black.svg','utf8');
await pg.evaluate(([q,l,g])=>init(q,l,g),[qr,logo,'file://'+W+'/grain.png']);
const map=[];const META=[];
for(let i=0;i<N;i++){const t=i/FPS;const src=liveFor(t);map.push({i,t,src:t>=2.0?src.split('/').pop():null});
  const mm=await pg.evaluate(([t,s])=>frame(t,s),[t,t>=2.0?src:null]);META.push({i,t,...(mm||{})});
  await pg.screenshot({path:`${OUT}/f${String(i).padStart(4,'0')}.png`});}
fs.writeFileSync(OUT+'/map.json',JSON.stringify(map));fs.writeFileSync(OUT+'/meta.json',JSON.stringify(META));
await b.close();console.log('frames',N);
