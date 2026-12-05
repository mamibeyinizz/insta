import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../lib/config';
import {useTiming} from '../lib/timing';

// Dosya yoksa (avail'de değilse) sessiz geçer; eksikler calculateMetadata'da listelenir. Web Audio sentezi YOK.
export const AudioLayer: React.FC<{part: number; avail: string[]; srcMap?: Record<string, string>}> = ({part, avail, srcMap = {}}) => {
  const sfxSrc = (p: string) => staticFile(srcMap[p] ?? p); // eksik gerçek dosya → _fallback/
  const R = useTiming();
  // mutlak kare: loop'lu <Audio> volume callback'ine gelen kare her döngüde sıfırlanır → kapanıştaki F kullanılır
  const F = useCurrentFrame();
  const wins = [
    ...R.data.sessizlikler.map((s) => ({f0: R.f(s.at), f1: R.f(s.at) + Math.round(s.sure * FPS), sfxOnly: !!s.sfxOnly, haric: s.haric ?? []})),
    // ses boşlukları: ambiyans dahil tam sessizlik
    ...R.gaps.map((g) => ({f0: Math.round(g.vStart * FPS), f1: Math.round((g.vStart + g.sure) * FPS), sfxOnly: false, haric: [] as string[]})),
  ];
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
  // seslendirme parçaları [videoKaresi, kaynakKaresi, süre]: boşluklarda bölünür
  const segs: [number, number, number][] = [];
  let src = 0, vid = 0;
  for (const g of R.gaps) {
    const a = Math.round(g.at * FPS);
    segs.push([vid, src, a - src]);
    vid += a - src + Math.round(g.sure * FPS); src = a;
  }
  segs.push([vid, src, total - vid]);
  // son 0.8 sn: −40 dB'e iner (asla dijital sıfır değil)
  const tail = (f: number) => (f < total - 24 ? 1 : Math.pow(10, (-40 * Math.min(1, (f - (total - 24)) / 24)) / 20));
  return (
    <>
      {avail.includes(voice) && segs.map(([from, src0, dur], i) => (
        <Sequence key={`v${i}`} from={from} durationInFrames={dur} layout="none">
          <Audio src={staticFile(voice)} startFrom={src0} volume={() => duck(F, null)} />
        </Sequence>
      ))}
      {amb && avail.includes(`sfx/${amb.file}`) && (
        <Sequence from={0} durationInFrames={total} layout="none"><Audio src={sfxSrc(`sfx/${amb.file}`)} loop volume={() => {
          const f = F;
          let s = 0;
          for (let k = 0; k < 4; k++) s += speaking(f - k) ? 1 : 0;
          const g = 1 - (1 - Math.pow(10, amb.duckDb / 20)) * (s / 4);
          return amb.volume * Math.min(1, f / (amb.fadeIn * FPS)) * g * duck(f, amb.file) * tail(f);
        }} /></Sequence>
      )}
      {/* tail drone: son 1.5 sn, −33 dB. Dosya yoksa render sonrası scripts/tail.sh ffmpeg ile ekler */}
      {avail.includes('sfx/tail_drone.mp3') && (
        <Sequence from={total - 45} durationInFrames={45} layout="none">
          <Audio src={staticFile('sfx/tail_drone.mp3')} loop volume={() => 0.0224 * tail(F)} />
        </Sequence>
      )}
      {R.data.sfx.map((s, i) => {
        const path = `sfx/${s.file}`;
        if (!avail.includes(path)) return null;
        const from = R.f(s.at);
        const dur = s.to ? Math.max(1, R.f(s.to) - from) : total - from;
        const vol = s.volume ?? 1;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} layout="none">
            <Audio src={sfxSrc(path)} loop={!!s.loop} playbackRate={s.rate ?? 1} volume={() => vol * duck(F, s.file) * tail(F)} />
          </Sequence>
        );
      })}
    </>
  );
};
