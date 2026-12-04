import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FPS, H, W} from '../lib/config';
import {PROVINCES, PROV, ROUTES, bezier, MAMAK} from '../lib/geo';
import {camera, camTransform} from '../lib/camera';
import {infectedProgress} from '../lib/day';
import {KAR_BARIYERI_ILLERI, KAR_SURESI, ORIGIN, SINYAL_BASLA, SINYAL_ILI} from '../data/timeline';

const lerpHex = (a: number[], b: number[], p: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(',')})`;
const HEALTHY = [0x1a, 0x1a, 0x1a], RED = [0xb0, 0, 0];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const rng = (seed: number) => { let s = seed; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const snowBox = KAR_BARIYERI_ILLERI.reduce(
  (b, n) => { const p = PROV[n].bounds; return [Math.min(b[0], p[0][0]), Math.min(b[1], p[0][1]), Math.max(b[2], p[1][0]), Math.max(b[3], p[1][1])]; },
  [1e9, 1e9, -1e9, -1e9],
);
const R = rng(7);
const FLAKES = Array.from({length: 260}, () => ({
  x: snowBox[0] + R() * (snowBox[2] - snowBox[0]), y: R() * (snowBox[3] - snowBox[1]),
  r: 0.9 + R() * 2.2, v: 14 + R() * 34, sway: 4 + R() * 12, ph: R() * 6.28, c: R() < 0.2 ? '#7fb8ff' : '#e8f4ff',
}));
const FOG = Array.from({length: 7}, (_, i) => ({x: snowBox[0] + R() * (snowBox[2] - snowBox[0]), y: snowBox[1] + R() * (snowBox[3] - snowBox[1]), rx: 90 + R() * 80, ry: 28 + R() * 20, v: 6 + R() * 10, i}));

export const MapScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cam = camera(frame);
  const infected = PROVINCES.filter((p) => infectedProgress(p.name, frame) > 0);
  const dim = interpolate(t, [0, 0.8, ORIGIN.introBitisSn, ORIGIN.introBitisSn + 1.5], [0.3, 0.3, 0.3, 1], clamp); // 0–5: "harita karanlık"
  const endDim = interpolate(t, [52.6, 57], [1, 0.06], clamp);
  const snowA = interpolate(t, [KAR_SURESI[0], KAR_SURESI[0] + 1.5, KAR_SURESI[1] - 1.5, KAR_SURESI[1]], [0, 1, 1, 0], clamp);
  const pulse = (n: string, i: number) => 0.85 + 0.15 * Math.sin((frame / FPS) * 2 * Math.PI * 0.8 + i * 0.7); // 0.7↔1.0
  const sigA = interpolate(t, [SINYAL_BASLA, SINYAL_BASLA + 1], [0, 1], clamp);
  const nev = PROV[SINYAL_ILI];
  const blink = (Math.floor(frame / 6) % 4) === 3 ? 0.35 : 1; // yanıp sönme
  const sc = cam.scale;
  const istRoute = ROUTES.find((r) => r.vurgulu)!;
  const routeFade = interpolate(t, [20, 22], [1, 0.3], clamp);
  const mamakDot = interpolate(t, [0, 0.4, 8, 10], [0, 1, 1, 0], clamp);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={Math.max(1.5, 9 / sc)} /></filter>
        <filter id="fog" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
        <filter id="sglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={3 / Math.sqrt(sc)} /></filter>
        <clipPath id="snowClip">{KAR_BARIYERI_ILLERI.map((n) => <path key={n} d={PROV[n].d} />)}</clipPath>
        {ROUTES.map((r, i) => (
          <mask key={i} id={`rm${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <path d={r.d} fill="none" stroke="#fff" strokeWidth={14} pathLength={1} strokeDasharray={1}
              strokeDashoffset={1 - interpolate(t, [r.basla, r.basla + r.sure], [0, 1], {...clamp, easing: (x) => 1 - Math.pow(1 - x, 2)})} />
          </mask>
        ))}
      </defs>
      <g transform={camTransform(cam)}>
        <g opacity={dim * endDim}>
          {/* glow katmanı */}
          <g filter="url(#glow)" opacity={0.75 * Math.pow(endDim, 4)}>
            {infected.map((p, i) => <path key={p.name} d={p.d} fill="#ff1010" opacity={infectedProgress(p.name, frame) * pulse(p.name, i)} />)}
          </g>
          {PROVINCES.map((p, i) => {
            const k = infectedProgress(p.name, frame);
            return <path key={p.name} d={p.d} fill={lerpHex(HEALTHY, RED, k)} fillOpacity={k > 0 ? (k < 1 ? 1 : pulse(p.name, i)) : 1}
              stroke={COLORS.border} strokeWidth={1} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />;
          })}
        </g>

        {/* otobüs rotaları */}
        <g opacity={routeFade * endDim}>
          {ROUTES.filter((r) => !r.vurgulu).map((r) => {
            const i = ROUTES.indexOf(r);
            const p = interpolate(t, [r.basla, r.basla + r.sure], [0, 1], clamp);
            const h = bezier(r, p);
            return (
              <g key={r.il}>
                <path d={r.d} fill="none" stroke="#ff2a2a" strokeWidth={2.2} strokeDasharray="9 7" vectorEffect="non-scaling-stroke" mask={`url(#rm${i})`} opacity={0.9} />
                {p > 0 && p < 1 && <circle cx={h[0]} cy={h[1]} r={3.2 / Math.sqrt(sc)} fill="#ff5050" />}
              </g>
            );
          })}
        </g>
        {(() => {
          const i = ROUTES.indexOf(istRoute);
          const p = interpolate(t, [istRoute.basla, istRoute.basla + istRoute.sure], [0, 1], clamp);
          if (p <= 0 || t > 40) return null;
          const h = bezier(istRoute, p);
          const a = interpolate(t, [36, 40], [1, 0], clamp) * endDim;
          return (
            <g opacity={a}>
              <path d={istRoute.d} fill="none" stroke="#ff3030" strokeWidth={9} filter="url(#glow)" mask={`url(#rm${i})`} opacity={0.6} vectorEffect="non-scaling-stroke" />
              <path d={istRoute.d} fill="none" stroke="#ff6060" strokeWidth={4} strokeDasharray="12 8" vectorEffect="non-scaling-stroke" mask={`url(#rm${i})`} />
              {p < 1 && <circle cx={h[0]} cy={h[1]} r={5 / Math.sqrt(sc)} fill="#fff" />}
            </g>
          );
        })()}

        {/* kar / sis bariyeri */}
        {snowA > 0 && (
          <g clipPath="url(#snowClip)" opacity={snowA * endDim}>
            <rect x={snowBox[0]} y={snowBox[1]} width={snowBox[2] - snowBox[0]} height={snowBox[3] - snowBox[1]} fill="rgba(110,170,255,0.16)" />
            {FOG.map((f) => <ellipse key={f.i} filter="url(#fog)" fill="rgba(190,225,255,0.30)" rx={f.rx} ry={f.ry}
              cx={snowBox[0] + ((f.x - snowBox[0] + t * f.v) % (snowBox[2] - snowBox[0]))} cy={f.y} />)}
            {FLAKES.map((f, i) => {
              const H0 = snowBox[3] - snowBox[1];
              const y = snowBox[1] + ((f.y + t * f.v) % H0);
              const x = f.x + Math.sin(t * 1.3 + f.ph) * f.sway - t * 6;
              return <circle key={i} cx={x} cy={y} r={f.r} fill={f.c} opacity={0.85} />;
            })}
          </g>
        )}
        {snowA > 0 && (
          <g opacity={snowA * endDim * 0.8}>
            {KAR_BARIYERI_ILLERI.map((n) => <path key={n} d={PROV[n].d} fill="none" stroke="#8cc4ff" strokeOpacity={0.45} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />)}
          </g>
        )}

        {/* Mamak noktası */}
        <g opacity={mamakDot}>
          <circle cx={MAMAK[0]} cy={MAMAK[1]} r={(14 + 6 * Math.sin(t * 6)) / sc} fill="#ff1a1a" opacity={0.35} filter="url(#sglow)" />
          <circle cx={MAMAK[0]} cy={MAMAK[1]} r={8 / sc} fill="#ff2a2a" />
        </g>

        {/* Nevşehir telsiz sinyali */}
        {sigA > 0 && (
          <g opacity={sigA}>
            <path d={nev.d} fill="#101a12" stroke={COLORS.signal} strokeOpacity={0.7} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
            {[0, 1, 2].map((i) => {
              const ph = ((t * 0.9 + i / 3) % 1);
              return <circle key={i} cx={nev.cx} cy={nev.cy} r={3 + ph * 34} fill="none" stroke={COLORS.signal}
                strokeWidth={2.4} vectorEffect="non-scaling-stroke" opacity={(1 - ph) * blink} />;
            })}
            <circle cx={nev.cx} cy={nev.cy} r={3.2} fill={COLORS.signal} opacity={blink} />
            <circle cx={nev.cx} cy={nev.cy} r={9} fill={COLORS.signal} opacity={0.35 * blink} filter="url(#sglow)" />
          </g>
        )}
      </g>
    </svg>
  );
};
