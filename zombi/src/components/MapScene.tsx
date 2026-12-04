import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {BOX, COLORS, FPS, H, MAP_BOX, W} from '../lib/config';
import {ESENLER, KIZILAY_S, MAMAK, PROV, PROVINCES, ROUTES, ULUS_S, ASTI_S, bezier, bezierAngle} from '../lib/geo';
import {camera, camTransform} from '../lib/camera';
import {provProgress} from '../lib/state';
import {useTiming} from '../lib/timing';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const mixc = (a: number[], b: number[], p: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(',')})`;
const RED = [0xb0, 0, 0], DARK = [0x4a, 0, 0];
const smooth = (x: number) => x * x * (3 - 2 * x);
const [[MX0, MY0], [MX1, MY1]] = MAP_BOX;
const BUS_DUR = 3.2;
// harita kutusu kenarlarında 120px yumuşak geçiş: dikdörtgen sınır görünmesin
const F = 120;
const EDGE_FADE: React.CSSProperties = {
  WebkitMaskImage: `linear-gradient(to bottom, transparent ${BOX.y}px, #000 ${BOX.y + F}px, #000 ${BOX.y + BOX.h - F}px, transparent ${BOX.y + BOX.h}px), linear-gradient(to right, transparent 0px, #000 ${F}px, #000 ${W - F}px, transparent ${W}px)`,
  WebkitMaskComposite: 'source-in', maskComposite: 'intersect',
};
// yarı saydam siyah "pill" etiket (dünya koordinatında, ekran pikseli ölçüsünde)
const Pill: React.FC<{x: number; y: number; text: string; rs: (n: number) => number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; font?: string; bg?: string}> = ({x, y, text, rs, size = 24, color = '#fff', anchor = 'start', font = 'Oswald', bg = 'rgba(0,0,0,.72)'}) => {
  const w = rs(text.length * size * 0.62 + 22), h = rs(size + 14);
  const left = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  return (
    <g>
      <rect x={left} y={y - h / 2} width={w} height={h} rx={h / 2} fill={bg} />
      <text x={left + w / 2} y={y + rs(size * 0.36)} textAnchor="middle" fontFamily={font} fontWeight={600} fontSize={rs(size)} fill={color} letterSpacing={rs(1.5)}>{text}</text>
    </g>
  );
};

