// plaka boyutlarını ölç: node tools/s3v2_measure.mjs  -> JSON (stdout)
import pkg from '/opt/node-tools/node_modules/playwright/index.js'; const {chromium}=pkg; import path from 'path';
const H=['Bu ekrandan <em>menüye</em> tek dokunuşla geçer.','<em>Kampanyalar,</em>','<em>önerilen ürünler</em>','ve <em>kategoriler</em> hemen karşısında.'];
const b=await chromium.launch();const pg=await (await b.newContext({viewport:{width:1080,height:1920}})).newPage();
await pg.goto('file://'+path.resolve('.')+'/tools/s3v2_menuye.html');
console.log(JSON.stringify(await pg.evaluate(h=>sizes(h),H)));await b.close();
