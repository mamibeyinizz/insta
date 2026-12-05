import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import type {Props} from '../../ZombiTurkiye';
import {resolvePart} from '../../lib/timing';
import {dayAt} from '../../lib/state';
import {AudioLayer} from '../../components/AudioLayer';
import {Subtitles} from '../../components/Subtitles';
import {BEBAS, MONO, OSWALD} from '../../components/Hud';
import {B2_SCENES} from '../../parts/b2';
import {B2Panel, b2Panel, buildB2Rates} from '../../parts/b2.rates';
import {B2Ctx, Glitch, Grain, INK, clamp, lineBox, useB2} from './common';
import {ChildRoom} from './ChildRoom';
import {Bridges} from './Bridges';
import {Marmaray} from './Marmaray';
import {CityScene} from './CityScene';
import {RadioScene} from './RadioScene';
import {Walkie} from './Walkie';
import {EndCard2} from './EndCard2';
import {CoastMap, IstanbulMap, WinterMap} from './MapScenes';
import {useTiming} from '../../lib/timing';
import {useCurrentFrame} from 'remotion';
import {FPS} from '../../lib/config';

const SCENES: Record<string, React.FC> = {S1: ChildRoom, S2: Bridges, S3: Marmaray, S4: IstanbulMap, S5: CityScene, S6: CoastMap, S7: RadioScene, S8: WinterMap, S9: Walkie, S10: EndCard2};

export const B2Video: React.FC<Props> = ({avail, srcMap, b1Sec}) => {
  const R = useTiming();
  const R1 = useMemo(() => resolvePart(1, b1Sec ?? null), [b1Sec]);
  const B = useMemo(() => buildB2Rates(R, R1), [R, R1]);
  const [fontsReady, setReady] = useState(typeof document === 'undefined');
  useEffect(() => { document.fonts?.ready.then(() => setReady(true)); }, []);
  useMemo(() => dayAsserts(R), [R]);
  return (
    <B2Ctx.Provider value={{B, fontsReady}}>
      <AudioLayer part={2} avail={avail} srcMap={srcMap} />
      <Frame />
    </B2Ctx.Provider>
  );
};

// GÜN sayacı = altyazıdaki "Gün N" (beat başında). g6 = geri dönüş (kartta gösterilir; sayaç 7'de kalır).
const dayAsserts = (R: ReturnType<typeof useTiming>) => {
  for (const s of R.sentences) {
    const m = /^Gün (\d+)/.exec(s.text);
    if (!m || s.id === 'g6') continue;
    const d = dayAt(R, Math.round(s.start * FPS) + 1);
    if (d !== Number(m[1])) throw new Error(`[B2] GÜN sayacı ${d} ≠ altyazı "Gün ${m[1]}" (${s.id})`);
  }
};

const Frame: React.FC = () => {
  const frame = useCurrentFrame();
  const R = useTiming();
  const t = frame / FPS;
  const SC = R.data.scenes;
  const scene = SC.find((s) => t >= R.t(s.from) && t < R.t(s.to)) ?? (t < R.t(SC[0].from) ? SC[0] : SC[SC.length - 1]);
  const Scene = SCENES[scene.id];
  const mode = B2_SCENES[scene.id];
  const silent = t >= R.t('silence') && t < R.t('silenceEnd'); // en sessiz an: tam siyah, UI yok, sadece grain
  const fStart = R.f(scene.from);
  const k = frame - fStart;
  const signalLoss = scene.id === 'S4' && k < 5; // harita↔sahne: yatay bant + 4 kare siyah
  if (silent) return <AbsoluteFill style={{background: '#000'}}><Grain frame={frame} vignette={false} /></AbsoluteFill>;
  return (
    <AbsoluteFill style={{background: INK}}>
      <Scene />
      {mode === 'map' && <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%)'}} />}
      {scene.id !== 'S10' && <TopBand2 mode={mode} />}
      {scene.id !== 'S10' && <DataPanel mode={mode} />}
      <KurguTag2 />
      <Subtitles />
      {scene.id !== 'S1' && !signalLoss && <Glitch k={k} />}
      {signalLoss && (
        <div style={{position: 'absolute', inset: 0, zIndex: 95, background: '#000'}}>
          {k === 0 && <div style={{position: 'absolute', left: 0, top: 900, width: 1080, height: 60, background: '#cfe3ff', opacity: 0.6}} />}
        </div>
      )}
      <Grain frame={frame} />
    </AbsoluteFill>
  );
};

