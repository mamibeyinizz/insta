import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {BOX, FPS, H, W} from '../lib/config';
import {counterValue} from '../lib/state';
import {useTiming} from '../lib/timing';
import {PROV, PROVINCES} from '../lib/geo';
import {BEBAS, MONO, OSWALD} from './Hud';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const hash = (n: number) => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Sahneye özel katmanlar: hook kartı, telefon dalgası, siren, sayaçlar, kararmalar, son kart. */
export const SceneFx: React.FC = () => {
  const frame = useCurrentFrame();
  const R = useTiming();
  const t = frame / FPS;
  const out: React.ReactNode[] = [];

  // ── [0–4] HOOK: ilk karede tam dolu "ACİL DURUM YAYINI" kartı (hayalî; logo/kurum adı yok)
  const tFlash = R.t('flash');
  if (t < tFlash) {
    // başlık 0–8. karede glitch ile belirir
    const gl = frame < 8;
    const gOp = gl ? [0.2, 0.9, 0.35, 1, 0.6, 1, 0.85, 1][frame] : 1;
    const gX = gl ? (hash(frame) - 0.5) * 36 : 0;
    // alt satır: seslendirmeyle eş zamanlı daktilo (h0 cümlesi)
    const h0 = R.sentences.find((x) => x.id === 'h0');
    const line = 'BU HARİTA 30 GÜN BOYUNCA GÜNCELLENDİ';
    const tp = h0 ? Math.min(1, Math.max(0, (t - h0.start) / Math.max(0.1, h0.end - h0.start - 0.15))) : 1;
    const nChar = Math.round(line.length * tp);
    const stripe = (top: number, dir: number) => (
      <div style={{position: 'absolute', left: 0, top, width: W, height: 56, backgroundImage: 'repeating-linear-gradient(135deg, #d40000 0 28px, #0b0b0b 28px 56px)', backgroundPositionX: dir * frame * 4}} />
    );
    out.push(
      <div key="hook" style={{position: 'absolute', inset: 0}}>
        {stripe(BOX.y + 120, -1)}
        <div style={{position: 'absolute', left: 0, top: BOX.y + 176, width: W, height: 400, background: 'rgba(8,8,8,.93)', borderTop: '3px solid #d40000', borderBottom: '3px solid #d40000'}}>
          <div style={{width: 940, textAlign: 'center', paddingTop: 66, whiteSpace: 'nowrap', fontFamily: BEBAS, fontSize: 124, lineHeight: '130px', color: '#fff', letterSpacing: 4,
            opacity: gOp, transform: `translateX(${gX}px)`, textShadow: gl ? '6px 0 0 rgba(255,0,40,.9), -6px 0 0 rgba(0,220,255,.6)' : 'none'}}>ACİL DURUM YAYINI</div>
          <div style={{width: 940, textAlign: 'center', marginTop: 38, whiteSpace: 'nowrap', fontFamily: OSWALD, fontWeight: 600, fontSize: 48, lineHeight: '58px', color: '#ff3b3b', letterSpacing: 0}}>
            {line.slice(0, nChar)}<span style={{opacity: 0}}>{line.slice(nChar)}</span>
          </div>
        </div>
        {stripe(BOX.y + 576, 1)}
      </div>,
    );
  }

  // ── [4–12] TELEFON: ses dalgası + 112 sayacı
  const tCall = R.t('callStart'), tAmb = R.t('ambStart');
  if (t >= tCall && t < tAmb) {
    const a = interpolate(t, [tCall, tCall + 0.3, tAmb - 0.4, tAmb], [0, 1, 1, 0], clamp);
    const phone = counterValue(R, 'telefon', frame);
    // konuşma zarfı: cümleler içinde güçlü, aralarda zayıf (ses analizi olmadan sentetik)
    const sp = R.sentences.find((s) => !s.gizli && t >= s.start && t <= s.end);
    const env = sp ? 1 : 0.18;
    const N = 37;
    out.push(
      <div key="call" style={{position: 'absolute', left: 0, top: BOX.y + 20, width: W, height: 330, opacity: a}}>
        <div style={{width: 940, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 52, color: '#fff', letterSpacing: 4}}>
          <span style={{color: '#ff2a2a'}}>●</span> 112 · {mmss(phone)}
        </div>
        <svg width={940} height={240} style={{marginTop: 24}}>
          {Array.from({length: N}, (_, i) => {
            const c = (i - (N - 1) / 2) / ((N - 1) / 2);
            const amp = (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 9 + i * 0.9) * Math.sin(t * 5.3 - i * 0.47))) * env * (1 - 0.55 * c * c);
            const h = 8 + amp * 200;
            return <rect key={i} x={20 + i * 24.5} y={120 - h / 2} width={14} height={h} rx={7} fill="#ff3b3b" opacity={0.95} />;
          })}
        </svg>
      </div>,
    );
  }
  // "beni tanımıyor" → ekran 0.3 sn kararır
  const tBlack1 = R.t('blackout1');
  if (t >= tBlack1 && t < tBlack1 + 0.3) out.push(<div key="b1" style={{position: 'absolute', inset: 0, background: '#000', zIndex: 50}} />);

  // ── [12–20] AMBULANS: dönen mavi-kırmızı siren vinyeti + acil servis sayacı
  const tChild = R.t('childStart');
  if (t >= tAmb && t < R.t('gun1')) {
    const a = interpolate(t, [tAmb, tAmb + 0.4, R.t('gun1') - 0.4, R.t('gun1')], [0, 1, 1, 0], clamp);
    const ang = (t * 360 * 0.9) % 360;
    out.push(
      <div key="siren" style={{position: 'absolute', inset: 0, opacity: a * 0.9, background: `conic-gradient(from ${ang}deg at 50% 50%, rgba(255,0,20,.75), rgba(255,0,20,0) 22%, rgba(0,100,255,.75) 50%, rgba(0,100,255,0) 72%, rgba(255,0,20,.75))`, WebkitMaskImage: 'radial-gradient(ellipse at center, transparent 52%, #000 100%)', maskImage: 'radial-gradient(ellipse at center, transparent 52%, #000 100%)'}} />,
    );
    const er = Math.round(counterValue(R, 'acil', frame));
    out.push(
      <div key="er" style={{position: 'absolute', left: 60, top: BOX.y + 30, opacity: a}}>
        <div style={{fontFamily: OSWALD, fontWeight: 600, fontSize: 26, letterSpacing: 5, color: '#9a9a9a'}}>ACİL SERVİS</div>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 110, lineHeight: '110px', color: '#ff3030'}}>{String(er).padStart(2, '0')}</div>
      </div>,
    );
  }

  // ── [20–30] 60 ŞEHİR sayacı (sağ üst, güvenli alan içinde)
  if (t >= R.t('sehirStart') && t < R.t('gun4')) {
    const a = interpolate(t, [R.t('sehirStart'), R.t('sehirStart+0.3'), R.t('sehirEnd'), R.t('sehirEnd+0.6')], [0, 1, 1, 0], clamp);
    const n = Math.round(counterValue(R, 'sehir', frame));
    out.push(
      <div key="sehir" style={{position: 'absolute', left: 540, width: 400, top: BOX.y + 24, opacity: a, textAlign: 'right'}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 80, lineHeight: '80px', color: '#fff'}}>{n}</div>
        <div style={{fontFamily: OSWALD, fontWeight: 600, fontSize: 36, letterSpacing: 6, color: '#ff3b3b'}}>ŞEHİR</div>
      </div>,
    );
  }

  // ── Esenler'e varış: 0.5 sn tam siyah
  const tBlack2 = R.t('blackout2');
  if (t >= tBlack2 && t < tBlack2 + 0.3) out.push(<div key="b2" style={{position: 'absolute', inset: 0, background: '#000', zIndex: 50}} />);

  // ── Çocuk sahnesi: kırmızıya dönüş anında 2 karelik tam ekran kırmızı flash
  void tChild;
  const fRed = R.f('redDot');
  if (frame >= fRed && frame < fRed + 2) out.push(<div key="redflash" style={{position: 'absolute', inset: 0, background: '#e00000', opacity: 0.85, zIndex: 50}} />);

  // ── [56–60] SON KART
  const ec = R.data.endCard;
  const tEnd = R.t('endStart');
  if (ec && t >= tEnd) {
    const a = interpolate(t, [tEnd, tEnd + 0.4], [0, 1], clamp);
    const idx = ec.flashlar.findIndex((r) => frame >= R.f(r) && frame < R.f(r) + ec.flashKare);
    out.push(
      <div key="end" style={{position: 'absolute', inset: 0, background: '#0a0a0a', opacity: a, zIndex: 5}} />,
      <div key="end2" style={{position: 'absolute', inset: 0, opacity: a, zIndex: 6}}>
        <div style={{position: 'absolute', left: 0, top: 360, width: 940, textAlign: 'center', fontFamily: BEBAS, fontSize: 150, lineHeight: '150px', color: '#fff', letterSpacing: 6, textShadow: '0 0 36px rgba(255,30,30,.6)'}}>{ec.baslik}</div>
        {idx >= 0 && <EndFlash which={idx} frame={frame} />}
        <div style={{position: 'absolute', left: 0, top: 1290, width: 940, textAlign: 'center', opacity: interpolate(t, [tEnd + 0.6, tEnd + 1.0], [0, 1], clamp)}}>
          <div style={{fontFamily: OSWALD, fontWeight: 500, fontSize: 40, color: '#d0d0d0', letterSpacing: 4}}>{ec.alt}</div>
          <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 32, color: '#ff3b3b', marginTop: 10}}>@korkukurgusu</div>
        </div>
      </div>,
    );
  }
  return <>{out}</>;
};

