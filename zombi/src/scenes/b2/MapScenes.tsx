import React from 'react';
import {interpolate} from 'remotion';
import {Map, boundsOf} from '../../components/Map';
import {PROV, pt} from '../../lib/geo';
import {counterValue} from '../../lib/state';
import {POPULATION} from '../../data/population';
import {COAST3, WINTER, rateAt} from '../../parts/b2.rates';
import {MONO, OSWALD} from '../../components/Hud';
import {COLD, RED, clamp, hash, useB2} from './common';

// harita modu kutusu: sağ 140px boş, alt panelin üstünde
export const MAP_BOX2 = {x: 40, y: 330, w: 900, h: 820};

const useRate = () => {
  const {B, t} = useB2();
  return (il: string) => (POPULATION[il] ? rateAt(B.kf[il], t) : 0);
};

// ── S4: İstanbul yakın plan, Avrupa → Anadolu kırmızı dalga Marmaray hattı boyunca
const MARMARAY = [[28.77, 41.02], [28.87, 40.995], [28.95, 41.005], [29.015, 41.025], [29.035, 40.997], [29.1, 40.96], [29.23, 40.88], [29.43, 40.8]].map(([a, b]) => pt(a, b));
const BOGAZ = [[29.12, 41.23], [29.07, 41.15], [29.06, 41.09], [29.03, 41.05], [29.0, 41.02], [28.99, 41.0]].map(([a, b]) => pt(a, b));
const line = (p: [number, number][]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
export const IstanbulMap: React.FC = () => {
  const {t, R, frame} = useB2();
  const rate = useRate();
  const ist = PROV['İstanbul'];
  const b = boundsOf(['İstanbul']);
  const w0 = R.t('istWave0'), w1 = R.t('istWave1');
  const p = interpolate(t, [w0, w1], [0, 1], clamp);
  const xEdge = b.x0 + (b.x1 - b.x0) * p;
  const hours = Math.floor(counterValue(R, 'saat72', frame));
  const ww = b.x1 - b.x0;
  return (
    <>
      <Map {...MAP_BOX2} focus={['İstanbul']} pad={0.06} rate={(il) => (il === 'İstanbul' ? 0 : rate(il))}
        defs={<>
          <clipPath id="istc"><path d={ist.d} /></clipPath>
          <filter id="wv" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves={2} seed={3} /><feDisplacementMap in="SourceGraphic" scale={ww * 0.04} /></filter>
          <linearGradient id="wg" x1="0" x2="1"><stop offset="0" stopColor="#b00000" /><stop offset="0.85" stopColor="#d40000" /><stop offset="1" stopColor="#ff2a2a" /></linearGradient>
        </>}>
        <g clipPath="url(#istc)">
          <rect x={b.x0 - ww} y={b.y0 - ww} width={xEdge - b.x0 + ww} height={(b.y1 - b.y0) + 2 * ww} fill="url(#wg)" filter="url(#wv)" />
        </g>
        <path d={ist.d} fill="none" stroke="#e9e9e9" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
        <path d={line(BOGAZ)} fill="none" stroke={COLD} strokeOpacity={0.55} strokeWidth={3} vectorEffect="non-scaling-stroke" />
        <path d={line(MARMARAY)} fill="none" stroke="#ff3b3b" strokeWidth={4} strokeDasharray="10 6" vectorEffect="non-scaling-stroke" strokeDashoffset={-frame * 2} />
        {MARMARAY.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={ww * 0.006} fill="#fff" />)}
      </Map>
      <div style={{position: 'absolute', left: 60, top: MAP_BOX2.y + 10, fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: '#ff3b3b', background: '#000', border: '1px solid #ff3b3b', borderRadius: 26, padding: '12px 22px 8px'}}>MARMARAY</div>
      <div style={{position: 'absolute', right: 160, top: MAP_BOX2.y + 10, textAlign: 'right', background: 'rgba(0,0,0,.8)', border: '1px solid rgba(212,0,0,.8)', borderRadius: 10, padding: '16px 22px 8px'}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 64, lineHeight: '72px', color: '#fff'}}>{hours}</div>
        <div style={{fontFamily: OSWALD, fontWeight: 600, fontSize: 30, lineHeight: '40px', letterSpacing: 6, color: RED}}>SAAT</div>
      </div>
    </>
  );
};

