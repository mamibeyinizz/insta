import type {PartData} from './types';

// BÖLÜM 1. Altyazı metni = seslendirmenin whisper çıktısından düzeltilmiş hali (b1.captions.json ile hizalanır).
// `start/end` yalnızca whisper yokken kullanılan yedek zamanlardır. Her şey cümle id'lerine ve aşağıdaki
// `beats` adlarına bağlıdır: bileşenler ham saniye değil beat adı okur.
export const B1: PartData = {
  part: 1,
  fallbackSaniye: 60,

  beats: {
    flash: 'h0+2.5', // Gün 30 flash-forward (4 kare)
    rewindEnd: 'r1+1.5', // rewind bitişi → Gün 0
    callStart: 's1', ambStart: 's4',
    blackout1: 's3+0.8', // "beni tanımıyor" → 0.3 sn kararma + kalp atışı
    impact1: 's5+0.2', // "Ama yürüyordu."
    gun1: 's7', metroStart: 's7+0.5', st1: 's8+0.1', st2: 's8+0.8', st3: 's8+1.3',
    sehirStart: 's9', busFire: 's9+0.9', sehirEnd: 'a3.end-0.1',
    gun2: 's10',
    busArrive: 's12', blackout2: 's12+0.5', pingStart: 's12+1.3', pingEnd: 's13+0.3',
    gun4: 's13', halveStart: 's13+0.4', halveEnd: 's13+2.4', darkStart: 's13+1.0', darkEnd: 's13+2.6',
    childStart: 's15', whiteDot: 's15+0.5', pulse1: 's15+1.0', pulse2: 's15+1.8', pulse3: 's15+2.6', redDot: 's15+3.5',
    endStart: 's16',
  },

  sessizlikler: [{at: 's15+2.9', sure: 0.6, sfxOnly: true}], // kırmızıya dönüşten önce SFX kesilir (anlatıcı susmaz: ara boşluk yok)
  saatler: [
    {from: 's1', to: 'gun1', text: '02:14'},
    {from: 's11', to: 'gun4', text: '03:40'},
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
      {at: 's1-0.1', scale: 8, focus: 'mamak', sure: 0.1}, // Mamak'a sabit 8x
      {at: 's1', scale: 3, focus: 'mamak', sure: 10}, // 8 → 3
    ]},
    {id: 'ambulans', kind: 'ambulance', from: 's4', to: 's7', camera: [{at: 's4', scale: 3, focus: 'mamak', sure: 2}]},
    {id: 'gun1', kind: 'ankara', from: 's7', to: 's10', camera: [
      {at: 's7', scale: 3, focus: 'kizilay', sure: 1.2},
      {at: 's7+1.5', scale: 1.6, focus: 'ankara', sure: 8},
    ]},
    {id: 'gun2', kind: 'spread', from: 's10', to: 's13', camera: [
      {at: 's10', scale: 1, focus: 'turkiye'},
      {at: 's11+1.5', scale: 4.2, focus: 'istanbul', sure: 0.9},
      {at: 's12+2.4', scale: 1, focus: 'turkiye'},
    ]},
    {id: 'gun4', kind: 'collapse', from: 's13', to: 's15', camera: [{at: 's13', scale: 2.1, focus: 'ankara'}]},
    {id: 'cocuk', kind: 'child', from: 's15', to: 's16', camera: [{at: 's15', scale: 3, focus: 'istanbul'}]},
    {id: 'son', kind: 'endcard', from: 's16', to: 'end', camera: [{at: 's16', scale: 1, focus: 'turkiye'}]},
  ],

  provinceTimeline: [
    {il: 'Ankara', gun: 0, at: 's5+0.2', stil: 'merkez'},
    {il: 'Kırıkkale', gun: 1, at: 'a3+0.1', kayip: 0.1},
    {il: 'Çankırı', gun: 1, at: 'a3+0.5', kayip: 0.1},
    {il: 'Konya', gun: 2, at: 's10+1.0', kayip: 0.08},
    {il: 'Kayseri', gun: 2, at: 's10+1.7', kayip: 0.08},
    {il: 'Eskişehir', gun: 2, at: 's10+2.4', kayip: 0.08},
    {il: 'Kırşehir', gun: 3, at: 's12+1.4', kayip: 0.05},
    {il: 'Aksaray', gun: 3, at: 's12+1.8', kayip: 0.05},
    {il: 'Bolu', gun: 3, at: 's12+2.2', kayip: 0.05},
    {il: 'İstanbul', gun: 4, at: 'redDot', stil: 'nokta'}, // dolgu YOK, tek nokta
  ],

  counters: [
    {id: 'gun', tur: 'step', kf: [{at: 's1', v: 0}, {at: 'gun1', v: 1}, {at: 'gun2', v: 2}, {at: 's12+1.0', v: 3}, {at: 'gun4', v: 4}]},
    {id: 'telefon', tur: 'lineer', kf: [{at: 's2', v: 0}, {at: 's2.end', v: 11}]}, // "yalnızca 11 saniye"
    {id: 'acil', tur: 'lineer', kf: [{at: 's6+0.5', v: 1}, {at: 's6.end-0.4', v: 17}]},
    {id: 'sehir', tur: 'lineer', kf: [{at: 'sehirStart', v: 0}, {at: 'sehirStart+1.8', v: 60}]},
    {id: 'ankaraOlu', tur: 'lineer', kf: [
      {at: 'impact1', v: 0}, {at: 'impact1+0.1', v: 1}, {at: 's6.end', v: 17},
      {at: 'gun1', v: {oran: 0.01}}, {at: 'gun2', v: {oran: 0.05}}, {at: 's12+1.0', v: {oran: 0.14}},
      {at: 'gun4', v: {oran: 0.18}}, {at: 'halveEnd', v: {oran: 0.5}}, // hızla yarıya
    ]},
  ],

  sfx: [
    {file: 'drone_ambience.mp3', at: 'h0', to: 'end', volume: 0.063, loop: true}, // -24 dB
    {file: 'radio_static.mp3', at: 'flash', to: 'rewindEnd', volume: 0.5},
    {file: 'phone_beep.mp3', at: 's1', volume: 0.6},
    {file: 'heartbeat.mp3', at: 'blackout1', to: 'gun4', volume: 0.7, loop: true, rate: 1},
    {file: 'heartbeat.mp3', at: 'gun4', to: 'childStart', volume: 0.8, loop: true, rate: 1.35},
    {file: 'siren_far.mp3', at: 's4', to: 'gun1', volume: 0.45, loop: true},
    {file: 'impact_low.mp3', at: 'impact1', volume: 0.9},
    {file: 'impact_low.mp3', at: 's10+1.0', volume: 0.7},
    {file: 'impact_low.mp3', at: 's10+1.7', volume: 0.7},
    {file: 'impact_low.mp3', at: 's10+2.4', volume: 0.7},
    {file: 'bus_door.mp3', at: 'busArrive', volume: 0.8},
    {file: 'impact_low.mp3', at: 'halveStart', volume: 0.9},
    {file: 'impact_low.mp3', at: 'redDot', volume: 1},
  ],

  endCard: {
    baslik: 'BÖLÜM 2 · ÇÖKÜŞ',
    alt: 'Devamı için takip et',
    flashlar: ['s16+0.3', 's16+0.75', 's16+1.2'], // her biri 6 kare
    flashKare: 6,
    sayacAtlama: {from: '04', to: '21', at: 's16+1.9'},
  },
};
