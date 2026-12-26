// YouTube kanal kapağı 2560x1440; yazılar ortadaki güvenli alanda (1546x423).
// Kullanım: node scripts/yt_kapak.js <arkaplan.png> <cikti.png>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [bg, out] = process.argv.slice(2);
const b64 = f => fs.readFileSync(f).toString('base64');
const html = `<style>@font-face{font-family:A;src:url(data:font/ttf;base64,${b64(path.join(__dirname, '../fontlar/Amiri-Regular.ttf'))})}
body{margin:0;width:2560px;height:1440px;background:url(data:image/png;base64,${b64(bg)}) center/cover;display:flex;align-items:center;justify-content:center}
div.g{width:1500px;height:420px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Inter;color:#fff;text-align:center}
.ar{font:76px/1.5 A;direction:rtl;color:#f1d58a}
h1{margin:6px 0 14px;font-size:96px;font-weight:800;text-shadow:0 6px 24px rgba(0,0,0,.55)}
p{margin:0;font-size:42px;font-weight:600;color:#efe3ff}</style>
<div class=g><div class=ar>وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا</div><h1>Her Gün 1 Ayet Öğreniyorum</h1><p>Arapça · Okunuş · Türkçe Meal</p></div>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2560, height: 1440 } });
await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: out }); await b.close(); })();
