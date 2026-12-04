import {FPS} from './config';
import type {Resolved} from './timing';
import type {CounterValue} from '../parts/types';
import {POPULATION} from '../data/population';

export const SPREAD_SEC = 1.5; // il dolgusunun kenardan içe yayılma süresi

const num = (v: CounterValue) => (typeof v === 'number' ? v : v.oran * (POPULATION['Ankara'] as number));
const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

const cmemo = new WeakMap<Resolved, Record<string, {t: number; v: number}[]>>();
const counterKf = (R: Resolved) => {
  let m = cmemo.get(R);
  if (!m) {
    m = {};
    for (const c of R.data.counters) m[c.id] = c.kf.map((k) => ({t: R.t(k.at), v: num(k.v)})).sort((a, b) => a.t - b.t);
    cmemo.set(R, m);
  }
  return m;
};

export const counterValue = (R: Resolved, id: string, frame: number): number => {
  const c = R.data.counters.find((x) => x.id === id);
  const kf = counterKf(R)[id];
  if (!c || !kf?.length) return 0;
  const t = frame / FPS;
  if (t <= kf[0].t) return kf[0].v;
  for (let i = 1; i < kf.length; i++) {
    if (t < kf[i].t) {
      if (c.tur === 'step') return kf[i - 1].v;
      const p = (t - kf[i - 1].t) / Math.max(1e-6, kf[i].t - kf[i - 1].t);
      return kf[i - 1].v + (kf[i].v - kf[i - 1].v) * smooth(clamp01(p));
    }
  }
  return kf[kf.length - 1].v;
};

export const dayAt = (R: Resolved, frame: number) => Math.round(counterValue(R, 'gun', frame));

// İl yayılma ilerlemesi 0..1 (beat zamanından)
export const provStart = (R: Resolved, il: string): number | null => {
  const e = R.data.provinceTimeline.find((p) => p.il === il);
  return e ? R.t(e.at ?? '') : null;
};
export const provProgress = (R: Resolved, il: string, frame: number): number => {
  const e = R.data.provinceTimeline.find((p) => p.il === il);
  if (!e || e.stil === 'nokta') return 0;
  const t0 = R.t(e.at!);
  return clamp01((frame / FPS - t0) / SPREAD_SEC);
};

// Panel sayaçları. Ölü(Türkiye) = Ankara ölüleri + diğer illerin (nüfus × kayıp oranı × rampa). Nüfusu bilinmeyen il 0 sayılır.
export const panel = (R: Resolved, frame: number, turkiyeToplam: number) => {
  const t = frame / FPS;
  const ankaraPop = POPULATION['Ankara'] as number;
  const ankaraOlu = Math.min(ankaraPop, counterValue(R, 'ankaraOlu', frame));
  let digerOlu = 0;
  for (const e of R.data.provinceTimeline) {
    if (e.il === 'Ankara' || !e.kayip) continue;
    const pop = POPULATION[e.il];
    if (!pop) continue;
    digerOlu += pop * e.kayip * smooth(clamp01((t - R.t(e.at!)) / 5));
  }
  const turkiyeOlu = Math.min(turkiyeToplam, ankaraOlu + digerOlu);
  return {turkiyeAlive: turkiyeToplam - turkiyeOlu, turkiyeDead: turkiyeOlu, ankaraAlive: ankaraPop - ankaraOlu, ankaraDead: ankaraOlu};
};
