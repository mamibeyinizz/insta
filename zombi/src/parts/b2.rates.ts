// B2 il bazlı enfeksiyon oranları: tek kaynak (harita, panel, kart hepsi buradan okur).
// Başlangıç = B1'in son karesindeki oranlar (programatik). Hedefler çözücüyle tutturulur ve assert edilir.
import {FPS} from '../lib/config';
import type {Resolved} from '../lib/timing';
import {infectionRate, smooth} from '../lib/state';
import {POPULATION, TURKIYE_NUFUS} from '../data/population';
import {B2_CITY} from './b2.config';

export const NAMES = Object.keys(POPULATION);
const pop = (il: string) => POPULATION[il] as number;

export const MARMARA = ['Kocaeli', 'Sakarya', 'Tekirdağ', 'Yalova'];
export const COAST3 = ['İzmir', 'Antalya', 'Adana'];
export const COAST_NEIGH = ['Manisa', 'Aydın', 'Muğla', 'Mersin', 'Hatay', 'Osmaniye', 'Denizli', 'Balıkesir', 'Çanakkale'];
export const CAPS = ['Erzurum', 'Kars', 'Ardahan', 'Hakkari']; // Gün 21 ≤ %30 (B3'e alan)
export const SHELTER = 'Nevşehir'; // sığınak: %0
export const KARADENIZ = ['Zonguldak', 'Bartın', 'Karabük', 'Kastamonu', 'Sinop', 'Samsun', 'Ordu', 'Giresun', 'Trabzon', 'Rize', 'Artvin', 'Gümüşhane', 'Bayburt', 'Amasya', 'Tokat', 'Çorum', 'Düzce', 'Bolu'];
export const DOGU = ['Erzurum', 'Kars', 'Ardahan', 'Ağrı', 'Iğdır', 'Van', 'Muş', 'Bitlis', 'Hakkari', 'Bingöl', 'Tunceli', 'Elazığ', 'Malatya', 'Erzincan'];
export const WINTER = [...KARADENIZ, ...DOGU]; // kar/sis partikülleri bu illere clip'li

export type Kf = {t: number; v: number}[];
export type B2Rates = {kf: Record<string, Kf>; start: Record<string, number>; r12: number; r21: number};

