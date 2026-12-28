# reel-analitik

"QR menü analitiği" reel'inin kaynağı (1080×1920, 30 fps, 34,5 sn). Düzen ve animasyon dili `reel-panel` ile aynı (dal: `claude/clever-goodall-1a8egw`). Video dosyaları depoya konmaz.

- `index.html` + `sahne.js`: karenin tamamı `seek(t)` ile zamandan hesaplanır. Dosyayı tarayıcıda açmak canlı önizleme verir (sessiz).
- `veri.js`: ekrandaki sayılar ve `ses.mp3`'teki kelimelere göre sahne zamanları. Müzik/efekt zamanları da buradan okunur.
- 4.280 / 1.146 seslendirmeden gelir (ilk brief 681 / 126 idi).
- Hangi masaların sessiz olduğu temsilîdir; yalnız Bahçe 6 = 335 ve Masa 2 = 101 verilidir, diğer okutulan dört masaya sayı yazılmaz.
- `varlik/ses-ham.mp3`: özgün kayıt. `varlik/ses.mp3`: `arac/ses.py` çıktısı.
- Fotoğraflar test menüsünün herkese açık sayfasından.

Üretim (Playwright, ffmpeg; Python'da numpy, scipy, soundfile, pillow):

```
python3 arac/ses.py && python3 arac/muzik.py varlik/ses.mp3 miks.wav
node arac/denetle.mjs 1 9 14 20 26 32          # güvenli alan, ≥34 px, taşma
node arac/render.mjs ham 0 1034 && python3 arac/birlestir.py ham png
ffmpeg -framerate 30 -i png/%05d.png -i miks.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 18 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -t 34.5 -movflags +faststart reel-analitik.mp4
python3 arac/video-denetim.py reel-analitik.mp4
```
