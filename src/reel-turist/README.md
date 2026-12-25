# reel-turist — "Turist masası"

1080×1920, 30 fps, 36,4 sn dikey reel. Kendi başına durur; web sitesinin derlemesine veya yayınına girmez. Video dosyaları depoya konmaz.

`sahne.js` içindeki `seek(t)` karenin tamamını zamandan hesaplar. Dört ürün kartı baştan sona aynı nesnedir: telefon satırı → masa kartı → adisyon satırı → dil kartı. 5. sahne ayrı çizilmez, hikâye zamanı (`hik`) geri sarılır.

## Üretim

```
node arac/ekran.mjs                       # karekod karelerinin döşediği ekran (telefon/kart görünümü değişince yeniden)
node arac/denetle.mjs                     # güvenli alan, ≥34 px, üst üste binen yazı
node arac/render.mjs kare 0 1091          # 2× kareler + alt kare planı
python3 arac/birlestir.py kare png        # (gözle onaylanan hızlı kareler: 483 492 660 670) önce eksiksizlik denetimi, sonra doğrusal ışıkta bulanıklık
arac/ses.sh miks.wav                      # −14 LUFS; kesme ve hız değişikliği yok
arac/kodla.sh png miks.wav reel-turist.mp4
python3 arac/video-denetim.py reel-turist.mp4
python3 arac/sayfa.py reel-turist.mp4 kontak.jpg gecis.jpg
```

Gerekenler: Playwright + Chromium, ffmpeg, numpy, Pillow, scipy; karekod testi için opencv.

## Kaynaklar

- **Site** (`arac/yakala/`): test menüsünden yalnız okuma. 390 px genişlik, 6–8× çözünürlük, şeffaf katman. Sipariş, garson, yorum ve form istekleri tarayıcıda engellenir. Alt bilgi alanı hiçbir katmanda yoktur.
- **Ürün çevirileri:** sitede Adana Kebap yalnız sekiz dilde çevrili (tr, en, de, fr, es, it, ru, ar). Diğer dillerin yalnız adı gösterilir.
- **Ses zamanları:** `arac/kelime.json` ([kelime, başlangıç, bitiş, güven]), `arac/yakala/hizala.py` ile ölçüldü.
- **Fontlar:** Manrope, Plus Jakarta Sans (sitenin fontu; yalnız harfler yer değiştirirken) ve Noto Sans alt kümeleri. SIL OFL 1.1.
- **Karekod:** `https://qrmenuofficial.com`.
