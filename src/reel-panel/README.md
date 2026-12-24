# reel-panel

"İşletme sahibinin gözünden QR menü paneli" reel'inin kaynağı (1080×1920, 30 fps, 69,4 sn).

- `index.html` + `sahne.js`: karenin tamamı `seek(t)` ile zamandan hesaplanır, durum tutulmaz. Dosyayı tarayıcıda açmak canlı önizleme verir.
- `veri.js`: ekrandaki sayılar. Sahne zamanları `sahne.js` içinde, `ses.mp3`'teki kelimelere göre.
- `varlik/gercek/`: gerçek panelden dolu örnek veriyle alınmış şeffaf katmanlar (4×). `panel-*` tam ekran, `kart-*` müşteri menüsündeki ürün kartının dilleri.
- `arac/kare.mjs <klasör> <sn…>`: tek kareler. `arac/kontak.mjs`: hızlı kontak sayfası. `arac/denetle.mjs <sn…>`: güvenli alan, en küçük yazı, taşma.
- `arac/video-denetim.py <mp4>`: bitmiş dosyada donuk an, boş ekran, ses kayması ve biçim ölçümü.

Üretim (Playwright, ffmpeg; Python'da numpy, scipy, soundfile, pillow):

```
node arac/render.mjs ham 0 2081 && python3 arac/birlestir.py ham png
python3 arac/muzik.py varlik/ses.mp3 miks.wav
ffmpeg -framerate 30 -i png/%05d.png -i miks.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 18 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -t 69.4 -movflags +faststart reel-panel.mp4
```
