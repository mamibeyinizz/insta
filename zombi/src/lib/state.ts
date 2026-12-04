import {FPS} from './config';
import type {Resolved} from './timing';
import type {CounterValue} from '../parts/types';
import {POPULATION, TURKIYE_NUFUS} from '../data/population';

export const SPREAD_SEC = 1.5; // il dolgusunun kenardan içe yayılma süresi

const num = (v: CounterValue) => (typeof v === 'number' ? v : v.oran * (POPULATION['Ankara'] as number));
export const smooth = (x: number) => x * x * (3 - 2 * x);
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
      const p = clamp01((t - kf[i - 1].t) / Math.max(1e-6, kf[i].t - kf[i - 1].t));
      return kf[i - 1].v + (kf[i].v - kf[i - 1].v) * (c.tur === 'duz' ? p : smooth(p));
    }
  }
  return kf[kf.length - 1].v;
};

export const dayAt = (R: Resolved, frame: number) => Math.round(counterValue(R, 'gun', frame));

export const provProgress = (R: Resolved, il: string, frame: number): number => {
  const e = R.data.provinceTimeline.find((p) => p.il === il);
  if (!e || e.stil === 'nokta') return 0;
  return clamp01((frame / FPS - R.t(e.at!)) / SPREAD_SEC);
};

// enfeksiyonOranı(il, t): Ankara 'ankaraOlu' eğrisi; diğerleri enfeksiyon anından `hedefAt`'e kadar 0→kayip (eased)
export const infectionRate = (R: Resolved, il: string, frame: number): number => {
  const pop = POPULATION[il];
  if (!pop) return 0;
  if (il === 'Ankara') return counterValue(R, 'ankaraOlu', frame) / pop;
  const e = R.data.provinceTimeline.find((p) => p.il === il);
  if (!e || !e.kayip || e.stil === 'nokta') return 0;
  const t0 = R.t(e.at!), t1 = R.t(e.hedefAt ?? 'end');
  return e.kayip * smooth(clamp01((frame / FPS - t0) / Math.max(0.1, t1 - t0)));
};

export type PanelV = {turkiyeAlive: number; turkiyeDead: number; ankaraAlive: number; ankaraDead: number};
export const panel = (R: Resolved, frame: number): PanelV => {
  let tr = 0;
  for (const e of R.data.provinceTimeline) {
    const pop = POPULATION[e.il];
    if (pop) tr += Math.round(pop * infectionRate(R, e.il, frame));
  }
  const ank = Math.round((POPULATION['Ankara'] as number) * infectionRate(R, 'Ankara', frame));
  const v = {turkiyeAlive: TURKIYE_NUFUS - tr, turkiyeDead: tr, ankaraAlive: (POPULATION['Ankara'] as number) - ank, ankaraDead: ank};
  if (process.env.NODE_ENV !== 'production') {
    if (v.turkiyeAlive + v.turkiyeDead !== TURKIYE_NUFUS || v.ankaraAlive + v.ankaraDead !== POPULATION['Ankara'])
      console.warn('[panel] yaşayan + yaşayan ölü toplamı korunmuyor', frame, v);
    if (frame / FPS > R.t('gun2+3') && v.turkiyeDead === v.ankaraDead) console.warn('[panel] Türkiye ölü = Ankara ölü (Gün 2 sonrası)', frame);
  }
  return v;
};
