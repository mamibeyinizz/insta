import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {FPS} from '../lib/config';
import {useTiming} from '../lib/timing';

// Dosya yoksa (avail'de değilse) sessiz geçer. Sessizlik pencereleri tüm sesi keser.
export const AudioLayer: React.FC<{part: number; avail: string[]}> = ({part, avail}) => {
  const R = useTiming();
  const wins = R.data.sessizlikler.map((s) => ({f0: R.f(s.at), f1: R.f(s.at) + Math.round(s.sure * FPS), sfxOnly: !!s.sfxOnly}));
  const duck = (frame: number, voice = false) => {
    for (const w of wins) if (frame >= w.f0 && frame < w.f1 && !(voice && w.sfxOnly)) return 0;
    return 1;
  };
  const voice = `b${part}/voiceover.mp3`;
  return (
    <>
      {avail.includes(voice) && <Audio src={staticFile(voice)} volume={(f) => duck(f, true)} />}
      {R.data.sfx.map((s, i) => {
        const path = `sfx/${s.file}`;
        if (!avail.includes(path)) return null;
        const from = R.f(s.at);
        const dur = s.to ? Math.max(1, R.f(s.to) - from) : undefined;
        const vol = s.volume ?? 1;
        return (
          <Sequence key={i} from={from} durationInFrames={dur ?? Math.round(R.totalSec * FPS) - from} layout="none">
            <Audio src={staticFile(path)} loop={!!s.loop} playbackRate={s.rate ?? 1} volume={(f) => vol * duck(f + from)} />
          </Sequence>
        );
      })}
    </>
  );
};
