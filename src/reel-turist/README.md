# reel-turist — "Turist masası"

1080×1920, 30 fps, 36,4 sn dikey reel. Kendi başına durur; web sitesinin derlemesine veya yayınına girmez. Video dosyaları depoya konmaz.

`sahne.js` içindeki `seek(t)` karenin tamamını zamandan hesaplar. Dört ürün kartı baştan sona aynı nesnedir: telefon satırı → masa kartı → adisyon satırı → dil kartı. 5. sahne ayrı çizilmez, hikâye zamanı (`hik`) geri sarılır.

## Üretim

```
node arac/ekran.mjs                       # karekod karelerinin döşediği ekran (telefon/kart görünümü değişince yeniden)
node arac/denetle.mjs                     # güvenli alan, ≥34 px, üst üste binen yazı
node arac/render.mjs kare 0 1091          # 2× kareler + alt kare planı
python3 arac/birlestir.py kare png        # önce eksiksizlik denetimi (gözle onaylanan gerçek hızlı kareler ek argüman), sonra doğrusal ışıkta bulanıklık
arac/ses.sh miks.wav                      # −14 LUFS; kesme ve hız değişikliği yok
arac/kodla.sh png miks.wav reel-turist.mp4
python3 arac/video-denetim.py reel-turist.mp4
python3 arac/sayfa.py reel-turist.mp4 kontak.jpg gecis.jpg
```

Gerekenler: Playwright + Chromium, ffmpeg, numpy, Pillow, scipy; karekod testi için opencv.

## Kaynaklar

- **Site** (`arac/yakala/`): test menüsünden yalnız okuma. 390 px genişlik, 6–8× çözünürlük, şeffaf katman. Sipariş, garson, yorum ve form istekleri tarayıcıda engellenir. Alt bilgi alanı hiçbir katmanda yoktur.
- **Ürün fotoğrafları:** sitedeki özgün dosyalar (`site/tam-{ad}.webp`, 1254–2048 px); küçük resim büyütülmez. Fotoğrafsız ürün kullanılmaz.
- **Ürün çevirileri:** Fıstıklı Künefe sitede sekiz dilde çevrili. Kart yedisinde döner; Arapça ad sitede yazım hatalı olduğu için kullanılmaz (bkz. aşağı). Diğer dillerin yalnız adı gösterilir.
- **Kısaltma:** adisyon satırında Almanca börek adlarının parantez öncesi gösterilir.
- **Açık iş:** sitede Künefe'nin Arapça adı `بالفسق` yazıyor; doğrusu `بالفستق` olmalı. Sitede düzeltilince `veri.py` dil listesine ve `KD` sırasına `ar` eklenebilir.
- **Ses zamanları:** `arac/kelime.json` ([kelime, başlangıç, bitiş, güven]), `arac/yakala/hizala.py` ile ölçüldü.
- **Fontlar:** Manrope, Plus Jakarta Sans (sitenin fontu; yalnız harfler yer değiştirirken) ve Noto Sans alt kümeleri. SIL OFL 1.1.
- **Karekod:** `https://qrmenuofficial.com`.
