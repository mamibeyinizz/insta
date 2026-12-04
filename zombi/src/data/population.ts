// TÜİK ADNKS 2025 (31.12.2025). null = doğrulanmış veri yok (sayaç o ili 0 sayar, uydurma yok).
// Kaynaklar: Türkiye/Ankara kullanıcı; diğerleri TÜİK sonuçlarını aktaran haber/nüfus siteleri (TÜİK tablosundan teyit edilmedi).
export const TURKIYE_NUFUS = 86092168;
export const POPULATION: Record<string, number | null> = {
  Ankara: 5910320,
  İstanbul: 15754053, // gazeteankara.com.tr
  Konya: 2343409, // sarisivat.com
  Kayseri: 1458991, // haber.net
  Eskişehir: 927956, // haber.net
  Kırşehir: 242777, // haber.net
  Aksaray: 441136, // nufusune.com, yenigungazete.com
  Kırıkkale: 282830, // nufusune.com
  Çankırı: 200549, // nufusune.com, haberci18.com
  Bolu: null, // tek kaynakta 327.173 görüldü, doğrulanamadı
};
