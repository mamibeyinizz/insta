# reel-chatbot-tanitim

"AI Menü Asistanı" modül tanıtım reel'inin kaynağı (1080×1920, 30 fps, 39,5 sn).

- `index.html` + `sahne.js`: karenin tamamı `seek(t)` ile zamandan hesaplanır, durum tutulmaz. Dosyayı tarayıcıda açmak canlı önizleme verir.
- `veri.js`: cümle ve geçiş zamanları, başlıklar, ikonlar (`qr-menu-suite/modules/qr-chatbot` ile aynı çizimler).
- `varlik/`: konuşma, Manrope, logo, demo menüden ürün fotoğrafları. Sohbetler canlandırmadır; site ya da API çağrısı yoktur.
- `arac/durum.mjs`: kareler sıradan bağımsız mı. `arac/denetle.mjs <sn…>`: güvenli alan, en küçük yazı, taşma. `arac/kontak.mjs`: kontak sayfası. `arac/video-denetim.py <mp4> <ses.mp3>`: bitmiş dosya.
- `muzik.py` konuşmanın cümle aralarına toplam 4,6 sn sessizlik ekler; kelimeler ve hız değişmez.

Üretim (Playwright, ffmpeg; Python'da numpy, scipy, soundfile, pillow):

```
node arac/render.mjs ham 0 1184 && python3 arac/birlestir.py ham png
python3 arac/muzik.py varlik/ses.mp3 miks.wav
ffmpeg -framerate 30 -i png/%05d.png -i miks.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 18 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -t 39.5 -movflags +faststart reel-chatbot-tanitim-motion.mp4
```
