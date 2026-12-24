# reel-panel

"İşletme sahibinin gözünden QR menü paneli" reel'inin kaynağı (1080×1920, 30 fps).

- `index.html` + `sahne.js`: karenin tamamı `seek(t)` ile zamandan hesaplanır. Dosyayı tarayıcıda açmak canlı önizleme verir.
- `veri.js`: ekrandaki sayılar ve `ses.mp3`'ten ölçülen sahne zamanları.
- `arac/kare.mjs <klasör> <sn…>`: tek kareler. `arac/denetle.mjs <sn…>`: güvenli alan, en küçük yazı ve taşma ölçümü.

Durum: 0, 1, 3 ve 6. sahneler hazır, onay bekliyor.
