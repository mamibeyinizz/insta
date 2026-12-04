import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {FPS} from '../lib/config';
import {useTiming} from '../lib/timing';

// Dosya yoksa (avail'de değilse) sessiz geçer; eksikler calculateMetadata'da listelenir. Web Audio sentezi YOK.
export const AudioLayer: React.FC<{part: number; avail: string[]}> = ({part, avail}) => {
  const R = useTiming();
  const wins = R.data.sessizlikler.map((s) => ({f0: R.f(s.at), f1: R.f(s.at) + Math.round(s.sure * FPS), sfxOnly: !!s.sfxOnly, haric: s.haric ?? []}));
  const duck = (frame: number, file: string | null) => {
    for (const w of wins) {
      if (frame < w.f0 || frame >= w.f1) continue;
      if (file === null && w.sfxOnly) continue; // seslendirme
      if (file && w.haric.includes(file)) continue;
      return 0;
    }
    return 1;
  };
  // konuşma anları (whisper kelime aralıkları) → ambiyans sidechain ducking, 4 karelik yumuşatma
  const speech = R.sentences.flatMap((s) => s.words.map((w) => [Math.round(w.start * FPS), Math.round(w.end * FPS)]));
  const speaking = (f: number) => speech.some(([a, b]) => f >= a - 2 && f <= b + 2);
  const voice = `b${part}/voiceover.mp3`;
  const amb = R.data.ambiyans;
  const total = Math.round(R.totalSec * FPS);
  return (
    <>
      {avail.includes(voice) && <Audio src={staticFile(voice)} volume={(f) => duck(f, null)} />}
      {amb && avail.includes(`sfx/${amb.file}`) && (
        <Audio src={staticFile(`sfx/${amb.file}`)} loop volume={(f) => {
          let s = 0;
          for (let k = 0; k < 4; k++) s += speaking(f - k) ? 1 : 0;
          const g = 1 - (1 - Math.pow(10, amb.duckDb / 20)) * (s / 4);
          return amb.volume * Math.min(1, f / (amb.fadeIn * FPS)) * g * duck(f, amb.file);
        }} />
      )}
      {R.data.sfx.map((s, i) => {
        const path = `sfx/${s.file}`;
        if (!avail.includes(path)) return null;
        const from = R.f(s.at);
        const dur = s.to ? Math.max(1, R.f(s.to) - from) : total - from;
        const vol = s.volume ?? 1;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} layout="none">
            <Audio src={staticFile(path)} loop={!!s.loop} playbackRate={s.rate ?? 1} volume={(f) => vol * duck(f + from, s.file)} />
          </Sequence>
        );
      })}
    </>
  );
};
