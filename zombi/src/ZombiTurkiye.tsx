import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, FPS} from './lib/config';
import {SARSINTI_SN} from './data/timeline';
import {MapScene} from './components/MapScene';
import {BigText, Counter, IntroLabel} from './components/Hud';
import {Subtitles} from './components/Subtitles';
import {Overlays, glitchState} from './components/Overlays';

export const ZombiTurkiye: React.FC = () => {
  const frame = useCurrentFrame();
  // İstanbul'a varışta kısa ekran sarsıntısı
  const f0 = Math.round(SARSINTI_SN * FPS), k = frame - f0;
  const decay = k >= 0 && k < 18 ? 1 - k / 18 : 0;
  const g = glitchState(frame);
  const dx = Math.sin(k * 2.7) * 16 * decay + (g ? (g % 2 ? 12 : -9) : 0);
  const dy = Math.cos(k * 3.3) * 11 * decay;
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      {/* Ses dosyası public/voiceover.mp3 — yoksa bu satırı kaldırıp sessiz render alınır */}
      <Audio src={staticFile('voiceover.mp3')} />
      <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px)`}}>
        <MapScene />
        <BigText />
        <IntroLabel />
        <Counter />
      </AbsoluteFill>
      <Subtitles />
      <Overlays />
    </AbsoluteFill>
  );
};
