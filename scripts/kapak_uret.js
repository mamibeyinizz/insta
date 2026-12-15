// Reels kapağı (1080x1920). Profil ızgarasında 3:4 orta kırpım (y 240-1680) güvenli alan.
// Kullanım: node scripts/kapak_uret.js <arkaplan.png> <cikti.png> "<Türkçe ad>" "<Arapça ad>" "<alt satır>" "<kullanıcı>"
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [bg, out, tr, ar, alt, kul] = process.argv.slice(2);
const b64 = f => fs.readFileSync(f).toString('base64');
const font = path.join(__dirname, '../fontlar/Amiri-Regular.ttf');
const html = `<style>@font-face{font-family:A;src:url(data:font/ttf;base64,${b64(font)})}
body{margin:0;width:1080px;height:1920px;background:url(data:image/png;base64,${b64(bg)}) center/cover;
 font-family:Inter;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.ar{font:150px/1.6 A;direction:rtl;color:#f1d58a;text-shadow:0 0 40px rgba(232,194,106,.45),0 6px 18px rgba(0,0,0,.5)}
.cizgi{display:flex;align-items:center;gap:22px;margin:10px 0 26px}
.cizgi i{width:150px;height:2px;background:linear-gradient(90deg,transparent,#d4a94f)} .cizgi i:last-child{transform:scaleX(-1)}
.cizgi b{width:18px;height:18px;border:2px solid #d4a94f;transform:rotate(45deg)}
.tr{font-weight:800;font-size:118px;letter-spacing:2px;line-height:1.05;text-shadow:0 6px 24px rgba(0,0,0,.55)}
.alt{margin-top:34px;font-weight:600;font-size:50px;color:#efe3ff;padding:14px 40px;border:2px solid rgba(212,169,79,.7);border-radius:60px;background:rgba(20,0,40,.35)}
.kul{position:absolute;top:1590px;font-weight:600;font-size:40px;color:#d4a94f;letter-spacing:1px}</style>
<div class=ar>${ar}</div><div class=cizgi><i></i><b></b><i></i></div>
<div class=tr>${tr.replace(/\|/g,'<br>')}</div><div class=alt>${alt}</div><div class=kul>@${kul}</div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.setContent(html);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:out});await b.close()})();