// 6 karelik flash'lar: 0 Boğaz köprüsü silueti · 1 kırmızı İstanbul haritası · 2 telsiz dalgası
const EndFlash: React.FC<{which: number; frame: number}> = ({which, frame}) => {
  const y = 560, h = 640;
  return (
    <div style={{position: 'absolute', left: 0, top: y, width: W, height: h, overflow: 'hidden', background: '#050505'}}>
      {which === 0 && (
        <svg width={W} height={h} viewBox={`0 0 ${W} ${h}`}>
          <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050505" /><stop offset="0.75" stopColor="#3a0505" /><stop offset="1" stopColor="#120202" /></linearGradient></defs>
          <rect width={W} height={h} fill="url(#sky)" />
          <rect y={470} width={W} height={170} fill="#050202" />
          <g stroke="#000" fill="#000">
            <rect x={250} y={150} width={26} height={340} /><rect x={760} y={150} width={26} height={340} />
            <rect x={0} y={400} width={W} height={20} />
            <path d="M0,300 Q125,470 250,163 Q505,520 760,163 Q900,440 1080,300" fill="none" strokeWidth={5} />
            {Array.from({length: 25}, (_, i) => { const x = 270 + i * 20; const yy = 200 + Math.abs(x - 505) * 0.47; return <line key={i} x1={x} y1={yy} x2={x} y2={400} strokeWidth={2} />; })}
          </g>
        </svg>
      )}
      {which === 1 && (
        <svg width={W} height={h} viewBox="20 380 1040 760" preserveAspectRatio="xMidYMid meet">
          {PROVINCES.map((p) => <path key={p.name} d={p.d} fill="#1a0000" stroke="#3a0000" strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
          <path d={PROV['İstanbul'].d} fill="#d40000" />
        </svg>
      )}
      {which === 2 && (
        <svg width={W} height={h} viewBox={`0 0 ${W} ${h}`}>
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={540} cy={320} r={60 + i * 70} fill="none" stroke="#3dff7a" strokeWidth={3} opacity={0.9 - i * 0.2} />)}
          <path d={`M60,320 ${Array.from({length: 60}, (_, i) => `L${60 + i * 16.5},${320 + Math.sin(i * 0.9 + frame) * (90 * Math.sin((i / 59) * Math.PI)) * (0.6 + hash(i) * 0.6)}`).join(' ')}`} fill="none" stroke="#3dff7a" strokeWidth={5} />
        </svg>
      )}
    </div>
  );
};
void H;
