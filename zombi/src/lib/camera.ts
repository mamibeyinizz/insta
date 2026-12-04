import {spring} from 'remotion';
import {BOX, BOX_CENTER, FPS, MAP_BOX} from './config';
import {ASTI_PT, ESENLER, KIZILAY, MAMAK, PROV} from './geo';
import type {FocusName} from '../parts/types';
import type {Resolved} from './timing';

export type Cam = {scale: number; cx: number; cy: number};
const FOCUS: Record<FocusName, [number, number]> = {
  turkiye: BOX_CENTER,
  mamak: MAMAK,
  ankara: [PROV['Ankara'].cx, PROV['Ankara'].cy],
  istanbul: ESENLER,
  kizilay: KIZILAY,
  asti: ASTI_PT,
  istanbulAnkara: [(ESENLER[0] + PROV['Ankara'].cx) / 2, (ESENLER[1] + PROV['Ankara'].cy) / 2],
};
// İstanbul–Ankara hattını kutuya sığdır (kenarda 180px pay)
const FIT_IST_ANK = 0.42 * Math.min((BOX.w - 360) / Math.abs(PROV['Ankara'].cx - ESENLER[0]), (BOX.h - 360) / Math.abs(PROV['Ankara'].cy - ESENLER[1]));

type Kf = {f: number; scale: number; cx: number; cy: number; dur: number};
const kfCache = new WeakMap<Resolved, Kf[]>();
const kfs = (R: Resolved): Kf[] => {
  const hit = kfCache.get(R);
  if (hit) return hit;
  const list = R.data.scenes.flatMap((s) => s.camera).map((k) => ({k, f: R.f(k.at)})).sort((a, b) => a.f - b.f);
  const out = list.map(({k, f}, i) => {
    const [cx, cy] = FOCUS[k.focus];
    const next = list[i + 1]?.f;
    const dur = Math.max(2, Math.round((k.sure ?? (next ? (next - f) / FPS : 1.6)) * FPS));
    return {f, scale: k.scale || FIT_IST_ANK, cx, cy, dur};
  });
  kfCache.set(R, out);
  return out;
};

// Her geçiş spring (damping 200) ile; durationInFrames ile süreye yayılır. İlk kf anlık başlangıçtır.
const stateAt = (list: Kf[], i: number, frame: number): Cam => {
  const k = list[i];
  if (i === 0) return {scale: k.scale, cx: k.cx, cy: k.cy};
  const from = stateAt(list, i - 1, Math.min(frame, k.f));
  const p = spring({frame: frame - k.f, fps: FPS, config: {damping: 200}, durationInFrames: k.dur});
  return {scale: from.scale + (k.scale - from.scale) * p, cx: from.cx + (k.cx - from.cx) * p, cy: from.cy + (k.cy - from.cy) * p};
};

// Kamera sınırları: görünür alan harita kutusunu (40px padding'li fit alanı) aşmasın.
export const clampCam = (c: Cam): Cam => {
  const [[x0, y0], [x1, y1]] = MAP_BOX;
  const vw = BOX.w / c.scale, vh = BOX.h / c.scale;
  const cl = (v: number, lo: number, hi: number, mid: number) => (hi - lo < 0 ? mid : Math.min(Math.max(v, lo), hi));
  return {scale: c.scale, cx: cl(c.cx, x0 + vw / 2, x1 - vw / 2, (x0 + x1) / 2), cy: cl(c.cy, y0 + vh / 2, y1 - vh / 2, (y0 + y1) / 2)};
};

export const camera = (R: Resolved, frame: number): Cam => {
  const list = kfs(R);
  let i = 0;
  while (i + 1 < list.length && frame >= list[i + 1].f) i++;
  return clampCam(stateAt(list, i, frame));
};
export const camTransform = (c: Cam) => `translate(${BOX_CENTER[0]} ${BOX_CENTER[1]}) scale(${c.scale}) translate(${-c.cx} ${-c.cy})`;
export const toScreen = (c: Cam, x: number, y: number): [number, number] => [(x - c.cx) * c.scale + BOX_CENTER[0], (y - c.cy) * c.scale + BOX_CENTER[1]];
