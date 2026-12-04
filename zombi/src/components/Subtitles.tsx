import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FPS} from '../lib/config';
import {SUBTITLE_BLOCKS, buildSentences} from '../data/subtitles';
import {OSWALD} from './Hud';

const SENTENCES = buildSentences(SUBTITLE_BLOCKS);

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = -1;
  SENTENCES.forEach((s, i) => { if (t >= s.start - 0.05) idx = i; });
  if (idx < 0) return null;
  const s = SENTENCES[idx];
  if (t > s.end + 1.0 && !SENTENCES[idx + 1]) return null;
  const words = s.text.split(/\s+/);
  const total = words.reduce((a, w) => a + w.length + 1, 0);
  const span = Math.max(0.4, (s.end - s.start) * 0.9);
  let acc = 0;
  return (
    // alt güvenli alan: kutu y<=1660 (1920-250), sağ pay 140 → genişlik 860 (x:60–920)
    <div style={{position: 'absolute', left: 60, width: 860, bottom: 262, display: 'flex', justifyContent: 'center'}}>
      <div style={{opacity: interpolate(t, [s.start, s.start + 0.15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), background: 'rgba(0,0,0,.62)', borderRadius: 16, padding: '18px 30px', textAlign: 'center', fontFamily: OSWALD, fontWeight: 500, fontSize: 56, lineHeight: '70px', color: '#fff'}}>
        {words.map((w, i) => {
          const st = s.start + (acc / total) * span;
          acc += w.length + 1;
          const o = interpolate(t, [st, st + 0.18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return <span key={i} style={{opacity: o}}>{w}{i < words.length - 1 ? ' ' : ''}</span>;
        })}
      </div>
    </div>
  );
};
