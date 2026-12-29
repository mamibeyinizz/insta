# reel-yilbasi

Yılbaşı reklamı reel'i (1080×1920, 30 fps, 27 sn). İki sürüm, ses aynı: `out/reel-yilbasi/reel-yilbasi.mp4` (yılbaşı) ve `reel-kalici.mp4` (yıl/konfeti yok, kalıcı başlık). Kontak sayfaları `kontak/` ve `kontak-kalici/`.

- `index.html` + `sahne.js`: kare `seek(t)` ile zamandan hesaplanır. Sahne zamanları `varlik/ses.mp3`'teki cümle başları: 0 · 3,04 · 6,68 · 11,32 · 14,84 · 18,36 · 21,00.
- `arac/uret.sh [kalici]`: render + müzik/efekt (kodla sentez) + mp4. Gerekli: Playwright, ffmpeg, numpy, scipy, soundfile, pillow.
- `arac/denetle.mjs [kalici]`: güvenli alan, ≥40 px, yazı çakışması/örtülmesi (her 0,1 sn). `arac/video-denetim.py <mp4>`: biçim, değişim aralığı, boş kare, ses kayması, yükseklik.
- Fiyatlar ve arama sayıları örnektir (`veri.js`); QR kodu `https://qrmenuofficial.com` adresine gider.

## Yayından önce doğrulanacaklar

- Paket etiketleri `qr-menu-suite` deposunda yok. "AI öneri: Plus pakette" brief'ten, "Pro pakette" (masadan sipariş) önceki `reel-masa-qr` metninden alındı; ad `veri.js` içinde `siparisPaketi`.
- 5. sahne Menü Asistanı'nın çapraz satış önerisini gösterir (`qr-chatbot/includes/ajax-chat.php`). Sepetteki öneri (`ajax-sepet-upsell.php`) kural tabanlıdır, AI değildir.
- `reel-yilbasi.mp4` 1 Ocak 2027'den sonra eskir; sonrası için `reel-kalici.mp4`.
- Kalıcı sürümün sesinde havai fişek, 2027 dönüş tıkırtısı ve çıngırak yok (`muzik.py … kalici`); kalan katmanlar yılbaşı sürümüyle aynı seviyede.
