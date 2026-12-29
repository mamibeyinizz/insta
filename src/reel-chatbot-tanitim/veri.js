/* Zamanlar: ses.mp3'teki cümle başları + arac/muzik.py'nin cümle aralarına eklediği sessizlik (BOSLUK ile aynı olmalı). */
const SURE=39.5;
const S=[0,6.13,10.77,13.88,16.67,20.19,22.78,25.46,28.56,32.22,36.05];                       /* cümle başları */
const M=[5.72,10.32,13.36,16.2,19.62,22.28,24.95,28.02,31.68,35.52];                            /* geçiş başları */
const ACILIS=[['Bir garson her|masaya yetişemez.',-1,2.18],['AI Menü Asistanı her|masayla ilgilenebilir.',2.18,M[0]]];   /* [metin, giriş, çıkış] */
const BASLIK=['Alerjeni de saati de|yanıtlar.','Turiste kendi|dilinde.','Yanına içecek|önerir.','Onayla gönderir.','Tükendi.','Çağrı iletir.','Ekip devralır.','Ne sorulduğunu|görün.','Adı ve rengi|sizden.'];
/* İkonlar modules/qr-chatbot/includes/class-ayarlar.php galerisinden birebir */
const cz=p=>`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IK={
 glint:'<svg class="i" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5.2Q13.6 10.4 18.8 12Q13.6 13.6 12 18.8Q10.4 13.6 5.2 12Q10.4 10.4 12 5.2ZM12 8.6Q11.3 11.3 8.6 12Q11.3 12.7 12 15.4Q12.7 12.7 15.4 12Q12.7 11.3 12 8.6Z"/></svg>',
 chef:cz('<path d="M7.2 11c-1.3 0-2.4-1.1-2.4-2.5 0-1.3 1-2.4 2.3-2.5.5-1.6 2-2.7 3.7-2.7 1.4 0 2.6.7 3.3 1.8.5-.3 1.1-.5 1.8-.5 1.5 0 2.7 1.2 2.7 2.8 0 1.4-1 2.5-2.4 2.8"/><path d="M7 11h10v3.2H7z"/><path d="M8 14.2h8V19H8z"/>'),
 bell:cz('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>'),
 receipt:cz('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>'),
 food:cz('<path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10"/>'),
 list:cz('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
 plus:cz('<path d="M12 5v14M5 12h14"/>'),ok:cz('<path d="M9 6l6 6-6 6"/>'),
 gonder:cz('<path d="M12 19V5M5 12l7-7 7 7"/>').replace('1.75','2.4'),tik:cz('<path d="M5 12.5l4.5 4.5L19 7.5"/>').replace('1.75','3')};
const BAYRAK={
 tr:'<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#D63B3B"/><circle cx="25" cy="30" r="14" fill="#fff"/><circle cx="29" cy="30" r="11" fill="#D63B3B"/><path fill="#fff" d="M46 30l-9.4 3 5.8-8v10l-5.8-8z"/></svg>',
 en:'<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#23386b"/><path d="M0 0L60 60M60 0L0 60" stroke="#fff" stroke-width="11"/><path d="M0 0L60 60M60 0L0 60" stroke="#D63B3B" stroke-width="4"/><path d="M30 0V60M0 30H60" stroke="#fff" stroke-width="18"/><path d="M30 0V60M0 30H60" stroke="#D63B3B" stroke-width="10"/></svg>'};
