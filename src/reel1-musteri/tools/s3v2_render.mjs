// Sahne 3 v2 kare üretici: node tools/s3v2_render.mjs <canlı dizini> <plan.json> <çıktı dizini>
import pkg from '/opt/node-tools/node_modules/playwright/index.js'; const {chromium}=pkg;
import fs from 'fs'; import path from 'path';
const LIVE=path.resolve(process.argv[2]),PLAN=JSON.parse(fs.readFileSync(process.argv[3])),OUT=path.resolve(process.argv[4]);fs.mkdirSync(OUT,{recursive:true});
const ROOT=path.resolve('.');const src=k=>k==null?null:`file://${LIVE}/f${String(k).padStart(4,'0')}.jpg`;
const b=await chromium.launch();const pg=await (await b.newContext({viewport:{width:1080,height:1920},deviceScaleFactor:1})).newPage();
await pg.goto('file://'+ROOT+'/tools/s3v2_menuye.html');await pg.evaluate(p=>init(p),PLAN);
const meta=[];
for(const fr of PLAN.frames){const m=await pg.evaluate(([s,fr,a,b])=>frame(s,fr,a,b),[fr.s,fr,src(fr.A),src(fr.B)]);
  meta.push({i:fr.i,s:fr.s,A:fr.A,B:fr.B,mix:fr.mix,srcts:fr.srcts,...m});await pg.screenshot({path:`${OUT}/f${String(fr.i).padStart(4,'0')}.png`});}
fs.writeFileSync(OUT+'/meta.json',JSON.stringify(meta));await b.close();console.log('frames',meta.length);