const memo = new WeakMap<Resolved, B2Rates>();
export const buildB2Rates = (R2: Resolved, R1: Resolved): B2Rates => {
  const hit = memo.get(R2);
  if (hit) return hit;
  const f1 = Math.round(R1.totalSec * FPS) - 1; // B1 son kare
  const start: Record<string, number> = {};
  for (const il of NAMES) start[il] = infectionRate(R1, il, f1);
  const T = (r: string) => R2.t(r);
  const t12 = T('g14'); // Gün 12 sonu
  const t21 = T('pct80'); // "Gün 21'de %80"

  const fixed: Record<string, [string, number][]> = {
    İstanbul: [['v1', 0], ['g7', 0.05], ['istWave1', 0.92], ['g14', 0.95], ['pct80', 0.97]],
    Ankara: [['g7', start.Ankara], ['g14', 0.85], ['pct80', 0.95]],
    [B2_CITY.name]: [['b1s', 0], ['bursaGun+0.6', 0.55], ['g14', 0.9], ['pct80', 0.95]],
    [SHELTER]: [],
  };
  for (const il of MARMARA) fixed[il] = [['i1', 0], ['istWave1', 0.6], ['g14', 0.9], ['pct80', 0.95]];
  for (const il of COAST3) { const w = il === 'İzmir' ? 'izmir' : il === 'Antalya' ? 'antalya' : 'adana'; fixed[il] = [[w, 0], [`${w}+1.2`, 0.85], ['pct80', 0.92]]; }
  for (const il of COAST_NEIGH) fixed[il] = [['s1+0.5', 0], ['coastEnd', 0.7], ['pct80', 0.9]];
  for (const il of CAPS) fixed[il] = [['g12', 0], ['g14', 0.1], ['silenceEnd', 0.12], ['pct80', 0.28]];

  const kf: Record<string, Kf> = {};
  const mk = (il: string, pts: [number, number][]) => {
    let v = start[il];
    const out: Kf = [{t: 0, v}];
    for (const [t, x] of pts.sort((a, b) => a[0] - b[0])) { v = Math.max(v, x); out.push({t, v}); }
    kf[il] = out;
  };
  for (const [il, pts] of Object.entries(fixed)) mk(il, pts.map(([r, v]) => [T(r), v]));

  const rest = NAMES.filter((n) => !(n in fixed) && !WINTER.includes(n));
  const wint = WINTER.filter((n) => !(n in fixed));
  const at = (il: string, t: number) => rateAt(kf[il], t);
  // çözücü: Türkiye oranı(t) = hedef olacak şekilde iç bölge oranı r (kış illeri k·r)
  const solve = (t: number, target: number, k: number) => {
    const fixedDead = Object.keys(fixed).reduce((a, il) => a + pop(il) * at(il, t), 0);
    const tot = (r: number) => fixedDead + rest.reduce((a, il) => a + pop(il) * Math.max(start[il], r), 0) + wint.reduce((a, il) => a + pop(il) * Math.max(start[il], k * r), 0);
    let lo = 0, hi = 1;
    for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (tot(m) / TURKIYE_NUFUS < target) lo = m; else hi = m; }
    return (lo + hi) / 2;
  };
  const r12 = solve(t12, 0.55, 0.3);
  // Gün 21 çözümü için Gün 12 değerleri yerleşmiş olmalı
  for (const il of rest) mk(il, [[T('g7'), 0], [t12, r12]]);
  for (const il of wint) mk(il, [[T('g12'), 0], [t12, 0.3 * r12]]);
  const r21 = solve(t21, 0.8, 0.6);
  if (r21 > 1) throw new Error(`B2 çözücü: r21=${r21} > 1`);
  for (const il of rest) mk(il, [[T('g7'), 0], [t12, r12], [t21, r21]]);
  // kış: Karadeniz/Doğu yavaş — sessizlikten sonra ağır ağır
  for (const il of wint) mk(il, [[T('g12'), 0], [t12, 0.3 * r12], [T('silenceEnd'), 0.3 * r12 + 0.02], [t21, 0.6 * r21]]);

  const res = {kf, start, r12, r21};
  memo.set(R2, res);
  // ── assert'ler
  const tr = (t: number) => NAMES.reduce((a, il) => a + pop(il) * rateAt(kf[il], t), 0) / TURKIYE_NUFUS;
  const chk = (c: boolean, m: string) => { if (!c) throw new Error(`[B2 veri] ${m}`); };
  chk(rateAt(kf['İstanbul'], T('g12')) >= 0.9, 'Gün 7 sonu İstanbul ≥ %90');
  chk(Math.abs(tr(t12) - 0.55) < 0.01, `Gün 12 sonu Türkiye ≈ %55 (${tr(t12)})`);
  chk(Math.abs(tr(t21) - 0.8) <= 0.01, `Gün 21 Türkiye = %80 ±1 (${tr(t21)})`);
  chk(rateAt(kf[B2_CITY.name], T('bursaGun+0.6')) > 0.5, `${B2_CITY.name} Gün ${B2_CITY.day}'da > %50`);
  for (const il of CAPS) chk(rateAt(kf[il], t21) <= 0.3, `${il} Gün 21 ≤ %30`);
  chk(rateAt(kf[SHELTER], 1e9) === 0, 'Nevşehir %0');
  return res;
};

export const rateAt = (k: Kf, t: number) => {
  if (t <= k[0].t) return k[0].v;
  for (let i = 1; i < k.length; i++) {
    if (t < k[i].t) {
      const p = (t - k[i - 1].t) / Math.max(1e-6, k[i].t - k[i - 1].t);
      return k[i - 1].v + (k[i].v - k[i - 1].v) * smooth(p);
    }
  }
  return k[k.length - 1].v;
};

export type B2Panel = {trAlive: number; trDead: number; istAlive: number; istDead: number};
export const b2Panel = (B: B2Rates, t: number): B2Panel => {
  let dead = 0;
  for (const il of NAMES) dead += Math.round(pop(il) * rateAt(B.kf[il], t));
  const ist = Math.round(pop('İstanbul') * rateAt(B.kf['İstanbul'], t));
  const v = {trAlive: TURKIYE_NUFUS - dead, trDead: dead, istAlive: pop('İstanbul') - ist, istDead: ist};
  if (process.env.NODE_ENV !== 'production' && (v.trAlive + v.trDead !== TURKIYE_NUFUS || v.istAlive + v.istDead !== pop('İstanbul')))
    throw new Error('[B2 panel] yaşayan + yaşayan ölü ≠ başlangıç nüfusu');
  return v;
};
