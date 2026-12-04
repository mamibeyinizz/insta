import {Easing, interpolate} from 'remotion';
import {FPS, W, H} from './config';
import {MAMAK, PROV} from './geo';
import {ORIGIN, SINYAL_ILI} from '../data/timeline';

export type Cam = {scale: number; cx: number; cy: number};
const CENTER: [number, number] = [W / 2, 900];
const ISTANBUL: [number, number] = [PROV['İstanbul'].cx, PROV['İstanbul'].cy];
export const NEV: [number, number] = [PROV[SINYAL_ILI].cx, PROV[SINYAL_ILI].cy];

const ease = Easing.inOut(Easing.cubic);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

// Dünya noktası (cx,cy) ekranda (540,900)'e oturur; scale=1 & c=CENTER → birim dönüşüm.
export const camera = (frame: number): Cam => {
  const t = frame / FPS;
  let scale = 1, cx = CENTER[0], cy = CENTER[1];
  if (t < ORIGIN.introBitisSn) {
    const p = interpolate(t, [0, ORIGIN.introBitisSn], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
    scale = mix(6, 1, p); cx = mix(MAMAK[0], CENTER[0], p); cy = mix(MAMAK[1], CENTER[1], p);
  } else if (t >= 28 && t < 44) {
    // İstanbul'a hafif zoom, sonra geri
    const pIn = interpolate(t, [28, 34], [0, 1], {...clamp, easing: ease});
    const pOut = interpolate(t, [38, 43.5], [1, 0], {...clamp, easing: ease});
    const p = Math.min(pIn, pOut);
    scale = mix(1, 1.28, p); cx = mix(CENTER[0], ISTANBUL[0] + 130, p); cy = mix(CENTER[1], ISTANBUL[1], p);
  } else if (t >= 52.6) {
    const p = interpolate(t, [52.6, 58.6], [0, 1], {...clamp, easing: ease});
    scale = mix(1, 5.2, p); cx = mix(CENTER[0], NEV[0], p); cy = mix(CENTER[1], NEV[1], p);
  }
  return {scale, cx, cy};
};
export const toScreen = (c: Cam, x: number, y: number): [number, number] => [(x - c.cx) * c.scale + W / 2, (y - c.cy) * c.scale + 900];
export const camTransform = (c: Cam) => `translate(${W / 2} 900) scale(${c.scale}) translate(${-c.cx} ${-c.cy})`;
export {H};
