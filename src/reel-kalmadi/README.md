# reel-kalmadi

"Kalmadı efendim" reel'inin kaynağı (1080×1920, 30 fps, 41 sn). Düzen `reel-panel` ile aynı.

- `index.html` + `sahne.js`: karenin tamamı `seek(t)` ile zamandan hesaplanır, durum tutulmaz. Sahne zamanları dosyanın başında, `varlik/ses.mp3`'teki kelimelere göre. Dosyayı tarayıcıda açmak canlı önizleme verir.
- `varlik/gercek/`: test menüsünden alınmış şeffaf katmanlar (390 px görünüm, 3–6×). Liste yalnız yerel DOM'da fotoğraflı ürünlere süzülür; "Tükendi" yalnız yerel DOM'a eklenir (etiket yazısı 17 px'e büyütülür). `liste.webp` içinde künefe, havuç dilimi ve sütlaç yuvaları boştur; kartlar ayrı katmandır. Ölçüler `liste.json`'da ve `sahne.js`'teki `LG`'de.
- Künefe fotoğrafını değiştirmek için: `varlik/foto/kunefe.jpg`'yi değiştir, `node arac/katman.mjs` çalıştır, yeniden üret.
- `varlik/damga.webp`: `arac/maske.mjs` + `arac/damga.py` ile üretilir.
- `arac/katman.mjs`: katmanları yeniden çeker. Menüyü okuyan istekler dışında her POST tarayıcıda engellenir.
- `arac/denetle.mjs <sn…>`: güvenli alan, en küçük yazı. `arac/durum.mjs`: kareler sıradan bağımsız mı. `arac/cakisma.mjs`: başlık kartlarla çakışıyor mu (tüm kareler).

Üretim (Playwright, ffmpeg; Python'da numpy, scipy, pillow):

```
node arac/render.mjs ham 0 1229 && python3 arac/birlestir.py ham png   # eksik alt kare varsa durur
sh arac/ses.sh varlik/ses.mp3 ses.wav
ffmpeg -framerate 30 -i png/%05d.png -i ses.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 18 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -t 41 -movflags +faststart reel-kalmadi.mp4
python3 arac/video-denetim.py reel-kalmadi.mp4 varlik/ses.mp3
python3 arac/sayfa.py reel-kalmadi.mp4 kontak.jpg gecis.jpg
```
