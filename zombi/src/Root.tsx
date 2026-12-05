import React from 'react';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {getAudioDurationInSeconds} from '@remotion/media-utils';
import {ZombiTurkiye, Props} from './ZombiTurkiye';
import {FPS} from './lib/config';
import {resolvePart} from './lib/timing';
import {B1} from './parts/b1';
import {B2} from './parts/b2';
import {B3} from './parts/b3';

const DATA = {1: B1, 2: B2, 3: B3};
const probe = async (path: string): Promise<number | null> => {
  try { return await getAudioDurationInSeconds(staticFile(path)); } catch { return null; }
};

// Süre = ses süresi + 1.5 sn. Ses yoksa tahmini senaryo süresi (60 sn). Yoksa olan sfx dosyaları sessiz geçilir.
const calculateMetadata: CalculateMetadataFunction<Props> = async ({props}) => {
  const voice = `b${props.part}/voiceover.mp3`;
  const audioSec = await probe(voice);
  const d = DATA[props.part];
  const files = [...new Set([...d.sfx.map((s) => `sfx/${s.file}`), ...(d.ambiyans ? [`sfx/${d.ambiyans.file}`] : []), 'sfx/tail_drone.mp3'])];
  const avail: string[] = [];
  if (audioSec) avail.push(voice);
  const missing: string[] = [];
  const srcMap: Record<string, string> = {};
  for (const f of files) {
    if ((await probe(f)) != null) { avail.push(f); continue; }
    missing.push(f);
    // gerçek dosya yoksa prosedürel yedek (yalnızca sfxFallback açık bölümlerde; tail_drone hariç → tail.sh)
    const fb = f.replace('sfx/', 'sfx/_fallback/');
    if (d.sfxFallback && !f.endsWith('tail_drone.mp3') && (await probe(fb)) != null) { avail.push(f); srcMap[f] = fb; }
  }
  if (missing.length) console.warn(`[ZombiTurkiye-B${props.part}] eksik gerçek ses dosyaları: ${missing.join(', ')}${Object.keys(srcMap).length ? ` · yedek kullanılan: ${Object.keys(srcMap).join(', ')}` : ''}`);
  const R = resolvePart(props.part, audioSec);
  const b1Sec = props.part === 1 ? audioSec : await probe('b1/voiceover.mp3'); // B2 başlangıç değerleri = B1 son karesi
  return {durationInFrames: Math.max(30, Math.round(R.totalSec * FPS)), props: {...props, avail, audioSec, srcMap, b1Sec}};
};

export const Root: React.FC = () => (
  <>
    {([1, 2, 3] as const).map((p) => (
      <Composition
        key={p}
        id={`ZombiTurkiye-B${p}`}
        component={ZombiTurkiye}
        durationInFrames={1800}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{part: p, avail: [], audioSec: null} as Props}
        calculateMetadata={calculateMetadata}
      />
    ))}
  </>
);
