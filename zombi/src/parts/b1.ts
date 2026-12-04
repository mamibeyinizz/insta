import type {PartData} from './types';

// BÖLÜM 1. Altyazı = seslendirmenin whisper çıktısından düzeltilmiş metin (b1.captions.json ile hizalanır).
// `start/end` yalnızca whisper yokken yedek. Bileşenler ham saniye değil aşağıdaki `beats` adlarını okur.
export const B1: PartData = {
  part: 1,
  fallbackSaniye: 60,

  beats: {
    flash: 'h0+2.5', // Gün 30 flash-forward (4 kare)
    rewindEnd: 'h0+3.233', // flash (4 kare) + 18 karelik geri sayım
    callStart: 's1', panelIn: 's1', ambStart: 's4',
    mamakLabelIn: 's1+1.6', mamakLabelOut: 's3',
    blackout1: 's3+0.8', // "beni tanımıyor" → 0.3 sn kararma
    cut1: 'bosluk1', heartStart: 'bosluk1.end+0.05', // 0.4 sn tam sessizlik → kalp atışı
    impact1: 's5+0.6', // "Ama yürüyordu."
    gun1: 's7', metroStart: 's7+0.5', st1: 's8+0.1', st2: 's8+0.8', st3: 's8+1.3',
    sehirStart: 's9', busFire: 's9+0.9', sehirEnd: 'a3.end-0.1',
    gun2: 's10', gun3: 's12+1.0',
    busArrive: 's12+0.3', blackout2: 's12+0.3', pingStart: 's12+0.8', pingEnd: 's13+0.3',
    gun4: 's13', halveStart: 's13+0.4', halveEnd: 's13+2.4', darkStart: 's13+1.0', darkEnd: 's13+2.6',
    childStart: 's15', whiteDot: 's15+0.5', pulse1: 's15+1.2', pulse2: 's15+2.1', pulse3: 's15+3.0',
    hbOnly: 's15+1.1', silence: 'bosluk2', redDot: 'bosluk2.end', // 0.6 sn tam sessizlik → kırmızı + impact
    endStart: 's16', voiceEnd: 's16.end',
  },

  ambiyans: {file: 'drone_ambience.mp3', volume: 0.05, fadeIn: 0.5, duckDb: -6}, // -26 dB, konuşmada -6 dB
  // ham seste eklenen gerçek boşluklar (ses dahil her şey susar; sonraki zamanlar kayar)
  sesBosluklari: [
    {id: 'bosluk1', at: 15.55, sure: 0.4}, // “Kocam… beni tanımıyor.” hemen sonrası
    {id: 'bosluk2', at: 49.72, sure: 0.6}, // “…gözlerini” → kırmızı → “açana kadar”
  ],
  intentionalSilences: ['bosluk1', 'bosluk2'],
  sessizlikler: [
    {at: 'hbOnly', sure: 2.5, sfxOnly: true, haric: ['heartbeat.mp3']}, // 47–49.5: sadece kalp atışı
  ],
  saatler: [
    {from: 's1+1.6', to: 's2.end', text: '02:14'},
    {from: 's2.end', to: 's4+1.3', text: '02:15'},
    {from: 's4+1.3', to: 's6+0.4', text: '02:31'},
    {from: 's6+0.4', to: 'gun1', text: '06:00'},
    {from: 'gun1', to: 'gun2', text: '08:12'},
    {from: 'gun2', to: 'gun3', text: '03:40'},
    // Gün 3 için saat verilmedi → gösterilmez
    {from: 'gun4', to: 'childStart', text: '19:05'},
  ],
  glitchler: ['h0', 'flash', 'impact1', 'blackout2', 'halveStart', 'redDot', 's16+1.9'],

  subtitles: [
    {id: 'h0', start: 0.11, end: 2.64, gizli: true, text: 'Bu harita 30 gün boyunca güncellendi.'},
    {id: 'r1', start: 2.64, end: 5.36, text: 'Sonra güncelleyecek kimse kalmadı.'},
    {id: 's1', start: 5.36, end: 8.76, text: 'Ankara, Mamak, gece 02.14.'},
    {id: 's2', start: 8.76, end: 12.08, text: '112’ye gelen çağrı yalnızca 11 saniye sürdü.'},
    {id: 'a1', start: 12.08, end: 14.0, text: 'Arayan kadın tek bir şey söyledi.'},
    {id: 's3', start: 14.0, end: 15.72, text: '“Kocam beni tanımıyor.”'},
    {id: 's4', start: 15.72, end: 18.36, text: 'Ambulans geldiğinde adam nefes almıyordu.'},
    {id: 's5', start: 18.36, end: 19.36, text: 'Ama yürüyordu.'},
    {id: 's6', start: 19.36, end: 22.36, text: 'Sabah 6’da acil serviste 17 kişi vardı.'},
    {id: 'a2', start: 22.36, end: 24.0, text: 'Hiç biri kendinde değildi.'},
    {id: 's7', start: 24.0, end: 25.84, text: 'Gün 1, virüs metroya bindi.'},
    {id: 's8', start: 25.84, end: 27.84, text: 'Kızılay, Ulus, AŞTİ.'}, // whisper "Ulus açtı" duydu; "AŞTİ" olarak düzeltildi — dinleyip doğrula
    {id: 's9', start: 27.9, end: 30.44, text: 'O gün otogardan 60 şehre otobüs kalktı.'},
    {id: 'a3', start: 30.44, end: 31.68, text: 'Hiç biri durdurulmadı.'},
    {id: 's10', start: 31.68, end: 34.48, text: 'Gün 2, Konya, Kayseri, Eskişehir.'},
    {id: 's11', start: 34.48, end: 37.72, text: 'Gece 03.40’da Esenler Otogarı’nda bir otobüs vardı.'},
    {id: 's12', start: 37.72, end: 40.68, text: 'Kapı açıldığında koltuklarda kimse oturmuyordu.'},
    {id: 's13', start: 40.68, end: 43.48, text: 'Gün 4, Ankara’nın yarısı artık yaşamıyordu.'},
    {id: 's14', start: 43.48, end: 45.92, text: 'Herkes virüsün ısırıkla bulaştığını sanıyordu.'},
    {id: 's15', start: 45.92, end: 50.61, text: 'Ta ki İstanbul’da hiç ısırılmamış bir çocuk gözlerini açana kadar.'},
    {id: 's16', start: 50.61, end: 51.92, gizli: true, text: 'Bölüm 2, çöküş.'}, // son kartta altyazı gizli
  ],

  scenes: [
    {id: 'hook', kind: 'hook', from: 'h0', to: 's1', camera: [{at: 'h0', scale: 1, focus: 'turkiye'}]},
    {id: 'telefon', kind: 'call', from: 's1', to: 's4', camera: [
      {at: 's1-0.1', scale: 8, focus: 'mamak', sure: 0.1},
      {at: 's1', scale: 3, focus: 'mamak', sure: 10},
    ]},
    {id: 'ambulans', kind: 'ambulance', from: 's4', to: 's7', camera: [{at: 's4', scale: 3, focus: 'mamak', sure: 2}]},
    {id: 'gun1', kind: 'ankara', from: 's7', to: 's10', camera: [
      {at: 's7', scale: 3, focus: 'kizilay', sure: 1.2},
      {at: 's7+1.5', scale: 1.6, focus: 'ankara', sure: 8},
    ]},
    {id: 'gun2', kind: 'spread', from: 's10', to: 's13', camera: [
      {at: 's10', scale: 1, focus: 'turkiye'},
      {at: 's11+1.8', scale: 0, focus: 'istanbulAnkara', sure: 0.9}, // scale 0 = fit-to-bounds
      {at: 's12+2.4', scale: 1, focus: 'turkiye'},
    ]},
    {id: 'gun4', kind: 'collapse', from: 's13', to: 's15', camera: [{at: 's13', scale: 2.1, focus: 'ankara'}]},
    {id: 'cocuk', kind: 'child', from: 's15', to: 's16', camera: [{at: 's15', scale: 2.6, focus: 'istanbul'}]},
    {id: 'son', kind: 'endcard', from: 's16', to: 'end', camera: [{at: 's16', scale: 1, focus: 'turkiye'}]},
  ],

  // kayip = Gün 4'teki (hedefAt) enfeksiyon oranı. Senaryo parametresidir.
  provinceTimeline: [
    {il: 'Ankara', gun: 0, at: 'impact1', stil: 'merkez'}, // oran eğrisi: counters.ankaraOlu (Gün 4'te 0.5)
    {il: 'Kırıkkale', gun: 1, at: 'a3+0.1', kayip: 0.18, hedefAt: 'halveEnd'},
    {il: 'Çankırı', gun: 1, at: 'a3+0.5', kayip: 0.16, hedefAt: 'halveEnd'},
    {il: 'Konya', gun: 2, at: 's10+1.0', kayip: 0.12, hedefAt: 'halveEnd'},
    {il: 'Kayseri', gun: 2, at: 's10+1.7', kayip: 0.1, hedefAt: 'halveEnd'},
    {il: 'Eskişehir', gun: 2, at: 's10+2.4', kayip: 0.15, hedefAt: 'halveEnd'},
    {il: 'Kırşehir', gun: 3, at: 's12+1.4', kayip: 0.05, hedefAt: 'halveEnd'},
    {il: 'Aksaray', gun: 3, at: 's12+1.8', kayip: 0.05, hedefAt: 'halveEnd'},
    {il: 'Bolu', gun: 3, at: 's12+2.2', kayip: 0.05, hedefAt: 'halveEnd'},
    {il: 'İstanbul', gun: 4, at: 'redDot', stil: 'nokta'}, // dolgu YOK, tek nokta
  ],

  counters: [
    {id: 'gun', tur: 'step', kf: [{at: 's1', v: 0}, {at: 'gun1', v: 1}, {at: 'gun2', v: 2}, {at: 'gun3', v: 3}, {at: 'gun4', v: 4}]},
    {id: 'telefon', tur: 'duz', kf: [{at: 'callStart', v: 0}, {at: 'ambStart-0.5', v: 11}]}, // sahne boyunca lineer, saniyede bir artar
    {id: 'sehir', tur: 'lineer', kf: [{at: 'sehirStart', v: 0}, {at: 's9@60', v: 60}]},
    {id: 'ankaraOlu', tur: 'lineer', kf: [
      // Gün 0 = ACİL SERVİS sayacı (tek kaynak): 0 → 1 ambulans → 10 → 17 sabah 6
      {at: 's4+0.3', v: 0}, {at: 's4+0.6', v: 1}, {at: 's6', v: 1}, {at: 's6+1.2', v: 10}, {at: 's6.end-0.4', v: 17},
      {at: 'metroStart', v: 17}, {at: 'gun2', v: 230000}, {at: 'gun3', v: {oran: 0.14}},
      {at: 'gun4', v: {oran: 0.18}}, {at: 'halveEnd', v: {oran: 0.5}},
    ]},
  ],

  // dosya yoksa atlanır ve calculateMetadata eksikleri konsola listeler
  sfx: [
    {file: 'radio_static.mp3', at: 'h0', to: 'h0+0.6', volume: 0.126}, // -18 dB
    {file: 'impact_low.mp3', at: 'flash', volume: 0.9},
    {file: 'phone_beep.mp3', at: 's1+1.6', volume: 0.6},
    {file: 'heartbeat.mp3', at: 'heartStart', to: 'gun4', volume: 0.7, loop: true, rate: 1},
    {file: 'heartbeat.mp3', at: 'gun4', to: 'hbOnly', volume: 0.8, loop: true, rate: 1.3},
    {file: 'heartbeat.mp3', at: 'hbOnly', to: 'hbOnly+0.9', volume: 0.85, loop: true, rate: 1.5},
    {file: 'heartbeat.mp3', at: 'hbOnly+0.9', to: 'hbOnly+1.8', volume: 0.9, loop: true, rate: 1.75},
    {file: 'heartbeat.mp3', at: 'hbOnly+1.8', to: 'silence', volume: 0.95, loop: true, rate: 2},
    {file: 'siren_far.mp3', at: 's4+1.3', to: 'gun1', volume: 0.063, loop: true}, // -24 dB
    {file: 'impact_low.mp3', at: 'impact1', volume: 0.9},
    {file: 'impact_low.mp3', at: 's10+1.0', volume: 0.7},
    {file: 'impact_low.mp3', at: 's10+1.7', volume: 0.7},
    {file: 'impact_low.mp3', at: 's10+2.4', volume: 0.7},
    {file: 'bus_whoosh.mp3', at: 'busFire', volume: 0.7}, // çoklu otobüs motoru whoosh
    {file: 'bus_door.mp3', at: 'busArrive', volume: 0.8},
    {file: 'impact_low.mp3', at: 'halveStart', volume: 0.9},
    {file: 'impact_low.mp3', at: 'redDot', volume: 1},
    {file: 'drone_note_low.mp3', at: 'end-1.5', to: 'end', volume: 0.12}, // son 1.5 sn: ambiyans + düşük drone notası
  ],

  endCard: {
    baslik: 'BÖLÜM 2 · ÇÖKÜŞ',
    alt: 'Devamı için takip et',
    flashlar: ['s16+0.2', 's16+0.6', 's16+1.0'],
    flashKare: 6,
    sayacAtlama: {from: '4', to: '21', at: 's16+1.6'},
  },
};
