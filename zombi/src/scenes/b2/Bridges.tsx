import React from 'react';
import {interpolate} from 'remotion';
import {COLD, INK, RED, breath, clamp, useB2} from './common';
import {MONO, OSWALD} from '../../components/Hud';

// S2: Boğaz gece silueti, 3 köprü (uzak→yakın parallax). Işıklar 10 kare arayla söner, bariyer iner, "KAPALI".
const BR = [
  {name: 'YAVUZ SULTAN SELİM', y: 840, x0: 120, x1: 960, tower: 150, scale: 0.55, par: 0.2},
  {name: 'FSM', y: 940, x0: 60, x1: 1000, tower: 200, scale: 0.75, par: 0.45},
  {name: '15 TEMMUZ ŞEHİTLER', y: 1060, x0: -40, x1: 1120, tower: 270, scale: 1, par: 0.8},
];
export const Bridges: React.FC = () => {
  const {t, R, frame} = useB2();
  const t0 = R.t('g5'), tOff = R.t('bridgeOff');
  const s = breath(t);
  const drift = (t - t0) * 6;
  return (
    <div style={{position: 'absolute', inset: 0, background: INK, overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `scale(${s})`, transformOrigin: '540px 960px'}}>
        <defs>
          <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#030406" /><stop offset="0.45" stopColor="#0a1018" /><stop offset="0.55" stopColor="#05070a" /></linearGradient>
          <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060a10" /><stop offset="1" stopColor="#020203" /></linearGradient>
          <filter id="bl"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <rect width={1080} height={1920} fill="url(#sky2)" />
        <circle cx={780} cy={420} r={46} fill={COLD} opacity={0.1} />
        {/* arka plan tepeler */}
        <path d={`M0,880 Q${180 - drift * 0.1},800 360,850 T760,830 T1080,860 L1080,1000 L0,1000 Z`} fill="#06080b" />
        <rect x={0} y={980} width={1080} height={940} fill="url(#water)" />
        {BR.map((b, i) => {
          const off = frame >= Math.round((tOff + i * 10 / 30) * 30);
          const k = interpolate(t, [tOff + i / 3, tOff + i / 3 + 0.25], [0, 1], clamp); // bariyer
          const dx = -drift * b.par;
          const tx1 = b.x0 + (b.x1 - b.x0) * 0.28 + dx, tx2 = b.x0 + (b.x1 - b.x0) * 0.72 + dx;
          const top = b.y - b.tower;
          const lights = Array.from({length: 22}, (_, j) => b.x0 + dx + ((b.x1 - b.x0) * (j + 0.5)) / 22);
          return (
            <g key={b.name}>
              <g fill="#000" stroke="#000">
                <rect x={tx1 - 7 * b.scale} y={top} width={14 * b.scale} height={b.tower + 60} />
                <rect x={tx2 - 7 * b.scale} y={top} width={14 * b.scale} height={b.tower + 60} />
                <rect x={b.x0 + dx} y={b.y} width={b.x1 - b.x0} height={10 * b.scale} />
                <path d={`M${b.x0 + dx},${b.y - 10} Q${(b.x0 + tx1) / 2},${b.y - 20} ${tx1},${top} Q${(tx1 + tx2) / 2},${b.y + 30} ${tx2},${top} Q${(tx2 + b.x1 + dx) / 2},${b.y - 20} ${b.x1 + dx},${b.y - 10}`} fill="none" strokeWidth={3 * b.scale} />
              </g>
              {!off && lights.map((x, j) => <circle key={j} cx={x} cy={b.y - 2} r={2.6 * b.scale + 0.6} fill={COLD} opacity={0.85} />)}
              {!off && lights.map((x, j) => <rect key={`r${j}`} x={x - 1.5} y={1000 + (b.y - 980) * 0.6} width={3} height={30 * b.scale} fill={COLD} opacity={0.12} filter="url(#bl)" />)}
              {/* bariyer: köprü girişinde kırmızı-beyaz kol iner */}
              <g transform={`translate(${b.x0 + dx + 40 + i * 60},${b.y - 6}) rotate(${-80 * (1 - k)})`}>
                {Array.from({length: 6}, (_, q) => <rect key={q} x={q * 14 * b.scale} y={-5 * b.scale} width={14 * b.scale} height={10 * b.scale} fill={q % 2 ? '#e8e8e8' : RED} />)}
              </g>
              {k > 0.9 && (
                <g transform={`translate(${tx2 - 65 * b.scale},${top - 24})`}>
                  <rect x={-6} y={-30 * b.scale} width={130 * b.scale + 12} height={38 * b.scale} rx={4} fill="#000" stroke={RED} strokeWidth={2} />
                  <text x={65 * b.scale} y={0} textAnchor="middle" fontFamily={OSWALD} fontWeight={600} fontSize={28 * b.scale} fill={RED} letterSpacing={3}>KAPALI</text>
                </g>
              )}
              <text x={540} y={b.y + 44 * b.scale + 10} textAnchor="middle" fontFamily={MONO} fontWeight={500} fontSize={18 + 6 * b.scale} fill="#6d7480" opacity={0.75} letterSpacing={3}>{b.name}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
