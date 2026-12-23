// Altyazıları kelime kelime şeffaf PNG olarak basar. node text.mjs <dir>
import {createRequire} from 'module';import fs from 'fs';import path from 'path';
const require=createRequire('/usr/lib/node_modules/');let pw;try{pw=require('playwright')}catch{pw=createRequire(import.meta.url)(process.env.PW||'playwright')}
const D=process.argv[2],A=path.join(path.dirname(new URL(import.meta.url).pathname),'assets');
const f=n=>`url(data:font/woff2;base64,${fs.readFileSync(`${A}/fraunces-latin${n}-600-normal.woff2`).toString('base64')})`;
const C=[[['Bu','bir'],['kazak','değil.']],[['Bu','bir','mum.']],[['Bunu','kime'],['hediye','ederdin?']]];
const b=await pw.chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(let i=0;i<C.length;i++){let n=0;
 const html=C[i].map(l=>`<div>${l.map(w=>`<span id=w${n++}>${w}</span>`).join(' ')}</div>`).join('');
 await p.setContent(`<style>@font-face{font-family:F;src:${f('')}}@font-face{font-family:F;src:${f('-ext')};unicode-range:U+0100-02FF}
 body{margin:0;background:transparent}#c{position:absolute;top:300px;width:1080px;text-align:center;font:600 ${[132,150,116][i]}px/1.08 F;letter-spacing:-.025em;color:#FFF3E2}span{visibility:hidden}</style><div id=c>${html}</div>`);
 await p.evaluate(()=>document.fonts.ready);
 for(let k=0;k<n;k++){await p.evaluate(k=>document.querySelectorAll('span').forEach((s,j)=>s.style.visibility=j==k?'visible':'hidden'),k);
  await p.screenshot({path:`${D}/t${i}_${k}.png`,omitBackground:true})}}
await b.close();
