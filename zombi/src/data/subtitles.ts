// Altyazı blokları [başla, bitir] sn. `konusma`: bloktaki her cümlenin ses dosyasındaki gerçek
// konuşma aralığı (ffmpeg silencedetect ile çıkarıldı). Verilmezse cümleler karakter oranıyla bölünür.
export type Block = {blok: [number, number]; metin: string; konusma?: [number, number][]};

export const SUBTITLE_BLOCKS: Block[] = [
  {blok: [0, 5], metin: 'Her şey Ankara Mamak’ta, gece 02.14’te tek bir ambulans çağrısıyla başladı.', konusma: [[2.03, 5.5]]},
  {blok: [5, 12], metin: 'Saldırgan bir hasta, bir hemşireyi ısırdı. Sabaha kadar acil serviste on yedi kişi daha vardı.', konusma: [[6.0, 8.48], [8.97, 12.09]]},
  {blok: [12, 20], metin: 'Gün 1. Virüs metroyla Kızılay’a ulaştı. Ama asıl felaket AŞTİ’ydi. O gün otogardan altmış şehre otobüs kalktı.', konusma: [[12.9, 16.0], [16.37, 18.15], [18.65, 21.4]]},
  {blok: [20, 28], metin: 'Gün 2. Konya, Kayseri, Eskişehir… Gece yarısı ilk vaka İstanbul’da, Esenler Otogarı’nda görüldü.', konusma: [[22.1, 25.35], [25.78, 29.33]]},
  {blok: [28, 36], metin: 'Gün 4. Köprüler kapatıldı, ama Marmaray açık kaldı. On altı milyonluk şehir yetmiş iki saatte düştü.', konusma: [[30.04, 33.96], [34.45, 37.28]]},
  {blok: [36, 44], metin: 'Gün 9. İzmir, Antalya, Adana… Sahil şehirleri birer birer karardı.', konusma: [[37.88, 40.9], [41.28, 43.54]]},
  {blok: [44, 52], metin: 'Ama Karadeniz’in dağları ve Doğu’nun kışı virüsü yavaşlattı. Gün 21’de Türkiye’nin yüzde sekseni kaybedilmişti.', konusma: [[44.0, 47.52], [47.99, 51.29]]},
  {blok: [52, 60], metin: 'Gün 30. Kapadokya’nın yeraltı şehirlerinden bir telsiz sinyali geldi. Biri hâlâ hayattaydı… Devamı, bir sonraki bölümde.', konusma: [[51.8, 56.22], [56.7, 58.06], [58.6, 60.6]]},
];

export type Sentence = {start: number; end: number; text: string};

const splitSentences = (t: string): string[] => {
  const parts = t.split(/(?<=[.!?…])\s+/);
  const out: string[] = [];
  for (const p of parts) {
    if (out.length && out[out.length - 1].length < 10) out[out.length - 1] += ' ' + p; // "Gün 1." → sonrakiyle birleş
    else out.push(p);
  }
  return out;
};

export const buildSentences = (blocks: Block[]): Sentence[] =>
  blocks.flatMap(({blok, metin, konusma}) => {
    const s = splitSentences(metin);
    if (konusma && konusma.length === s.length) return s.map((text, i) => ({text, start: konusma[i][0], end: konusma[i][1]}));
    const total = s.reduce((a, x) => a + x.length, 0);
    let acc = blok[0];
    return s.map((text) => {
      const d = ((blok[1] - blok[0]) * text.length) / total;
      const r = {text, start: acc, end: acc + d};
      acc += d;
      return r;
    });
  });
