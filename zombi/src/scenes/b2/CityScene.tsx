import React from 'react';
import {interpolate} from 'remotion';
import {Map} from '../../components/Map';
import {POPULATION} from '../../data/population';
import {rateAt} from '../../parts/b2.rates';
import {B2_CITY} from '../../parts/b2.config';
import {BEBAS, MONO, OSWALD} from '../../components/Hud';
import {COLD, INK, RED, breath, clamp, fit, hash, lineBox, useB2} from './common';

// S5: yorum şehri. Üst 2/3: Uludağ + teleferik silueti (sade: dağ sırtı, kablo, direkler, mahsur kabinler) ve
// aşağıda şehir (kubbe/minare/bina silueti), sokak lambaları tek tek söner. Orta: şehir kartı. Alt 1/3: küçük harita.
export const CityScene: React.FC = () => {
  const {t, R, B, frame} = useB2();
  const t0 = R.t('yorum');
  const l0 = R.t('lampsOff'), l1 = R.t('lampsEnd');
  const s = breath(t);
  const sway = Math.sin(t * 1.3) * 2.5;
  const name = B2_CITY.name.toLocaleUpperCase('tr');
  const fs = fit(name, 760, BEBAS, 190);
  const lamps = 34;
  const cardIn = interpolate(t, [t0 + 0.3, t0 + 0.7], [0, 1], clamp);
  const bubble = t >= t0 && t < t0 + 1.5;
  const blink = Math.floor(t * 3) % 2 === 0;
  const rate = (il: string) => (POPULATION[il] ? rateAt(B.kf[il], t) : 0);
  // teleferik: şehir (sol alt) → zirve (sağ üst)
  const A = [90, 1040], Z = [880, 360];
  const cab = (u: number) => [A[0] + (Z[0] - A[0]) * u, A[1] + (Z[1] - A[1]) * u - Math.sin(u * Math.PI) * 60];
  return (
    <div style={{position: 'absolute', inset: 0, background: INK, overflow: 'hidden'}}>
      <svg width={1080} height={1300} viewBox="0 0 1080 1300" style={{position: 'absolute', left: 0, top: 0, transform: `scale(${s})`, transformOrigin: '540px 700px'}}>
        <defs>
          <linearGradient id="sky5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#030406" /><stop offset="1" stopColor="#0b1119" /></linearGradient>
          <filter id="lg"><feGaussianBlur stdDeviation="4" /></filter>
        </defs>
        <rect width={1080} height={1300} fill="url(#sky5)" />
        {/* arka: Uludağ sırtı (soğuk ay ışığı kenarı) */}
        <path d={`M0,820 L160,690 L300,610 L430,520 L560,430 L700,380 L820,330 L900,340 L1000,400 L1080,450 L1080,1300 L0,1300 Z`} fill="#06080b" transform={`translate(${-(t - t0) * 3},0)`} />
        <path d={`M560,430 L700,380 L820,330 L900,340 L1000,400`} fill="none" stroke={COLD} strokeOpacity={0.18} strokeWidth={3} transform={`translate(${-(t - t0) * 3},0)`} />
        {/* orta: teleferik kablosu + direkler + mahsur kabinler */}
        <path d={`M${A[0]},${A[1]} Q${(A[0] + Z[0]) / 2},${(A[1] + Z[1]) / 2 - 120} ${Z[0]},${Z[1]}`} fill="none" stroke="#000" strokeWidth={3} />
        {[0.22, 0.5, 0.78].map((u, i) => { const [x, y] = cab(u); return <rect key={i} x={x - 5} y={y} width={10} height={1300} fill="#030304" />; })}
        {[0.33, 0.6, 0.86].map((u, i) => {
          const [x, y] = cab(u);
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${sway * (i % 2 ? -1 : 1)})`}>
              <line x1={0} y1={0} x2={0} y2={30} stroke="#000" strokeWidth={3} />
              <rect x={-28} y={30} width={56} height={46} rx={8} fill="#000" />
              <rect x={-20} y={38} width={40} height={16} fill={i === 1 && blink ? RED : '#0d0f12'} opacity={0.9} />
            </g>
          );
        })}
        {/* ön: şehir silueti (kubbe, minare, binalar) + sokak lambaları */}
        <path d="M0,1100 L0,1010 L60,1010 L60,980 L120,980 L120,1030 L170,1030 Q200,960 230,1030 L260,1030 L260,960 L270,940 L280,960 L280,1030 L330,1030 L330,990 L400,990 L400,1040 L450,1040 Q490,970 530,1040 Q570,990 610,1040 L640,1040 L640,950 L650,925 L660,950 L660,1040 L720,1040 L720,1000 L790,1000 L790,1030 L850,1030 L850,985 L920,985 L920,1040 L1080,1040 L1080,1300 L0,1300 Z" fill="#000" />
        {Array.from({length: lamps}, (_, i) => {
          const x = 20 + i * 31, y = 1060 + (i % 3) * 22;
          const off = l0 + (l1 - l0) * hash(i * 2.3);
          if (t >= off) return null;
          return <g key={i}><circle cx={x} cy={y} r={3} fill="#ffd9a0" /><circle cx={x} cy={y} r={12} fill="#ffd9a0" opacity={0.25} filter="url(#lg)" /></g>;
        })}
      </svg>
      {/* orta kart: şehir adı + GÜN (geri dönüş etiketi) */}
      <div style={{position: 'absolute', left: 60, width: 880, top: 560, textAlign: 'center', opacity: cardIn, transform: `translateY(${(1 - cardIn) * 20}px)`}}>
        <div style={{display: 'inline-block', background: 'rgba(0,0,0,.72)', border: `2px solid ${RED}`, borderRadius: 12, padding: `0 40px ${Math.ceil(fs * 0.08)}px`}}>
          <div style={{fontFamily: BEBAS, fontSize: fs, ...lineBox(fs), color: '#fff', letterSpacing: 6, textShadow: '0 0 30px rgba(212,0,0,.5)'}}>{name}</div>
          <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 48, ...lineBox(48), paddingTop: 14, color: RED, letterSpacing: 6}}>GÜN {B2_CITY.day}</div>
        </div>
      </div>
      {bubble && (
        <div style={{position: 'absolute', right: 160, top: 350, display: 'flex', alignItems: 'center', gap: 12, background: '#000', border: '1px solid #9a9a9a', borderRadius: 24, padding: '10px 18px 6px'}}>
          <svg width={36} height={32} viewBox="0 0 36 32"><path d="M4,4 H32 V22 H14 L6,29 V22 H4 Z" fill="none" stroke="#fff" strokeWidth={3} strokeLinejoin="round" /></svg>
          <span style={{fontFamily: OSWALD, fontWeight: 600, fontSize: 28, lineHeight: '40px', letterSpacing: 4, color: '#fff'}}>YORUMLARDAN</span>
        </div>
      )}
      {/* alt 1/3: küçük Türkiye haritası, yalnız şehir yanıp söner */}
      <Map x={140} y={1110} w={720} h={290} rate={rate}
        highlight={(il) => (il === B2_CITY.name ? (blink ? '#ff2a2a' : '#7a0000') : null)} />
    </div>
  );
};
