// Arapça ayet satırlarını Chromium ile şeffaf PNG'ye çizer (doğru RTL + harf bağlama).
// Girdi: JSON dosyası [{id, kelimeler:[..]}], çıktı klasörü. Her ayet için:
//   <id>_taban.png (tüm kelimeler beyaz), <id>_k<i>.png (yalnız i. kelime altın, diğerleri görünmez)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [girdi, cikti, font] = process.argv.slice(2);
const ayetler = JSON.parse(fs.readFileSync(girdi, 'utf8'));
const W = 1080, H = 700;
const css = `@font-face{font-family:A;src:url(data:font/ttf;base64,${fs.readFileSync(font).toString('base64')})}
html,body{margin:0;background:transparent}
#k{width:${W}px;height:${H}px;display:flex;align-items:center;justify-content:center}
p{margin:0;padding:0 80px;direction:rtl;text-align:center;font:84px/1.75 A;color:#fff;
  text-shadow:0 3px 8px rgba(0,0,0,.55)}
span.g{color:transparent;text-shadow:none}
span.a{color:#e8c26a;text-shadow:0 0 18px rgba(232,194,106,.65),0 3px 8px rgba(0,0,0,.5)}`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.setContent(`<style>${css}</style><div id=k><p id=t></p></div>`);
  await p.evaluate(() => document.fonts.ready);
  for (const a of ayetler) {
    const ciz = async (i, ad) => {
      await p.evaluate(([k, i]) => {
        document.getElementById('t').innerHTML = k.map((w, j) =>
          `<span class="${i < 0 ? '' : j === i ? 'a' : 'g'}">${w}</span>`).join(' ');
      }, [a.kelimeler, i]);
      await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: path.join(cikti, ad), omitBackground: true });
    };
    await ciz(-1, `${a.id}_taban.png`);
    for (let i = 0; i < a.kelimeler.length; i++) await ciz(i, `${a.id}_k${i}.png`);
  }
  await b.close();
})();
