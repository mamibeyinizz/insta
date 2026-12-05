import React from 'react';
import {interpolate} from 'remotion';
import {MONO} from '../../components/Hud';
import {COLD, INK, RED, breath, clamp, hash, lineBox, useB2} from './common';

// S7: masada eski radyo. İbre kayar, her istasyonda cızırtı. Daktilo: "SON YAYIN · 21:00", sonra kesik
// "…bu bir tatbikat değildir…". "radyolar sustu" → ışık söner, çizgi düzleşir (sonrasını B2Video siyaha keser).
const L1 = 'SON YAYIN · 21:00';
const L2 = '…bu bir tatbikat değildir…';
export const RadioScene: React.FC = () => {
  const {t, R, frame} = useB2();
  const t0 = R.t('g14'), tSw = R.t('radioSweep'), tOff = R.t('radioOff'), tY = R.t('y1');
  const off = t >= tOff;
  const dim = interpolate(t, [tOff, tOff + 0.12], [1, 0], clamp);
  const needle = off ? interpolate(tOff, [tSw, tOff], [0, 1], clamp) : interpolate(t, [tSw, tOff], [0, 1], clamp);
  const nx = 300 + needle * 480;
  const n1 = Math.round(L1.length * interpolate(t, [t0 + 0.3, t0 + 1.4], [0, 1], clamp));
  const p2 = interpolate(t, [tY + 0.4, tOff - 0.2], [0, 1], clamp);
  const n2 = Math.round(L2.length * p2);
  const chop = hash(Math.floor(frame / 3)) > 0.3; // kesik kesik
  const amp = off ? 0 : 1;
  const wave = Array.from({length: 60}, (_, i) => `${i ? 'L' : 'M'}${300 + i * 8.1},${830 + Math.sin(i * 0.8 + t * 14) * 18 * amp * (0.4 + hash(i + Math.floor(frame / 2)) * 0.6)}`).join(' ');
  return (
    <div style={{position: 'absolute', inset: 0, background: INK, overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `scale(${breath(t)})`, transformOrigin: '540px 900px'}}>
        <defs>
          <radialGradient id="lamp" cx="0.5" cy="0.2" r="0.7"><stop offset="0" stopColor={COLD} stopOpacity={0.14} /><stop offset="1" stopColor={COLD} stopOpacity={0} /></radialGradient>
          <radialGradient id="dial"><stop offset="0" stopColor="#ff9a3c" stopOpacity={0.55} /><stop offset="1" stopColor="#ff9a3c" stopOpacity={0} /></radialGradient>
          <filter id="rg"><feGaussianBlur stdDeviation="8" /></filter>
        </defs>
        <rect width={1080} height={1920} fill="url(#lamp)" />
        {/* masa */}
        <path d="M0,1080 L1080,1020 L1080,1920 L0,1920 Z" fill="#030304" />
        <path d="M0,1080 L1080,1020" stroke={COLD} strokeOpacity={0.08} strokeWidth={3} />
        {/* radyo gövdesi + anten */}
        <line x1={820} y1={660} x2={915} y2={360} stroke="#000" strokeWidth={6} />
        <rect x={200} y={640} width={680} height={420} rx={40} fill="#000" />
        <rect x={200} y={640} width={680} height={420} rx={40} fill="none" stroke="#121418" strokeWidth={4} />
        {Array.from({length: 7}, (_, r) => Array.from({length: 5}, (_, c) => <circle key={`${r}-${c}`} cx={250 + c * 26} cy={690 + r * 46} r={8} fill="#0b0c0f" />))}
        {/* frekans göstergesi (turuncu) */}
        <rect x={290} y={760} width={500} height={140} rx={12} fill="#0a0806" />
        <rect x={290} y={760} width={500} height={140} rx={12} fill="#ff9a3c" opacity={0.18 * dim} />
        <ellipse cx={540} cy={830} rx={300} ry={110} fill="url(#dial)" opacity={dim} />
        {Array.from({length: 26}, (_, i) => <line key={i} x1={305 + i * 19} y1={770} x2={305 + i * 19} y2={i % 5 ? 785 : 795} stroke="#ff9a3c" strokeOpacity={0.3 + 0.6 * dim} strokeWidth={2} />)}
        <path d={wave} fill="none" stroke="#ffb066" strokeOpacity={0.35 + 0.6 * dim} strokeWidth={3} />
        <line x1={nx} y1={765} x2={nx} y2={895} stroke={RED} strokeWidth={4} />
        <circle cx={760} cy={990} r={34} fill="#0b0c0f" /><circle cx={320} cy={990} r={34} fill="#0b0c0f" />
        <circle cx={540} cy={990} r={8} fill={RED} opacity={dim} /><circle cx={540} cy={990} r={20} fill={RED} opacity={0.4 * dim} filter="url(#rg)" />
      </svg>
      {/* daktilo metin (görsel; seslendirme değil) */}
      <div style={{position: 'absolute', left: 60, width: 880, top: 1130, textAlign: 'center'}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 56, ...lineBox(56), color: '#ffb066', letterSpacing: 4, whiteSpace: 'nowrap'}}>
          {L1.slice(0, n1)}<span style={{opacity: 0}}>{L1.slice(n1)}</span>
        </div>
        <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 36, ...lineBox(36), color: '#d0d0d0', letterSpacing: 2, whiteSpace: 'nowrap', opacity: n2 > 0 && !off ? (chop ? 1 : 0.15) : 0}}>
          {L2.slice(0, n2)}<span style={{opacity: 0}}>{L2.slice(n2)}</span>
        </div>
      </div>
    </div>
  );
};
