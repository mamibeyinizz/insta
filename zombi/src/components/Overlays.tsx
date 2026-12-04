import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/config';
import {useTiming} from '../lib/timing';
import type {Resolved} from '../lib/timing';

const noiseSvg = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0'/></filter><rect width='256' height='256' filter='url(#n)'/></svg>`,
);
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// Glitch yalnızca beat'lerde ve ≤4 kare. (Rastgele yatay bant YOK: kaydırma + kırmızı yıkama + parlaklık.)
export const glitchState = (R: Resolved, frame: number) => {
  for (const ref of R.data.glitchler) {
    const f0 = R.f(ref);
    if (frame >= f0 && frame < f0 + 4) return frame - f0 + 1;
  }
  return 0;
};

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const R = useTiming();
  const t = frame / FPS;
  const g = glitchState(R, frame);
  const ox = Math.floor(hash(Math.floor(frame / 2)) * 256), oy = Math.floor(hash(Math.floor(frame / 2) + 9) * 256);
  // nefes alan vinyet; Gün 4 sahnesinde daralır ve kalp atışıyla titreşir
  const tc0 = R.t('gun4'), tc1 = R.t('childStart');
  const tRel = R.t('endStart');
  const squeeze = t < tc0 ? 0 : t > tRel ? Math.max(0, 1 - (t - tRel) / 0.6) : t > tc1 ? 1 : (t - tc0) / (tc1 - tc0);
  const breathe = 0.5 + 0.5 * Math.sin((t / 4) * 2 * Math.PI);
  const beatHz = 1.0 + 1.1 * squeeze;
  const beat = Math.pow(Math.max(0, Math.sin(t * beatHz * 2 * Math.PI)), 6);
  const inner = 58 - 26 * squeeze - 3 * breathe - 4 * beat * squeeze;
  const alpha = 0.55 + 0.1 * breathe + 0.15 * squeeze;
  return (
    <div style={{position: 'absolute', inset: 0, zIndex: 100, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${inner}%, rgba(0,0,0,${alpha}) 100%)`}} />
      <div style={{position: 'absolute', inset: 0, opacity: 0.06, backgroundImage: `url("data:image/svg+xml,${noiseSvg}")`, backgroundSize: '256px 256px', backgroundPosition: `${ox}px ${oy}px`}} />
      <div style={{position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.9) 0px, rgba(0,0,0,.9) 1px, transparent 1px, transparent 4px)'}} />
      {g > 0 && <div style={{position: 'absolute', inset: 0, background: `rgba(255,0,30,${g === 2 ? 0.28 : 0.16})`, mixBlendMode: 'screen'}} />}
    </div>
  );
};
void H; void W;
