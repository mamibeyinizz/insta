// BÖLÜM 1 — yayılma senaryosu. Sonraki bölümler için sadece bu dosya (+ subtitles.ts) değişir.
// İl adları GeoJSON'daki adlarla birebir aynı olmalı (Afyon = Afyonkarahisar).

export type Il = {il: string; enfekteGun: number | null}; // null = hiç enfekte olmaz

const g = (gun: number | null, ...iller: string[]): Il[] => iller.map((il) => ({il, enfekteGun: gun}));

export const TIMELINE: Il[] = [
  ...g(0, 'Ankara'),
  ...g(2, 'Konya', 'Kayseri', 'Eskişehir', 'Kırıkkale'),
  ...g(3, 'İstanbul', 'Kocaeli'),
  ...g(4, 'Bursa', 'Sakarya', 'Bolu', 'Yalova', 'Bilecik'),
  // İç Anadolu kalanı + Marmara/Ege iç kesim (karayolu komşuluğu): 5–7
  ...g(5, 'Tekirdağ', 'Düzce', 'Çankırı', 'Kırşehir', 'Aksaray', 'Afyon', 'Kütahya'),
  ...g(6, 'Yozgat', 'Karaman', 'Niğde', 'Uşak', 'Balıkesir', 'Edirne', 'Kırklareli'),
  ...g(7, 'Çanakkale', 'Sivas', 'Çorum'),
  ...g(8, 'İzmir', 'Antalya', 'Manisa', 'Denizli', 'Burdur', 'Isparta', 'Karabük'),
  ...g(9, 'Adana', 'Mersin', 'Aydın', 'Muğla', 'Amasya', 'Tokat'),
  // Güney / Güneydoğu hattı (Adana–Gaziantep otoyolu)
  ...g(10, 'Osmaniye', 'Kastamonu'),
  ...g(11, 'Hatay', 'Kahramanmaraş'),
  ...g(12, 'Gaziantep', 'Zonguldak'),
  ...g(13, 'Kilis', 'Samsun', 'Bartın'),
  ...g(14, 'Adıyaman', 'Malatya', 'Şanlıurfa', 'Sinop'),
  // Karadeniz kıyısı 12–18
  ...g(15, 'Ordu', 'Erzincan'),
  ...g(16, 'Giresun', 'Elazığ', 'Diyarbakır'),
  ...g(17, 'Trabzon', 'Tunceli'),
  ...g(18, 'Rize', 'Artvin', 'Gümüşhane', 'Bingöl', 'Mardin', 'Batman'),
  // Doğu Anadolu 15–21
  ...g(19, 'Siirt', 'Bayburt'),
  ...g(20, 'Muş', 'Şırnak'),
  ...g(21, 'Bitlis', 'Van', 'Ağrı', 'Iğdır'),
  // Gün 30'da hâlâ gri
  ...g(null, 'Erzurum', 'Kars', 'Ardahan', 'Hakkari', 'Nevşehir'),
];

// Gün sayacı anahtar kareleri [saniye, gün] — ses metnindeki "Gün N" anlarına oturtuldu, aralar lineer.
export const DAY_KEYFRAMES: [number, number][] = [
  [0, 0], [12.9, 1], [22.1, 2], [30.0, 4], [37.9, 9], [48.0, 21], [51.8, 30], [60, 30],
];

// Mamak / ilk vaka noktası. Bu saniyeye kadar kimse kırmızı olmaz (giriş sahnesi).
export const ORIGIN = {etiket: 'MAMAK · 02:14', lon: 32.915, lat: 39.9275, introBitisSn: 5};

// AŞTİ → otobüs rotaları (sn cinsinden başlangıç/süre). vurgulu = ana rota.
export const ASTI = {lon: 32.8285, lat: 39.9189};
export const ROTALAR: {il: string; basla: number; sure: number; vurgulu?: boolean; hedef?: [number, number]}[] = [
  {il: 'İzmir', basla: 12.8, sure: 2.6},
  {il: 'Antalya', basla: 13.5, sure: 2.6},
  {il: 'Adana', basla: 14.2, sure: 2.4},
  {il: 'Konya', basla: 14.9, sure: 1.8},
  {il: 'Kayseri', basla: 15.5, sure: 1.8},
  {il: 'Samsun', basla: 16.2, sure: 2.3},
  {il: 'Trabzon', basla: 16.9, sure: 2.8},
  {il: 'Diyarbakır', basla: 17.6, sure: 2.8},
  // Ankara → İstanbul (Esenler Otogarı), 20–28 sahnesi
  {il: 'İstanbul', basla: 22.3, sure: 3.8, vurgulu: true, hedef: [28.89, 41.04]},
];

export const KAR_BARIYERI_ILLERI = [
  // Karadeniz
  'Zonguldak', 'Bartın', 'Kastamonu', 'Sinop', 'Samsun', 'Ordu', 'Giresun', 'Trabzon', 'Rize', 'Artvin', 'Gümüşhane', 'Bayburt',
  // Doğu
  'Erzurum', 'Erzincan', 'Kars', 'Ardahan', 'Ağrı', 'Iğdır', 'Van', 'Hakkari', 'Bitlis', 'Muş', 'Bingöl', 'Tunceli', 'Şırnak',
];
export const KAR_SURESI: [number, number] = [43.5, 53]; // sn
export const SINYAL_ILI = 'Nevşehir';
export const SINYAL_BASLA = 51.8;
export const SARSINTI_SN = 26.1; // İstanbul'a varış
export const GLITCH_SN = [5.0, 26.1, 37.9, 51.8];
export const SEGMENT_METINLERI = {
  yetmisIkiSaat: {metin: '72 SAAT', aralik: [30.5, 36.5] as [number, number]},
  devam: {metin: "DEVAMI BÖLÜM 2'DE", baslangic: 58},
};
