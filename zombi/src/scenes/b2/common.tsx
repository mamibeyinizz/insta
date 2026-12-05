import React, {createContext, useContext} from 'react';
import {useCurrentFrame} from 'remotion';
import {fitText, measureText} from '@remotion/layout-utils';
import {FPS} from '../../lib/config';
import {useTiming} from '../../lib/timing';
import type {Resolved} from '../../lib/timing';
import type {B2Rates} from '../../parts/b2.rates';

export const RED = '#d40000';
export const COLD = '#cfe3ff'; // yalnızca ışık
export const INK = '#050506';
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

export const B2Ctx = createContext<{B: B2Rates; fontsReady: boolean}>(null as any);
export const useB2 = () => {
  const frame = useCurrentFrame();
  const R = useTiming();
  const {B, fontsReady} = useContext(B2Ctx);
  return {frame, t: frame / FPS, R, B, fontsReady};
};
export const sceneSpan = (R: Resolved, id: string) => {
  const s = R.data.scenes.find((x) => x.id === id)!;
  return [R.t(s.from), R.t(s.to)] as const;
};
/** kamera "nefes": scale 1.00↔1.02, 5 sn periyot */
export const breath = (t: number) => 1.01 - 0.01 * Math.cos((t / 5) * 2 * Math.PI);

// ── metin güvenliği: fitText ile genişliğe sığdır; üst padding ≥ fontSize × 0.28 (Ü İ Ö Ş Ç Ğ noktaları)
export const fit = (text: string, width: number, fontFamily: string, max: number, fontWeight: number | string = 400, letterSpacing = '0px') => {
  try {
    const {fontSize} = fitText({text, withinWidth: width, fontFamily, fontWeight, letterSpacing});
    return Math.min(max, Math.floor(fontSize));
  } catch { return max; }
};
export const lineBox = (fontSize: number) => ({lineHeight: `${Math.ceil(fontSize * 1.12)}px`, paddingTop: Math.ceil(fontSize * 0.3), paddingBottom: Math.ceil(fontSize * 0.12)});
export const textWidth = (text: string, fontFamily: string, fontSize: number, fontWeight: number | string = 400) => {
  try { return measureText({text, fontFamily, fontSize, fontWeight}).width; } catch { return text.length * fontSize * 0.55; }
};

// ── grain %6 + vinyet (tüm sahneler)
const noiseSvg = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0'/></filter><rect width='256' height='256' filter='url(#n)'/></svg>`,
);
export const Grain: React.FC<{frame: number; vignette?: boolean}> = ({frame, vignette = true}) => {
  const ox = Math.floor(hash(Math.floor(frame / 2)) * 256), oy = Math.floor(hash(Math.floor(frame / 2) + 9) * 256);
  return (
    <div style={{position: 'absolute', inset: 0, zIndex: 100, pointerEvents: 'none'}}>
      {vignette && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(0,0,0,.7) 100%)'}} />}
      <div style={{position: 'absolute', inset: 0, opacity: 0.06, backgroundImage: `url("data:image/svg+xml,${noiseSvg}")`, backgroundSize: '256px 256px', backgroundPosition: `${ox}px ${oy}px`}} />
    </div>
  );
};

/** Sahne başı 6 karelik glitch: RGB kayması + kırmızı bant */
export const Glitch: React.FC<{k: number}> = ({k}) => {
  if (k < 0 || k >= 6) return null;
  const y = 300 + hash(k * 7.3) * 1100;
  return (
    <div style={{position: 'absolute', inset: 0, zIndex: 90, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, top: y, width: 1080, height: 40 + hash(k) * 80, background: 'rgba(212,0,0,.35)', transform: `translateX(${(hash(k + 3) - 0.5) * 120}px)`}} />
      <div style={{position: 'absolute', inset: 0, background: k % 2 ? 'rgba(255,0,30,.12)' : 'rgba(207,227,255,.06)', mixBlendMode: 'screen'}} />
    </div>
  );
};
