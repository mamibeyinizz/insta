import React from 'react';
import {interpolate} from 'remotion';
import {OSWALD} from '../../components/Hud';
import {INK, RED, breath, clamp, fit, hash, lineBox, useB2} from './common';

// S9: Kapadokya yeraltı şehri — taş dokulu dar oda, duvarda telsiz (kırmızı LED, ekranda ses dalgası).
// "Buraya… gelmeyin." büyük ortalı metin, harf harf; "gelmeyin"de 2 kare kırmızı flash. Koridor sonunda kıpırtısız silüet (0.15).
const MSG = 'Buraya… gelmeyin.';
export const Walkie: React.FC = () => {
  const {t, R, frame} = useB2();
  const tB = R.t('buraya'), tG = R.t('gelmeyin');
  const fG = R.f('gelmeyin');
  const sGel = MSG.indexOf('gelmeyin');
  // "Buraya…" kendi kelime süresinde, "gelmeyin." kelimesinde harf harf
  const n = t < tG ? Math.round(sGel * interpolate(t, [tB, tG - 0.05], [0, 1], clamp)) : sGel + Math.round((MSG.length - sGel) * interpolate(t, [tG, tG + 0.6], [0, 1], clamp));
  const led = Math.floor(t * 2) % 2 === 0;
  const talk = t >= R.t('t1+0.4') && t < R.t('e1');
  const fs = Math.min(96, fit(MSG, 860, OSWALD, 96, 600));
  return (
    <div style={{position: 'absolute', inset: 0, background: INK, overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `scale(${breath(t)})`, transformOrigin: '540px 800px'}}>
        <defs>
          <filter id="stone"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.04" numOctaves={4} seed={11} /><feColorMatrix values="0 0 0 0 0.07  0 0 0 0 0.06  0 0 0 0 0.055  0 0 0 0.45 0" /></filter>
          <radialGradient id="cor" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#0a0908" /></radialGradient>
          <radialGradient id="ledg"><stop offset="0" stopColor={RED} stopOpacity={0.7} /><stop offset="1" stopColor={RED} stopOpacity={0} /></radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="#060505" />
        <rect width={1080} height={1920} filter="url(#stone)" />
        {/* oyma taş bloklar */}
        {Array.from({length: 40}, (_, i) => <path key={i} d={`M${hash(i) * 1080},${hash(i + 1) * 1400} l${30 + hash(i + 2) * 90},${(hash(i + 3) - 0.5) * 20}`} stroke="#000" strokeOpacity={0.5} strokeWidth={3} />)}
        {/* koridor kemeri (arka plan) + belli belirsiz silüet */}
        <path d="M380,1080 L380,700 Q540,560 700,700 L700,1080 Z" fill="url(#cor)" />
        <g opacity={0.15} transform="translate(540,1010) scale(0.55)">
          <ellipse cx={0} cy={-150} rx={20} ry={24} fill="#3a3a3a" />
          <path d="M-34,-122 L34,-122 L44,0 L18,0 L10,-60 L-10,-60 L-18,0 L-44,0 Z" fill="#3a3a3a" />
        </g>
        <path d="M0,1080 L1080,1080 L1080,1920 L0,1920 Z" fill="#030303" />
        {/* duvarda telsiz */}
        <rect x={720} y={560} width={150} height={290} rx={18} fill="#000" />
        <rect x={812} y={440} width={14} height={130} fill="#000" />
        <rect x={738} y={600} width={114} height={70} rx={6} fill="#0b0c0e" />
        {talk && <path d={Array.from({length: 24}, (_, i) => `${i ? 'L' : 'M'}${744 + i * 4.4},${635 + Math.sin(i * 1.3 + t * 18) * 16 * hash(i + Math.floor(frame / 2))}`).join(' ')} fill="none" stroke={RED} strokeWidth={2.5} />}
        <circle cx={760} cy={580} r={7} fill={led ? '#ff2020' : '#3a0000'} />
        {led && <circle cx={760} cy={580} r={30} fill="url(#ledg)" />}
        {Array.from({length: 5}, (_, r) => <line key={r} x1={742} y1={700 + r * 22} x2={848} y2={700 + r * 22} stroke="#0d0e10" strokeWidth={8} />)}
      </svg>
      {t >= tB && (
        <div style={{position: 'absolute', left: 50, width: 880, top: 1170, textAlign: 'center', fontFamily: OSWALD, fontWeight: 600, fontSize: fs, ...lineBox(fs), color: '#fff', whiteSpace: 'nowrap', textShadow: '0 0 24px rgba(212,0,0,.45)'}}>
          {MSG.slice(0, n)}<span style={{opacity: 0}}>{MSG.slice(n)}</span>
        </div>
      )}
      {frame >= fG && frame < fG + 2 && <div style={{position: 'absolute', inset: 0, background: RED, opacity: 0.8}} />}
    </div>
  );
};
