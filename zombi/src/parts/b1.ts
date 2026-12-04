import type {PartData} from './types';

// BÖLÜM 1 — SENARYO TASLAĞI. Altyazı metinleri sahne tariflerinden türetilmiş TASLAKTIR;
// `start/end` tahminidir. public/b1/voiceover.mp3 + b1.captions.json gelince whisper zamanları bunların yerine geçer.
// Diğer her şey (gün sayacı, il yayılması, sayaçlar, sahneler, sfx) bu cümle id'lerine bağlıdır.
export const B1: PartData = {
  part: 1,
  fallbackSaniye: 60,
  sessizlikler: [{at: 's16+1.8', sure: 0.6}],
  saatler: [
    {from: 's1', to: 's7', text: '02:14'},
    {from: 's11', to: 's12', text: '03:40'},
  ],
  glitchler: ['s0', 's0+2.5', 's5+2.0', 's11+2.5', 's13+0.5', 's16+2.4'],

  subtitles: [
    {id: 's0', start: 0.0, end: 3.9, gizli: true, text: 'Bu harita otuz gün boyunca güncellendi.'},
    {id: 's1', start: 4.0, end: 7.0, text: 'Gece 02.14. Mamak’tan 112’ye bir çağrı düştü.'},
    {id: 's2', start: 7.2, end: 9.4, text: 'Kadın fısıldıyordu.'},
    {id: 's3', start: 9.6, end: 12.0, text: '“Kocam… beni tanımıyor.”'},
    {id: 's4', start: 12.2, end: 14.4, text: 'Ambulans yola çıktı.'},
    {id: 's5', start: 14.6, end: 17.6, text: 'Nefes almıyordu. Ama yürüyordu.'},
    {id: 's6', start: 17.8, end: 20.0, text: 'Sabaha kadar acil servise on yedi kişi geldi.'},
    {id: 's7', start: 20.2, end: 23.8, text: 'Gün 1. Virüs metroyla Kızılay’a ulaştı.'},
    {id: 's8', start: 24.0, end: 26.6, text: 'Ama asıl felaket AŞTİ’ydi.'},
    {id: 's9', start: 26.8, end: 29.9, text: 'O gün otogardan altmış şehre otobüs kalktı.'},
    {id: 's10', start: 30.2, end: 34.0, text: 'Gün 2. Konya, Kayseri, Eskişehir…'},
    {id: 's11', start: 34.2, end: 37.6, text: 'Gece 03.40. Esenler Otogarı’na bir otobüs girdi.'},
    {id: 's12', start: 37.8, end: 40.2, text: 'Gün 3. Kırşehir, Aksaray, Bolu…'},
    {id: 's13', start: 40.4, end: 44.4, text: 'Gün 4. Ankara’nın yarısı artık insan değildi.'},
    {id: 's14', start: 44.6, end: 49.6, text: 'Hastaneler doldu. Telefonlar susmadı.'},
    {id: 's15', start: 50.2, end: 53.0, text: 'Hiç ısırılmamış bir çocuk…'},
    {id: 's16', start: 53.2, end: 56.0, text: 'İstanbul’da gözlerini açtı.'},
    // Son kart: altyazı GİZLİ. Başlangıcı son konuşma cümlesinden sonra türetilir (whisper ile de kayar).
    {id: 's17', start: 56.4, end: 60.4, gizli: true, text: 'BÖLÜM 2 · ÇÖKÜŞ'},
  ],

  scenes: [
    {id: 'hook', kind: 'hook', from: 's0', to: 's1', camera: [{at: 's0', scale: 1, focus: 'turkiye'}]},
    {id: 'telefon', kind: 'call', from: 's1', to: 's4', camera: [
      {at: 's1-0.1', scale: 8, focus: 'mamak', sure: 0.1}, // rewind sonrası sert kesme: Mamak'a 8x
      {at: 's1', scale: 3, focus: 'mamak', sure: 8}, // 8 → 3, Mamak'a sabit
    ]},
    {id: 'ambulans', kind: 'ambulance', from: 's4', to: 's7', camera: [{at: 's4', scale: 3, focus: 'mamak', sure: 8}]},
    {id: 'gun1', kind: 'ankara', from: 's7', to: 's10', camera: [
      {at: 's7', scale: 3, focus: 'kizilay', sure: 1.2},
      {at: 's7+1.5', scale: 1.6, focus: 'ankara', sure: 8},
    ]},
    {id: 'gun2', kind: 'spread', from: 's10', to: 's13', camera: [
      {at: 's10', scale: 1, focus: 'turkiye'},
      {at: 's11+1.4', scale: 4.2, focus: 'istanbul', sure: 0.9}, // Esenler'e hızlı zoom
      {at: 's12', scale: 1, focus: 'turkiye'},
    ]},
    {id: 'gun4', kind: 'collapse', from: 's13', to: 's15', camera: [{at: 's13', scale: 2.1, focus: 'ankara'}]},
    {id: 'cocuk', kind: 'child', from: 's15', to: 's17', camera: [{at: 's15', scale: 3, focus: 'istanbul'}]},
    {id: 'son', kind: 'endcard', from: 's17', to: 'end', camera: [{at: 's17', scale: 1, focus: 'turkiye'}]},
  ],

  provinceTimeline: [
    {il: 'Ankara', gun: 0, at: 's6', stil: 'merkez'},
    {il: 'Kırıkkale', gun: 1, at: 's8+0.2', kayip: 0.1},
    {il: 'Çankırı', gun: 1, at: 's8+0.5', kayip: 0.1},
    {il: 'Konya', gun: 2, at: 's10+1.6', kayip: 0.08},
    {il: 'Kayseri', gun: 2, at: 's10+2.2', kayip: 0.08},
    {il: 'Eskişehir', gun: 2, at: 's10+2.8', kayip: 0.08},
    {il: 'Kırşehir', gun: 3, at: 's12+0.6', kayip: 0.05},
    {il: 'Aksaray', gun: 3, at: 's12+1.0', kayip: 0.05},
    {il: 'Bolu', gun: 3, at: 's12+1.4', kayip: 0.05},
    {il: 'İstanbul', gun: 4, at: 's16+2.4', stil: 'nokta'}, // dolgu YOK, tek nokta
  ],

  counters: [
    {id: 'gun', tur: 'step', kf: [{at: 's1', v: 0}, {at: 's7', v: 1}, {at: 's10', v: 2}, {at: 's12', v: 3}, {at: 's13', v: 4}]},
    {id: 'telefon', tur: 'lineer', kf: [{at: 's1', v: 3}, {at: 's3.end', v: 11}]}, // 112 · 00:03 → 00:11
    {id: 'acil', tur: 'lineer', kf: [{at: 's4+1.0', v: 1}, {at: 's6.end', v: 17}]},
    {id: 'sehir', tur: 'lineer', kf: [{at: 's9', v: 0}, {at: 's9+2.5', v: 60}]},
    {id: 'ankaraOlu', tur: 'lineer', kf: [
      {at: 's5+1.0', v: 0}, {at: 's5+1.1', v: 1}, {at: 's6.end', v: 17},
      {at: 's7+6', v: {oran: 0.01}}, {at: 's10', v: {oran: 0.05}}, {at: 's12', v: {oran: 0.14}},
      {at: 's13', v: {oran: 0.18}}, {at: 's13+3.5', v: {oran: 0.5}}, // hızla yarıya
    ]},
  ],

  sfx: [
    {file: 'drone_ambience.mp3', at: 's0', to: 'end', volume: 0.063, loop: true}, // -24 dB
    {file: 'radio_static.mp3', at: 's0+2.5', to: 's1', volume: 0.5},
    {file: 'phone_beep.mp3', at: 's1', volume: 0.6},
    {file: 'heartbeat.mp3', at: 's3+1.0', to: 's13', volume: 0.7, loop: true, rate: 1},
    {file: 'heartbeat.mp3', at: 's13', to: 's15', volume: 0.8, loop: true, rate: 1.35},
    {file: 'siren_far.mp3', at: 's4', to: 's7', volume: 0.45, loop: true},
    {file: 'impact_low.mp3', at: 's5+2.0', volume: 0.9},
    {file: 'impact_low.mp3', at: 's10+1.6', volume: 0.7},
    {file: 'impact_low.mp3', at: 's10+2.2', volume: 0.7},
    {file: 'impact_low.mp3', at: 's10+2.8', volume: 0.7},
    {file: 'bus_door.mp3', at: 's11+2.3', volume: 0.8},
    {file: 'impact_low.mp3', at: 's13+0.5', volume: 0.9},
    {file: 'impact_low.mp3', at: 's16+2.4', volume: 1},
  ],

  endCard: {
    baslik: 'BÖLÜM 2 · ÇÖKÜŞ',
    alt: 'Devamı için takip et',
    flashlar: ['s17+1.4', 's17+1.9', 's17+2.4'], // her biri flashKare kare
    flashKare: 6,
    sayacAtlama: {from: '04', to: '21', at: 's17+3.3'},
  },
};
