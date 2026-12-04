import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/config';
import {GLITCH_SN} from '../data/timeline';

const noiseSvg = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0'/></filter><rect width='256' height='256' filter='url(#n)'/></svg>`,
);
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

export const glitchState = (frame: number) => {
  for (const s of GLITCH_SN) {
    const f0 = Math.round(s * FPS);
    if (frame >= f0 && frame < f0 + 4) return frame - f0 + 1;
  }
  return 0;
};

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const g = glitchState(frame);
  const ox = Math.floor(hash(Math.floor(frame / 2)) * 256), oy = Math.floor(hash(Math.floor(frame / 2) + 9) * 256);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)'}} />
      <div style={{position: 'absolute', inset: 0, opacity: 0.07, backgroundImage: `url("data:image/svg+xml,${noiseSvg}")`, backgroundSize: '256px 256px', backgroundPosition: `${ox}px ${oy}px`}} />
      <div style={{position: 'absolute', inset: 0, opacity: 0.12, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.9) 0px, rgba(0,0,0,.9) 1px, transparent 1px, transparent 4px)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, height: 140, top: ((frame * 7) % (H + 300)) - 150, background: 'linear-gradient(rgba(255,255,255,0), rgba(255,255,255,.035), rgba(255,255,255,0))'}} />
      {g > 0 && (
        <>
          <div style={{position: 'absolute', inset: 0, background: 'rgba(255,0,30,.16)'}} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const h = 14 + hash(frame * 7 + i) * 110, y = hash(frame * 3 + i * 5) * (H - h), sx = (hash(frame + i * 11) - 0.5) * 90;
            return <div key={i} style={{position: 'absolute', left: sx, width: W, top: y, height: h, background: i % 2 ? 'rgba(255,20,40,.45)' : 'rgba(255,255,255,.12)', mixBlendMode: 'screen'}} />;
          })}
        </>
      )}
    </>
  );
};
