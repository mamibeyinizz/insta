import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FPS} from './lib/config';
import {TimingCtx, resolvePart} from './lib/timing';
import {MapScene} from './components/MapScene';
import {KurguTag, Panel, ProgressBar, TopBand} from './components/Hud';
import {SceneFx} from './components/SceneFx';
import {Subtitles} from './components/Subtitles';
import {Overlays, glitchState} from './components/Overlays';
import {AudioLayer} from './components/AudioLayer';
import {B2Video} from './scenes/b2/B2Video';

export type Props = {part: 1 | 2 | 3; avail: string[]; audioSec: number | null; srcMap?: Record<string, string>; b1Sec?: number | null};

const Inner: React.FC<Props> = ({part, avail}) => {
  const frame = useCurrentFrame();
  const R = useMemoR(part);
  // 8px / 10 kare sarsıntı: "Ama yürüyordu." darbesi
  const k = frame - R.f('impact1');
  const decay = k >= 0 && k < 10 ? 1 - k / 10 : 0;
  const g = glitchState(R, frame);
  const dx = Math.sin(k * 2.9) * 8 * decay + (g ? (g % 2 ? 10 : -8) : 0);
  const hook = frame < R.f('flash') ? 2 : 0; // kancada 2px kamera titremesi
  const dy = Math.cos(k * 3.7) * 8 * decay + Math.cos(frame * 1.7) * hook;
  const dxh = Math.sin(frame * 2.3) * hook;
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <AudioLayer part={part} avail={avail} />
      <AbsoluteFill style={{transform: `translate(${dx + dxh}px, ${dy}px)`}}>
        <MapScene />
        <SceneFx />
        <Panel />
        <TopBand />
        <KurguTag />
      </AbsoluteFill>
      <Subtitles />
      <ProgressBar />
      <Overlays />
    </AbsoluteFill>
  );
};
let _audio: number | null = null;
const useMemoR = (part: number) => { const R = React.useContext(TimingCtx); void part; return R; };

export const ZombiTurkiye: React.FC<Props> = (props) => {
  const R = useMemo(() => resolvePart(props.part, props.audioSec), [props.part, props.audioSec]);
  void _audio; void FPS;
  return <TimingCtx.Provider value={R}>{props.part === 2 ? <B2Video {...props} /> : <Inner {...props} />}</TimingCtx.Provider>;
};