// ── S6: tam Türkiye, kıyı şeridi ışıkları tek tek söner
const COAST_DOTS = [[26.41, 40.15], [26.69, 39.31], [26.89, 39.07], [27.14, 38.42], [26.3, 38.32], [27.26, 37.86], [27.27, 37.38], [27.43, 37.04], [27.69, 36.72], [28.27, 36.85], [29.12, 36.62], [29.64, 36.2], [30.56, 36.6], [30.71, 36.89], [31.4, 36.77], [32.0, 36.54], [32.31, 36.27], [32.83, 36.08], [33.93, 36.38], [34.3, 36.6], [34.64, 36.8], [34.89, 36.92], [35.32, 37.0], [35.38, 36.57], [35.79, 36.77], [36.17, 36.59]];
export const CoastMap: React.FC = () => {
  const {t, R, frame} = useB2();
  const rate = useRate();
  const a = R.t('izmir'), z = R.t('coastEnd');
  const flash = (il: string) => {
    if (!COAST3.includes(il)) return null;
    const k = R.t(il === 'İzmir' ? 'izmir' : il === 'Antalya' ? 'antalya' : 'adana');
    return t >= k && t < k + 0.25 && frame % 4 < 2 ? '#ff2a2a' : null;
  };
  return (
    <Map {...MAP_BOX2} rate={rate} highlight={flash}>
      {COAST_DOTS.map(([lon, lat], i) => {
        const [x, y] = pt(lon, lat);
        const tOff = a + ((z - a) * i) / COAST_DOTS.length;
        const o = interpolate(t, [tOff, tOff + 0.15], [1, 0], clamp);
        return o > 0 ? <circle key={i} cx={x} cy={y} r={3.2} fill="#fff" opacity={o * (0.75 + 0.25 * hash(i + frame))} /> : null;
      })}
      {COAST3.map((il) => {
        const p = PROV[il];
        return <text key={il} x={p.cx} y={p.cy + 4} textAnchor="middle" fontFamily={OSWALD} fontWeight={600} fontSize={16} fill="#fff" stroke="#000" strokeWidth={3} paintOrder="stroke">{il.toLocaleUpperCase('tr')}</text>;
      })}
    </Map>
  );
};

// ── S8: Karadeniz + Doğu Anadolu: kar/sis partikülleri il poligonlarının İÇİNE clip'li; kırmızı yayılma titreyerek yavaşlar
export const WinterMap: React.FC = () => {
  const {t, frame} = useB2();
  const rate = useRate();
  const b = boundsOf(WINTER);
  const N = 260;
  const jitter = (il: string) => (WINTER.includes(il) ? 0.82 + 0.18 * Math.sin(frame * 0.9 + il.length * 1.7) : 1);
  return (
    <Map {...MAP_BOX2} rate={rate} fillOpacity={jitter}
      defs={<clipPath id="wclip">{WINTER.map((il) => <path key={il} d={PROV[il].d} />)}</clipPath>}>
      <g clipPath="url(#wclip)">
        <rect x={b.x0} y={b.y0} width={b.x1 - b.x0} height={b.y1 - b.y0} fill="#cfd6df" opacity={0.08} />
        {Array.from({length: N}, (_, i) => {
          const sx = hash(i * 3.1), sy = hash(i * 7.7), sp = 0.3 + hash(i) * 0.7;
          const x = b.x0 + ((sx * (b.x1 - b.x0) + t * 14 * sp) % (b.x1 - b.x0));
          const y = b.y0 + ((sy * (b.y1 - b.y0) + t * 22 * sp) % (b.y1 - b.y0));
          return <circle key={i} cx={x} cy={y} r={0.9 + hash(i * 1.3) * 1.6} fill="#eef3fa" opacity={0.35 + 0.35 * hash(i + 5)} />;
        })}
      </g>
    </Map>
  );
};
