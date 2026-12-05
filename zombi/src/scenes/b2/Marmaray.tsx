import React from 'react';
import {interpolate} from 'remotion';
import {COLD, RED, breath, clamp, useB2} from './common';

// S3: tünel içi POV. Halka ışıklar hızla akar, beyazdan kırmızıya döner. Sonda raylarda bir silüet;
// çarpmadan 2 kare önce kesme → siyah.
const VP = {x: 540, y: 820};
export const Marmaray: React.FC = () => {
  const {t, R} = useB2();
  const t0 = R.t('trainStart'), tRed = R.t('trainRed'), tFig = R.t('trainFigure'), tCut = R.t('trainCut');
  if (t >= tCut) return <div style={{position: 'absolute', inset: 0, background: '#000'}} />;
  const red = interpolate(t, [tRed, tRed + 0.5], [0, 1], clamp);
  const col = (a: number) => `rgba(${Math.round(207 + (212 - 207) * red)},${Math.round(227 * (1 - red))},${Math.round(255 * (1 - red))},${a})`;
  const speed = 2.4;
  const rings = Array.from({length: 14}, (_, i) => {
    const z = ((i / 14 + (t - t0) * speed * 0.25) % 1); // 0 uzak → 1 yakın
    return Math.pow(z, 3);
  }).sort((a, b) => a - b);
  const fig = interpolate(t, [tFig, tCut], [0.06, 0.95], clamp);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#020203', overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `scale(${breath(t)})`, transformOrigin: `${VP.x}px ${VP.y}px`}}>
        <defs><filter id="tg"><feGaussianBlur stdDeviation="6" /></filter><radialGradient id="vp"><stop offset="0" stopColor={col(0.25)} /><stop offset="1" stopColor="rgba(0,0,0,0)" /></radialGradient></defs>
        <circle cx={VP.x} cy={VP.y} r={260} fill="url(#vp)" />
        {/* raylar */}
        <g stroke="#15171b" strokeWidth={6}><line x1={VP.x - 8} y1={VP.y + 10} x2={240} y2={1920} /><line x1={VP.x + 8} y1={VP.y + 10} x2={840} y2={1920} /></g>
        {rings.map((z, i) => {
          const s = 0.03 + z * 1.6;
          const w = 900 * s, h = 1000 * s;
          return (
            <g key={i} opacity={Math.min(1, z * 3)}>
              <rect x={VP.x - w / 2} y={VP.y - h * 0.55} width={w} height={h} rx={w * 0.45} fill="none" stroke="#0c0d10" strokeWidth={10 * s + 1} />
              <circle cx={VP.x - w * 0.42} cy={VP.y - h * 0.1} r={6 * s + 1} fill={col(0.95)} />
              <circle cx={VP.x + w * 0.42} cy={VP.y - h * 0.1} r={6 * s + 1} fill={col(0.95)} />
              <circle cx={VP.x - w * 0.42} cy={VP.y - h * 0.1} r={22 * s + 2} fill={col(0.35)} filter="url(#tg)" />
              <circle cx={VP.x + w * 0.42} cy={VP.y - h * 0.1} r={22 * s + 2} fill={col(0.35)} filter="url(#tg)" />
            </g>
          );
        })}
        {/* raylarda duran silüet (yüz yok, kıpırtısız) */}
        {t >= tFig && (
          <g transform={`translate(${VP.x},${VP.y + 40 + fig * 520}) scale(${fig * 3.2})`}>
            <ellipse cx={0} cy={-150} rx={20} ry={24} fill="#000" />
            <path d="M-34,-122 L34,-122 L44,0 L18,0 L10,-60 L-10,-60 L-18,0 L-44,0 Z" fill="#000" />
            <path d="M-34,-120 L-48,-50 M34,-120 L48,-50" stroke="#000" strokeWidth={14} />
          </g>
        )}
        {red > 0 && <rect width={1080} height={1920} fill={RED} opacity={0.05 * red} />}
      </svg>
      {/* tren ön camı çerçevesi */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d="M0,0 H1080 V1920 H0 Z M90,300 Q540,250 990,300 L1010,1300 Q540,1360 70,1300 Z" fill="#000" fillRule="evenodd" />
        <path d="M90,300 Q540,250 990,300 L1010,1300 Q540,1360 70,1300 Z" fill="none" stroke="#111318" strokeWidth={10} />
        <line x1={540} y1={1330} x2={300} y2={980} stroke="#0a0b0d" strokeWidth={8} opacity={0.8} />
        <path d="M70,1310 Q540,1370 1010,1310" fill="none" stroke={COLD} strokeOpacity={0.08} strokeWidth={4} />
      </svg>
    </div>
  );
};
