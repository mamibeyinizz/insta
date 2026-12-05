import type {PartData} from './types';
import {B2_CITY} from './b2.config';

// BÖLÜM 2 — ÇÖKÜŞ. Altyazı = whisper transkripti (b2.captions.json) düzeltilmiş hali.
// `start/end` yalnızca whisper yokken yedek; bileşenler beat adlarını okur.
// Sahne modu: 'scene' (noir animasyon) | 'map' (coğrafi yayılma). Bkz. B2_SCENES.
export const B2: PartData = {
  part: 2,
  fallbackSaniye: 62,
  sfxFallback: true,

  beats: {
    rise: 'c1@ve', // "ve bu, her şeyi değiştirdi" → çocuk doğrulur
    gun5: 'g5', gun7: 'g7', bursaGun: 'g6', gun12: 'g12', gun14: 'g14', gun21: 'g21',
    bridgeOff: 'k1+0.25', // 3 köprü, 10 kare arayla
    trainStart: 'v1', trainRed: 'v1+1.2', trainFigure: 'g7-1.1', trainCut: 'g7-0.25',
    istWave0: 'g7+0.3', istWave1: 'i1.end-0.2', saat72: 'i1@düştü',
    yorum: 'b1s', lampsOff: 'u1', lampsEnd: 'a1.end',
    izmir: 's1@izmir', antalya: 's1@antalya', adana: 's1@adana', coastEnd: 'g14-0.2',
    radioSweep: 'g14+0.2', radioOff: 'r1@sustu', silence: 'radyo_sustu', silenceEnd: 'radyo_sustu.end',
    pct80: 'g21@80i',
    walkie: 't1', buraya: 't3', gelmeyin: 't3@gelmeyin',
    endStart: 'e1', voiceEnd: 'e1.end',
  },

  // ham ses saniyesi (whisper): "sustu" sonu 40.28, "Buraya" başı 53.60
  sesBosluklari: [
    {id: 'radyo_sustu', at: 40.28, sure: 1.0},
    {id: 'gelmeyin_oncesi', at: 53.6, sure: 0.5},
  ],
  intentionalSilences: ['radyo_sustu', 'gelmeyin_oncesi'],
  ambiyans: {file: 'drone_ambience.mp3', volume: 0.045, fadeIn: 0.02, duckDb: -6},
  sessizlikler: [],
  saatler: [{from: 'g14', to: 'radyo_sustu', text: '21:00'}],
  glitchler: [],

  subtitles: [
    {id: 'c1', start: 0.07, end: 5.68, text: 'İstanbul’daki o çocuk hiç ısırılmamıştı ve bu her şeyi değiştirdi.'},
    {id: 'g5', start: 5.68, end: 7.37, text: 'Gün 5.'},
    {id: 'k1', start: 7.37, end: 10.56, text: 'Köprüler kapatıldı ama Marmaray açık kaldı.'},
    {id: 'v1', start: 10.56, end: 13.56, text: 'Virüs, Boğaz’ın altından Anadolu’ya geçti.'},
    {id: 'g7', start: 13.56, end: 14.96, text: 'Gün 7.'},
    {id: 'i1', start: 14.96, end: 18.16, text: '16 milyonluk şehir 72 saatte düştü.'},
    {id: 'b1s', start: 18.16, end: 21.28, text: `Sizin en çok sorduğunuz şehir: ${B2_CITY.name}.`},
    {id: 'g6', start: 21.28, end: 22.51, text: `Gün ${B2_CITY.day}.`},
    {id: 'u1', start: 22.51, end: 25.44, text: B2_CITY.sceneLine},
    {id: 'a1', start: 25.44, end: 28.0, text: 'Aşağıdaki şehirde artık kimse yoktu.'},
    {id: 'g12', start: 28.25, end: 29.46, text: 'Gün 12.'},
    {id: 's1', start: 29.46, end: 34.44, text: 'İzmir, Antalya, Adana… sahil şehirleri birer birer karardı.'},
    {id: 'g14', start: 34.44, end: 35.34, text: 'Gün 14.'},
    {id: 'y1', start: 35.34, end: 37.48, text: 'Devletin son yayını yapıldı.'},
    {id: 'r1', start: 37.48, end: 40.28, text: 'Sonra bütün radyolar sustu…'},
    {id: 'r2', start: 40.28, end: 44.08, text: '…ama Karadeniz’in dağları ve Doğu’nun kışı virüsü yavaşlattı.'},
    {id: 'g21', start: 44.08, end: 47.64, text: 'Gün 21’de Türkiye’nin %80’i kaybedilmişti.'},
    {id: 't1', start: 47.64, end: 50.68, text: 'Sonra Kapadokya’dan bir telsiz sinyali geldi.'},
    {id: 't2', start: 50.68, end: 53.6, text: 'Aynı mesajı tekrar tekrar söylüyordu.'},
    {id: 't3', start: 53.6, end: 55.6, text: '“Buraya… gelmeyin.”'},
    {id: 'e1', start: 55.6, end: 58.02, gizli: true, text: 'Bölüm 3, Son Sığınak.'},
  ],

  scenes: [
    {id: 'S1', kind: 'generic', from: 'c1', to: 'g5', camera: []},
    {id: 'S2', kind: 'generic', from: 'g5', to: 'v1', camera: []},
    {id: 'S3', kind: 'generic', from: 'v1', to: 'g7', camera: []},
    {id: 'S4', kind: 'generic', from: 'g7', to: 'b1s', camera: []},
    {id: 'S5', kind: 'generic', from: 'b1s', to: 'g12', camera: []},
    {id: 'S6', kind: 'generic', from: 'g12', to: 'g14', camera: []},
    {id: 'S7', kind: 'generic', from: 'g14', to: 'radyo_sustu.end', camera: []},
    {id: 'S8', kind: 'generic', from: 'radyo_sustu.end', to: 't1', camera: []},
    {id: 'S9', kind: 'generic', from: 't1', to: 'e1', camera: []},
    {id: 'S10', kind: 'endcard', from: 'e1', to: 'end', camera: []},
  ],
  provinceTimeline: [], // B2 oranları: b2.rates.ts (il bazlı keyframe, hedefler çözücüyle)

  counters: [
    // Bursa sahnesi geri dönüş: üst sayaç 7'de kalır, kartta "GÜN 6" (kullanıcı kararı)
    {id: 'gun', tur: 'step', kf: [{at: 'c1', v: 4}, {at: 'g5', v: 5}, {at: 'g7', v: 7}, {at: 'g12', v: 12}, {at: 'g14', v: 14}, {at: 'g21', v: 21}]},
    {id: 'saat72', tur: 'duz', kf: [{at: 'g7', v: 0}, {at: 'i1@düştü', v: 72}]},
  ],

  // dosya yoksa _fallback/ (prosedürel, telefonda duyulur); o da yoksa atlanır
  sfx: [
    {file: 'monitor_flatline_short.mp3', at: 'c1+0.3', to: 'c1+0.7', volume: 0.5},
    {file: 'monitor_beep.mp3', at: 'c1+0.75', to: 'g5', volume: 0.35, loop: true},
    {file: 'heartbeat.mp3', at: 'rise', to: 'g5', volume: 0.6, loop: true},
    {file: 'impact_low.mp3', at: 'rise', volume: 0.8},
    {file: 'bridge_barrier_slam.mp3', at: 'k1+0.25', volume: 0.6},
    {file: 'bridge_barrier_slam.mp3', at: 'k1+0.583', volume: 0.6},
    {file: 'bridge_barrier_slam.mp3', at: 'k1+0.917', volume: 0.6},
    {file: 'train_tunnel_rush.mp3', at: 'trainStart', to: 'trainCut', volume: 0.5, loop: true},
    {file: 'impact_low.mp3', at: 'g7', volume: 0.8},
    {file: 'radio_tune_sweep.mp3', at: 'radioSweep', to: 'radioOff', volume: 0.35, loop: true},
    {file: 'radio_static.mp3', at: 'y1+0.3', to: 'y1+0.6', volume: 0.4},
    {file: 'radio_static.mp3', at: 'y1+0.9', to: 'y1+1.2', volume: 0.4},
    {file: 'radio_static.mp3', at: 'y1+1.5', to: 'y1+1.8', volume: 0.4},
    {file: 'wind_cold.mp3', at: 'silenceEnd', to: 'walkie', volume: 0.45, loop: true},
    {file: 'walkie_squelch.mp3', at: 't1+0.4', volume: 0.6},
    {file: 'walkie_squelch.mp3', at: 't2', volume: 0.6},
    {file: 'walkie_squelch.mp3', at: 'buraya-0.05', volume: 0.6},
    {file: 'heartbeat.mp3', at: 't2', to: 'gelmeyin_oncesi', volume: 0.6, loop: true},
    {file: 'impact_low.mp3', at: 'gelmeyin', volume: 0.8},
    {file: 'drone_note_low.mp3', at: 'end-1.5', to: 'end', volume: 0.05},
  ],

  endCard: {baslik: 'BÖLÜM 3 · SON SIĞINAK', alt: 'Devamı için takip et', flashlar: ['e1+0.2', 'e1+0.6', 'e1+1.0'], flashKare: 6, sayacAtlama: {from: '21', to: '21', at: 'e1'}},
};

export type SceneMode = 'scene' | 'map';
export const B2_SCENES: Record<string, SceneMode> = {S1: 'scene', S2: 'scene', S3: 'scene', S4: 'map', S5: 'scene', S6: 'map', S7: 'scene', S8: 'map', S9: 'scene', S10: 'scene'};
