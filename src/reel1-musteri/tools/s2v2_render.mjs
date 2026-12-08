// Sahne 2 v2 kare üretici: node tools/s2v2_render.mjs <canlıDizin> <plan.json> <çıktıDizin>
import pkg from '/opt/node-tools/node_modules/playwright/index.js'; const {chromium}=pkg;
import fs from 'fs'; import path from 'path';
const LIVE=path.resolve(process.argv[2]),PLAN=JSON.parse(fs.readFileSync(process.argv[3])),OUT=path.resolve(process.argv[4]);fs.mkdirSync(OUT,{recursive:true});
const ROOT=path.resolve('.');const L=JSON.parse(fs.readFileSync(LIVE+'/log.json')).log,t0=L[0].ts;
const N=PLAN.N,FPS=30;
const liveFor=t=>{const ct=PLAN.start_ts+t;let k=0;for(let i=0;i<L.length;i++){if(L[i].ts-t0<=ct)k=i;else break}return k};
const b=await chromium.launch();const pg=await (await b.newContext({viewport:{width:1080,height:1920},deviceScaleFactor:1})).newPage();
await pg.goto('file://'+ROOT+'/tools/s2v2_karsilama.html');await pg.evaluate(p=>init(p),PLAN);
const meta=[];
for(let i=0;i<N;i++){const t=i/FPS,k=liveFor(t);
  const m=await pg.evaluate(([t,s])=>frame(t,s),[t,`file://${LIVE}/f${String(k).padStart(4,'0')}.jpg`]);
  meta.push({i,t,k,...m});await pg.screenshot({path:`${OUT}/f${String(i).padStart(4,'0')}.png`});}
fs.writeFileSync(OUT+'/meta.json',JSON.stringify(meta));await b.close();console.log('frames',N);
