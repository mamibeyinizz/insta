import {DAY_KEYFRAMES, TIMELINE, ORIGIN} from '../data/timeline';
import {DURATION_FRAMES, FPS} from './config';
import {POPULATION_K} from '../data/population';
import {PROV} from './geo';

export const dayAt = (frame: number): number => {
  const t = frame / FPS;
  const k = DAY_KEYFRAMES;
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const [t0, d0] = k[i - 1], [t1, d1] = k[i];
      return d0 + ((d1 - d0) * (t - t0)) / (t1 - t0);
    }
  }
  return k[k.length - 1][1];
};

const introFrame = Math.round(ORIGIN.introBitisSn * FPS);
// Bir ilin enfekte olmaya başladığı kare (null = asla)
export const infectFrame: Record<string, number | null> = {};
for (const {il, enfekteGun} of TIMELINE) {
  if (!PROV[il]) throw new Error(`GeoJSON'da olmayan il: ${il}`);
  if (enfekteGun === null) { infectFrame[il] = null; continue; }
  let f = 0;
  while (f < DURATION_FRAMES - 1 && dayAt(f) < enfekteGun) f++;
  infectFrame[il] = Math.max(f, introFrame);
}
export const TRANSITION = 12;

export const infectedProgress = (il: string, frame: number): number => {
  const f0 = infectFrame[il];
  if (f0 == null) return 0;
  return Math.min(1, Math.max(0, (frame - f0) / TRANSITION));
};

const total = Object.values(POPULATION_K).reduce((a, b) => a + b, 0);
export const infectedPercent = (frame: number): number => {
  let s = 0;
  for (const {il} of TIMELINE) s += (POPULATION_K[il] ?? 0) * infectedProgress(il, frame);
  return (s / total) * 100;
};
