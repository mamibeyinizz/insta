import React from 'react';
import {interpolate} from 'remotion';
import {PROV, PROVINCES} from '../../lib/geo';
import {BEBAS, MONO, OSWALD} from '../../components/Hud';
import {COLD, INK, RED, clamp, fit, lineBox, useB2} from './common';

// S10: "BÖLÜM 3 · SON SIĞINAK" + 3 ayrı 6 karelik tam ekran flash (koridor, LED, "GÜN 30") + CTA.
export const EndCard2: React.FC = () => {
  const {t, R, frame} = useB2();
  const ec = R.data.endCard!;
  const t0 = R.t('endStart');
  const a = interpolate(t, [t0, t0 + 0.3], [0, 1], clamp);
  const idx = ec.flashlar.findIndex((r) => frame >= R.f(r) && frame < R.f(r) + ec.flashKare);
  const fs = fit(ec.baslik, 860, BEBAS, 130);
  const ctaA = interpolate(t, [t0 + 0.4, t0 + 0.8], [0, 1], clamp);
  const pulse = 1 + 0.03 * Math.sin(t * Math.PI * 2 * 0.9);
  const nev = PROV['Nevşehir'];
  const dot = 0.55 + 0.45 * Math.sin(t * 5);
  return (
    <div style={{position: 'absolute', inset: 0, background: INK, opacity: a}}>
      <div style={{position: 'absolute', left: 50, width: 880, top: 360, textAlign: 'center', fontFamily: BEBAS, fontSize: fs, ...lineBox(fs), color: '#fff', letterSpacing: 5, whiteSpace: 'nowrap', textShadow: '0 0 36px rgba(255,30,30,.55)'}}>{ec.baslik}</div>
      {/* orta: karanlık Türkiye, yalnız sığınak (Nevşehir) noktası */}
      <svg width={880} height={460} viewBox="40 400 1000 720" preserveAspectRatio="xMidYMid meet" style={{position: 'absolute', left: 50, top: 720}}>
        {PROVINCES.map((p) => <path key={p.name} d={p.d} fill={p.name === 'Nevşehir' ? '#141414' : '#3a0000'} stroke="#140000" strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
        <circle cx={nev.cx} cy={nev.cy} r={9} fill={COLD} opacity={dot} />
        <circle cx={nev.cx} cy={nev.cy} r={22} fill="none" stroke={COLD} strokeOpacity={0.5 * dot} strokeWidth={2} />
      </svg>
      <div style={{position: 'absolute', left: 50, width: 880, top: 1240, display: 'flex', justifyContent: 'center', opacity: ctaA}}>
        <div style={{border: `2px solid ${RED}`, borderRadius: 16, padding: '6px 44px 12px', textAlign: 'center', transform: `scale(${pulse})`, boxShadow: '0 0 14px rgba(255,0,0,.35)'}}>
          <div style={{fontFamily: OSWALD, fontWeight: 500, fontSize: 44, ...lineBox(44), color: '#e0e0e0', letterSpacing: 3}}>{ec.alt}</div>
          <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 36, ...lineBox(36), paddingTop: 4, color: '#ff3b3b'}}>@korkukurgusu</div>
        </div>
      </div>
      {idx >= 0 && <Flash which={idx} frame={frame} />}
    </div>
  );
};

// ayrı, tam ekran 6 kare kesmeler (harita/kartla üst üste binmez)
const Flash: React.FC<{which: number; frame: number}> = ({which, frame}) => (
  <div style={{position: 'absolute', inset: 0, background: '#000', zIndex: 60}}>
    {which === 0 && (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect width={1080} height={1920} fill="#0a0807" />
        {[0, 1, 2, 3, 4].map((i) => { const s = 1 - i * 0.18; return <path key={i} d={`M${540 - 380 * s},${1500 - 520 * (1 - s)} L${540 - 380 * s},${900 - 300 * (1 - s)} Q540,${520 + 260 * (1 - s)} ${540 + 380 * s},${900 - 300 * (1 - s)} L${540 + 380 * s},${1500 - 520 * (1 - s)}`} fill="none" stroke="#000" strokeWidth={40 * s} />; })}
        <rect x={500} y={1040} width={80} height={200} fill="#000" />
      </svg>
    )}
    {which === 1 && (
      <svg width={1080} height={1920}><circle cx={540} cy={900} r={70} fill="#ff2020" /><circle cx={540} cy={900} r={260} fill={RED} opacity={0.25} /></svg>
    )}
    {which === 2 && (
      <div style={{position: 'absolute', left: 0, width: 940, top: 760, textAlign: 'center', fontFamily: BEBAS, fontSize: 220, ...lineBox(220), color: '#fff', letterSpacing: 8, transform: `translateX(${frame % 2 ? 6 : -6}px)`}}>GÜN 30</div>
    )}
  </div>
);
