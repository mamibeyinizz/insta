import React from 'react';
import {Easing, interpolate} from 'remotion';
import {COLD, INK, RED, breath, clamp, useB2} from './common';

// S1: karanlık hastane odası. Kare 0'dan itibaren oda, monitör ve çocuk görünür (boş/siyah kare yok).
export const ChildRoom: React.FC = () => {
  const {t, R} = useB2();
  const t0 = R.t('c1'), t1 = R.t('g5');
  const zoom = interpolate(t, [t0, t1], [1.0, 1.25], clamp) * breath(t);
  const tRise = R.t('rise');
  const rise = interpolate(t, [tRise, tRise + 24 / 30], [0, 70], {...clamp, easing: Easing.in(Easing.quad)});
  const flicker = t >= tRise && t < tRise + 1.2 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 47)) : 1;
  // gözler: 1.2 sn'de 8 karede kırmızı yanar, sonra hafif glow nabzı
  const tEye = t0 + 1.2;
  const eye = interpolate(t, [tEye, tEye + 8 / 30], [0, 1], clamp);
  const pulse = 0.75 + 0.25 * Math.sin(t * 5);
  // monitör: düz → flatline (0.3–0.7) → tek bip ile geri gelir → periyodik
  const tBack = t0 + 0.75;
  const ecg = (x: number) => {
    // x: 0..1 ekran; kayan çizgi
    if (t < tBack) return 0;
    const phase = ((t - tBack) * 1.1 - x * 1.6) % 1;
    const p = phase < 0 ? phase + 1 : phase;
    if (t - tBack - x * 1.6 / 1.1 < 0) return 0;
    return p < 0.04 ? -p * 25 : p < 0.08 ? (p - 0.04) * 60 - 1 : p < 0.12 ? 1.4 - (p - 0.08) * 35 : 0;
  };
  const N = 80;
  const pts = Array.from({length: N}, (_, i) => `${i === 0 ? 'M' : 'L'}${714 + i * 2.6},${700 - ecg(i / N) * 40}`).join(' ');
  return (
    <div style={{position: 'absolute', inset: 0, background: INK, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '430px 1010px'}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0d1218" /><stop offset="0.6" stopColor="#07080a" /><stop offset="1" stopColor="#040405" /></linearGradient>
            <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={COLD} stopOpacity={0.22} /><stop offset="1" stopColor={COLD} stopOpacity={0} /></linearGradient>
            <filter id="glow"><feGaussianBlur stdDeviation="5" /></filter>
          </defs>
          <rect width={1080} height={1920} fill="url(#wall)" />
          {/* arka plan: pencere (soğuk mavi gece ışığı) */}
          <g opacity={flicker}>
            <rect x={110} y={430} width={300} height={430} fill={COLD} opacity={0.18} />
            <path d="M110,860 L410,860 L760,1180 L260,1180 Z" fill="url(#beam)" />
          </g>
          <g stroke="#020203" strokeWidth={14} fill="none"><rect x={110} y={430} width={300} height={430} /><line x1={260} y1={430} x2={260} y2={860} /><line x1={110} y1={645} x2={410} y2={645} /></g>
          {/* orta plan: yatak */}
          <rect x={0} y={1180} width={1080} height={740} fill="#030304" />
          <rect x={210} y={1035} width={640} height={60} rx={10} fill="#0a0b0d" />
          <rect x={210} y={1095} width={22} height={150} fill="#060607" /><rect x={828} y={1095} width={22} height={150} fill="#060607" />
          <rect x={190} y={960} width={30} height={140} rx={6} fill="#08090b" />
          {/* çocuk: gövde kalça ekseni etrafında doğrulur (0→70°) */}
          <g transform={`rotate(${rise} 520 1020)`}>
            <path d="M520,1022 L330,1018 Q300,1012 300,995 Q302,982 330,980 L520,986 Z" fill="#000" />
            <circle cx={286} cy={990} r={34} fill="#000" />
            <g opacity={eye * pulse}>
              <circle cx={268} cy={984} r={4.5} fill={RED} filter="url(#glow)" /><circle cx={286} cy={982} r={4.5} fill={RED} filter="url(#glow)" />
              <circle cx={268} cy={984} r={2.6} fill="#ff3030" /><circle cx={286} cy={982} r={2.6} fill="#ff3030" />
            </g>
          </g>
          {/* battaniye (bacaklar) */}
          <path d="M500,1040 Q520,985 600,990 L820,1000 Q850,1004 850,1035 Z" fill="#0c0d10" />
          {/* ön plan: kalp monitörü (kırmızı çizgi) */}
          <rect x={890} y={760} width={14} height={480} fill="#020203" />
          <rect x={696} y={600} width={236} height={170} rx={12} fill="#0b0c0e" stroke="#16181b" strokeWidth={4} />
          <rect x={708} y={612} width={212} height={146} rx={6} fill="#020202" />
          <path d={pts} fill="none" stroke={RED} strokeWidth={3} />
          <path d={pts} fill="none" stroke={RED} strokeWidth={8} opacity={0.35} filter="url(#glow)" />
        </svg>
      </div>
    </div>
  );
};
