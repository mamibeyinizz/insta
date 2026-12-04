import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FPS} from '../lib/config';
import {useTiming} from '../lib/timing';
import {OSWALD} from './Hud';

// y 1440–1620 bandı, ortalı, içeriğe göre kutu; cümle bütün görünür, aktif kelime sarı-beyaz (karaoke).
export const SUB_FONT = 50;
export const SUB_MAX_W = 880; // x 60–940 (sağ 140px boş)
export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const R = useTiming();
  const t = frame / FPS;
  let idx = -1;
  R.sentences.forEach((s, i) => { if (t >= s.start - 0.05) idx = i; });
  if (idx < 0) return null;
  const s = R.sentences[idx];
  const next = R.sentences[idx + 1];
  if (s.gizli || (!next && t > s.end + 0.8)) return null;
  if (next && !next.gizli ? false : t > s.end + 0.8) return null;
  return (
    <div style={{position: 'absolute', zIndex: 20, left: 60, width: SUB_MAX_W, top: 1478, height: 166, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{background: 'rgba(0,0,0,.66)', borderRadius: 16, padding: '20px 32px', textAlign: 'center', fontFamily: OSWALD, fontWeight: 500, fontSize: SUB_FONT, lineHeight: '62px', maxWidth: SUB_MAX_W, boxSizing: 'border-box', width: 'fit-content'}}>
        {s.words.map((w, i) => {
          const wEnd = s.words[i + 1]?.start ?? s.end;
          const active = t >= w.start && t < Math.max(wEnd, w.start + 0.15);
          const spoken = t >= w.end || (t >= w.start && !active);
          return (
            <span key={i} style={{color: active ? '#ffe873' : spoken ? '#ffffff' : 'rgba(255,255,255,.72)', textShadow: active ? '0 0 14px rgba(255,220,90,.55)' : 'none'}}>
              {w.w}{i < s.words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};