const KurguTag2: React.FC = () => <div style={{position: 'absolute', left: 40, top: 40, fontFamily: OSWALD, fontWeight: 500, fontSize: 28, letterSpacing: 4, color: '#888', opacity: 0.6, zIndex: 30}}>KURGU</div>;

// ── HUD üst bant: harita modunda tam boy, sahne modunda küçük ve yarı saydam
const TopBand2: React.FC<{mode: 'map' | 'scene'}> = ({mode}) => {
  const {frame, R, t} = useB2();
  const day = dayAt(R, frame);
  const big = mode === 'map';
  const fs = big ? 150 : 84;
  const clock = R.data.saatler.find((s) => t >= R.t(s.from) && t < R.t(s.to));
  return (
    <div style={{position: 'absolute', left: 0, top: big ? 80 : 90, width: 940, textAlign: 'center', zIndex: 30, opacity: big ? 1 : 0.55}}>
      <div style={{fontFamily: BEBAS, fontSize: fs, ...lineBox(fs), color: '#fff', letterSpacing: 4, textShadow: '0 0 24px rgba(0,0,0,.9)'}}>GÜN {day}</div>
      {clock && <div style={{fontFamily: MONO, fontWeight: 700, fontSize: big ? 48 : 36, lineHeight: '52px', color: '#ff2a2a', letterSpacing: 4}}>{clock.text}</div>}
    </div>
  );
};

// ── veri paneli: harita modunda tam; sahne modunda tek satırlık ince şerit (sayı akmaya devam eder)
const fmt = (n: number) => Math.round(n).toLocaleString('tr-TR');
const DataPanel: React.FC<{mode: 'map' | 'scene'}> = ({mode}) => {
  const {B, t, R} = useB2();
  const v: B2Panel = b2Panel(B, t);
  if (mode === 'scene') {
    return (
      <div style={{position: 'absolute', left: 60, width: 880, top: 1418, display: 'flex', justifyContent: 'center', zIndex: 30}}>
        <div style={{background: 'rgba(0,0,0,.7)', border: '1px solid rgba(190,0,0,.6)', borderRadius: 20, padding: '8px 22px 4px', fontFamily: MONO, fontWeight: 700, fontSize: 24, lineHeight: '30px', letterSpacing: 2, color: '#d8d8d8', whiteSpace: 'nowrap'}}>
          TÜRKİYE · YAŞAYAN <span style={{color: '#fff'}}>{fmt(v.trAlive)}</span>
        </div>
      </div>
    );
  }
  const s = R.data.scenes.find((x) => t >= R.t(x.from) && t < R.t(x.to)) ?? R.data.scenes[0];
  const inP = interpolate(t, [R.t(s.from), R.t(s.from) + 0.4], [0, 1], clamp);
  const Card = ({title, alive, dead}: {title: string; alive: number; dead: number}) => (
    <div style={{width: 435, height: 236, boxSizing: 'border-box', background: 'rgba(14,14,14,.85)', border: '1px solid rgba(190,0,0,.7)', borderRadius: 10, padding: '4px 20px 8px'}}>
      <div style={{fontFamily: OSWALD, fontWeight: 600, fontSize: 30, ...lineBox(30), paddingTop: 10, letterSpacing: 5, color: '#ff3b3b'}}>{title}</div>
      <div style={{fontFamily: OSWALD, fontWeight: 500, fontSize: 22, lineHeight: '28px', letterSpacing: 3, color: '#a0a0a0'}}>YAŞAYAN</div>
      <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 50, lineHeight: '56px', textAlign: 'right', color: '#fff'}}>{fmt(alive)}</div>
      <div style={{fontFamily: OSWALD, fontWeight: 500, fontSize: 22, lineHeight: '28px', letterSpacing: 3, color: '#a0a0a0'}}>YAŞAYAN ÖLÜ</div>
      <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 50, lineHeight: '56px', textAlign: 'right', color: '#ff3030'}}>{fmt(dead)}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 50, top: 1170, width: 890, zIndex: 30, opacity: inP, transform: `translateY(${(1 - inP) * 60}px)`}}>
      <div style={{display: 'flex', gap: 20}}>
        <Card title="TÜRKİYE" alive={v.trAlive} dead={v.trDead} />
        <Card title="İSTANBUL" alive={v.istAlive} dead={v.istDead} />
      </div>
      <div style={{marginTop: 2, fontFamily: OSWALD, fontWeight: 500, fontSize: 20, color: '#7d7d7d', letterSpacing: 2}}>Başlangıç: Bölüm 1 sonu · nüfus TÜİK 2025</div>
    </div>
  );
};