export const MapScene: React.FC = () => {
  const frame = useCurrentFrame();
  const R = useTiming();
  const t = frame / FPS;
  const cam = camera(R, frame);
  const sc = cam.scale;
  const rs = (px: number) => px / sc; // ekran pikseli → dünya birimi

  const prog = R.data.provinceTimeline.map((e) => ({e, p: provProgress(R, e.il, frame)}));
  const infected = prog.filter((x) => x.p > 0);
  const done = infected.filter((x) => x.p >= 1);
  const growing = infected.filter((x) => x.p < 1);

  const tCall = R.t('callStart'), tAmb = R.t('ambStart'), tSp = R.t('gun1'), tChild = R.t('childStart');
  const mapDim = t < R.t('flash') ? 0 : t < tChild ? (t >= tCall && t < tAmb ? 0.55 : 1) : interpolate(t, [tChild, tChild + 1], [1, 0.35], clamp);
  const pulse = (i: number) => 0.85 + 0.15 * Math.sin(t * 2 * Math.PI * 0.8 + i * 0.7); // 0.7 ↔ 1.0
  const dkAnk = smooth(interpolate(t, [R.t('darkStart'), R.t('darkEnd')], [0, 1], clamp));

  // hook: flash-forward (Gün 30) + rewind
  const tFlash = R.t('flash'), flashEnd = tFlash + 4 / FPS, tRew = R.t('rewindEnd');
  const flashOn = t >= tFlash && t < flashEnd;
  const rew = t >= flashEnd && t < tRew ? (t - flashEnd) / (tRew - flashEnd) : -1;
  const redAll = flashOn || rew >= 0;
  const wipeX = flashOn ? MX1 + 400 : MX1 + 40 - (MX1 - MX0 + 80) * smooth(Math.max(0, rew));

  // rotalar & otobüsler
  const tFire = R.t('busFire'), tIst = R.t('busArrive');
  const routeAlpha = t < R.t('gun4') ? 1 : interpolate(t, [R.t('gun4'), R.t('gun4+1')], [1, 0.25], clamp);
  const showRoutes = t >= tFire - 0.01;

  // metro (stilize)
  const tM = R.t('metroStart');
  const metroP = interpolate(t, [tM, tM + 2.8], [0, 1], clamp);
  const stations = [
    {n: 'KIZILAY', p: KIZILAY_S, at: R.t('st1'), dx: 16, dy: 34, anchor: 'start'},
    {n: 'ULUS', p: ULUS_S, at: R.t('st2'), dx: 16, dy: -8, anchor: 'start'},
    {n: 'AŞTİ', p: ASTI_S, at: R.t('st3'), dx: -16, dy: 34, anchor: 'end'},
  ];
  const metroD = `M${KIZILAY_S[0]},${KIZILAY_S[1]} L${ULUS_S[0]},${ULUS_S[1]} L${ASTI_S[0]},${ASTI_S[1]}`;
  const metroAlpha = interpolate(t, [tSp, tSp + 0.4, R.t('gun2'), R.t('gun2+1')], [0, 1, 1, 0.35], clamp);

  const mamakA = interpolate(t, [tCall, tCall + 0.4, R.t('gun1'), R.t('gun1+0.6')], [0, 1, 1, 0], clamp);
  const pingT0 = R.t('pingStart'), pingT1 = R.t('pingEnd');
  const pingA = interpolate(t, [pingT0, pingT0 + 0.2, pingT1 - 0.4, pingT1], [0, 1, 1, 0], clamp);
  const wDotT = R.t('whiteDot'), redT = R.t('redDot');
  const beats = [R.t('pulse1'), R.t('pulse2'), R.t('pulse3')];
  const wA = interpolate(t, [wDotT, wDotT + 0.4], [0, 1], clamp);
  const nPulse = beats.reduce((a, b) => a + (t >= b ? 1 : 0), 0);
  const pb = nPulse ? Math.max(0, 1 - (t - beats[nPulse - 1]) / 0.6) : 0; // her atışta kısa halka
  const toRed = smooth(interpolate(t, [redT, redT + 0.25], [0, 1], clamp));
  const dotRGB = mixc([255, 255, 255], [255, 30, 30], toRed);
  const IST = ESENLER;
  const mlA = interpolate(t, [R.t('mamakLabelIn'), R.t('mamakLabelIn+0.3'), R.t('mamakLabelOut-0.3'), R.t('mamakLabelOut')], [0, 1, 1, 0], clamp);
  const esA = interpolate(t, [R.t('s11+1.8'), R.t('s11+2.2'), R.t('pingEnd-0.4'), R.t('pingEnd')], [0, 1, 1, 0], clamp);
  const istA = interpolate(t, [tChild, tChild + 0.8], [0, 1], clamp) * (t < R.t('endStart') ? 1 : 0);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, ...EDGE_FADE}}>
      <defs>
        <clipPath id="boxClip"><rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} /></clipPath>
        <clipPath id="wipe"><rect x={0} y={BOX.y} width={Math.max(0, wipeX)} height={BOX.h} /></clipPath>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={Math.max(1.2, 8 / sc)} /></filter>
        <filter id="sglow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation={rs(5)} /></filter>
        {/* damar dokusu: statik turbulence, enfekte illerin içine clip'lenir */}
        <filter id="veins" filterUnits="userSpaceOnUse" x={MX0} y={MY0} width={MX1 - MX0} height={MY1 - MY0}>
          <feTurbulence type="fractalNoise" baseFrequency="0.09 0.12" numOctaves="3" seed="4" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 5.2" />
        </filter>
        {growing.map(({e, p}, i) => {
          const pr = PROV[e.il];
          const [[bx0, by0], [bx1, by1]] = pr.bounds;
          const bw = bx1 - bx0, bh = by1 - by0, pad = 30;
          const ease = smooth(p);
          return (
            <React.Fragment key={e.il}>
              <filter id={`rag${i}`} filterUnits="userSpaceOnUse" x={bx0 - pad} y={by0 - pad} width={bw + 2 * pad} height={bh + 2 * pad}>
                <feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="3" seed={i + 3} result="n" />
                <feDisplacementMap in="SourceGraphic" in2="n" scale={Math.max(8, Math.min(bw, bh) * 0.5)} xChannelSelector="R" yChannelSelector="G" />
              </filter>
              <mask id={`vm${i}`} maskUnits="userSpaceOnUse" x={bx0 - pad} y={by0 - pad} width={bw + 2 * pad} height={bh + 2 * pad}>
                <g filter={`url(#rag${i})`}>
                  {e.stil === 'merkez'
                    ? <circle cx={MAMAK[0]} cy={MAMAK[1]} r={ease * Math.max(bw, bh) * 0.9} fill="#fff" />
                    : <path d={pr.d} fill="none" stroke="#fff" strokeWidth={ease * Math.max(bw, bh) * 0.9} strokeLinejoin="round" />}
                </g>
              </mask>
            </React.Fragment>
          );
        })}
        <clipPath id="infClip">{done.map(({e}) => <path key={e.il} d={PROV[e.il].d} />)}</clipPath>
        {ROUTES.map((r, i) => {
          const dur = r.il === 'İstanbul' ? tIst - tFire : BUS_DUR;
          const pp = interpolate(t, [tFire, tFire + dur], [0, 1], clamp);
          return (
            <mask key={i} id={`rm${i}`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
              <path d={r.d} fill="none" stroke="#fff" strokeWidth={14} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (r.il === 'İstanbul' ? pp : 1 - Math.pow(1 - pp, 2))} />
            </mask>
          );
        })}
        <mask id="metroM" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
          <path d={metroD} fill="none" stroke="#fff" strokeWidth={30} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - metroP} />
        </mask>
      </defs>

      <g clipPath="url(#boxClip)">
        <g transform={camTransform(cam)}>
          <g opacity={mapDim}>
            {PROVINCES.map((p) => (
              <path key={p.name} d={p.d} fill={COLORS.healthy} stroke={COLORS.border} strokeWidth={1} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            ))}
            <g filter="url(#glow)" opacity={0.7}>
              {infected.map(({e, p}, i) => <path key={e.il} d={PROV[e.il].d} fill="#ff1010" opacity={p * pulse(i)} />)}
            </g>
            {/* yayılan iller: kenardan içe damar (Ankara: Mamak'tan) */}
            {growing.map(({e}, i) => <path key={e.il} d={PROV[e.il].d} fill={`rgb(${RED.join(',')})`} mask={`url(#vm${i})`} />)}
            {/* tamamlananlar: kırmızı + damar dokusu + nabız */}
            {done.map(({e}, i) => (
              <path key={e.il} d={PROV[e.il].d} fill={e.il === 'Ankara' ? mixc(RED, DARK, dkAnk) : `rgb(${RED.join(',')})`} fillOpacity={pulse(i)} stroke="#3a0000" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ))}
            {done.length > 0 && <g clipPath="url(#infClip)" opacity={0.55}><rect x={MX0} y={MY0} width={MX1 - MX0} height={MY1 - MY0} filter="url(#veins)" /></g>}
            {PROVINCES.map((p) => <path key={p.name} d={p.d} fill="none" stroke={COLORS.border} strokeOpacity={0.55} strokeWidth={0.8} vectorEffect="non-scaling-stroke" />)}
          </g>

          {/* hook: flash-forward (Gün 30) + rewind sıyırması */}
          {redAll && (
            <g clipPath="url(#wipe)">
              {PROVINCES.map((p) => <path key={p.name} d={p.d} fill={p.name === 'Nevşehir' ? '#1a1a1a' : '#c40000'} stroke="#600000" strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
              {rew >= 0 && <rect x={wipeX - rs(3)} y={BOX.y} width={rs(3)} height={BOX.h} fill="#fff" opacity={0.8} />}
            </g>
          )}

          {mamakA > 0 && (
            <g opacity={mamakA}>
              <circle cx={MAMAK[0]} cy={MAMAK[1]} r={rs(18 + 8 * Math.sin(t * 6))} fill="#ff1a1a" opacity={0.4} filter="url(#sglow)" />
              <circle cx={MAMAK[0]} cy={MAMAK[1]} r={rs(7)} fill="#ff2a2a" />
            </g>
          )}

          {metroP > 0 && (
            <g opacity={metroAlpha}>
              <path d={metroD} fill="none" stroke="#ff2020" strokeWidth={6} opacity={0.5} filter="url(#glow)" vectorEffect="non-scaling-stroke" mask="url(#metroM)" />
              <path d={metroD} fill="none" stroke="#ff4040" strokeWidth={4} strokeDasharray="14 8" strokeDashoffset={-t * 60} vectorEffect="non-scaling-stroke" mask="url(#metroM)" />
              {stations.map((s) => {
                const a = interpolate(t, [s.at, s.at + 0.3], [0, 1], clamp);
                return a > 0 && (
                  <g key={s.n} opacity={a}>
                    <circle cx={s.p[0]} cy={s.p[1]} r={rs(7)} fill="#0a0a0a" stroke="#fff" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                  </g>
                );
              })}
            </g>
          )}

          {showRoutes && (
            <g opacity={routeAlpha}>
              {ROUTES.map((r, i) => {
                const isI = r.il === 'İstanbul';
                const pp = interpolate(t, [tFire, tFire + (isI ? tIst - tFire : BUS_DUR)], [0, 1], clamp);
                const eased = isI ? pp : 1 - Math.pow(1 - pp, 2);
                const pos = bezier(r, eased), ang = bezierAngle(r, eased);
                return (
                  <g key={r.il}>
                    <path d={r.d} fill="none" stroke="#ff2a2a" strokeWidth={isI ? 3.2 : 2.2} strokeDasharray="9 7" vectorEffect="non-scaling-stroke" mask={`url(#rm${i})`} opacity={0.95} />
                    {pp > 0 && pp < 1 && (
                      <g transform={`translate(${pos[0]} ${pos[1]}) rotate(${ang}) scale(${isI ? 2 : 1})`}>
                        <rect x={-rs(11)} y={-rs(5.5)} width={rs(22)} height={rs(11)} rx={rs(2.5)} fill="#f2f2f2" stroke="#ff2a2a" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
                        <rect x={-rs(7)} y={-rs(3.5)} width={rs(13)} height={rs(4)} fill="#b00000" />
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* İstanbul: Esenler varışından sonra kırmızı uyarı noktası (dolgu değil) */}
          {pingA > 0 && (
            <g opacity={pingA}>
              <circle cx={IST[0]} cy={IST[1]} r={rs(16 + 10 * Math.sin(t * 8))} fill="#ff1a1a" opacity={0.45} filter="url(#sglow)" />
              <circle cx={IST[0]} cy={IST[1]} r={rs(6)} fill="#ff2a2a" />
            </g>
          )}
          {/* istasyon etiketleri en üstte (otobüsler altından geçer) */}
          {metroP > 0 && stations.map((s) => {
            const a = interpolate(t, [s.at, s.at + 0.3], [0, 1], clamp) * metroAlpha;
            return a > 0 && <g key={s.n} opacity={a}><Pill x={s.p[0] + rs(s.dx)} y={s.p[1] + rs(s.dy - 8)} text={s.n} rs={rs} anchor={s.anchor as any} /></g>;
          })}
          {/* Esenler etiketi + büyük otobüs ikonu */}
          {esA > 0 && (
            <g opacity={esA}>
              <circle cx={IST[0]} cy={IST[1]} r={rs(6)} fill="#fff" />
              <Pill x={IST[0]} y={IST[1] - rs(34)} text="ESENLER OTOGARI" rs={rs} anchor="middle" size={24} />
            </g>
          )}
          {/* MAMAK etiketi: noktanın sağında (dalga formuyla çakışmasın), siyah hap */}
          {mlA > 0 && (
            <g opacity={mlA}>
              <line x1={MAMAK[0] + rs(10)} y1={MAMAK[1]} x2={MAMAK[0] + rs(34)} y2={MAMAK[1]} stroke="#ff2a2a" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
              <Pill x={MAMAK[0] + rs(36)} y={MAMAK[1]} text="MAMAK" rs={rs} anchor="start" size={28} color="#ff3b3b" font="JetBrains Mono" bg="#000" />
            </g>
          )}
          {/* çocuk sahnesi: İstanbul sınırı + etiket */}
          {istA > 0 && (
            <g opacity={istA}>
              <path d={PROV['İstanbul'].d} fill="#262626" fillOpacity={0.8} stroke="#fff" strokeWidth={1.2} strokeOpacity={0.9} vectorEffect="non-scaling-stroke" />
              <Pill x={PROV['İstanbul'].cx} y={PROV['İstanbul'].bounds[0][1] - rs(26)} text="İSTANBUL" rs={rs} anchor="middle" size={26} />
            </g>
          )}
          {/* çocuk sahnesi: beyaz nokta → 3 nabız → kırmızı */}
          {wA > 0 && (
            <g opacity={wA}>
              <circle cx={IST[0]} cy={IST[1]} r={rs(14 + 40 * (1 - pb))} fill="none" stroke={dotRGB} strokeWidth={2.5} vectorEffect="non-scaling-stroke" opacity={pb * 0.9} />
              <circle cx={IST[0]} cy={IST[1]} r={rs(16 + 14 * pb + 20 * toRed)} fill={dotRGB} opacity={0.35 + 0.3 * toRed} filter="url(#sglow)" />
              <circle cx={IST[0]} cy={IST[1]} r={rs(7 + 3 * pb)} fill={dotRGB} />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};
