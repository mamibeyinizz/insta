import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {staticFile, delayRender, continueRender} from 'remotion';
import {FPS, W} from '../lib/config';
import {dayAt, infectedPercent} from '../lib/day';
import {camera, toScreen} from '../lib/camera';
import {MAMAK} from '../lib/geo';
import {ORIGIN, SEGMENT_METINLERI} from '../data/timeline';

// Fontlar public/fonts içinde yerel (render sırasında ağ gerekmesin)
export const BEBAS = "'Bebas Neue'";
export const OSWALD = "'Oswald'";
const fontFiles: [string, number, string, string][] = [
  ['Bebas Neue', 400, 'BebasNeue-400-latin.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122'],
  ['Bebas Neue', 400, 'BebasNeue-400-ext.woff2', 'U+0100-0130,U+0132-02BA'],
  ['Oswald', 500, 'Oswald-500-latin.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122'],
  ['Oswald', 500, 'Oswald-500-ext.woff2', 'U+0100-0130,U+0132-02BA'],
  ['Oswald', 600, 'Oswald-600-latin.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122'],
  ['Oswald', 600, 'Oswald-600-ext.woff2', 'U+0100-0130,U+0132-02BA'],
];
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all(fontFiles.map(([fam, w, f, ur]) => {
    const ff = new FontFace(fam, `url(${staticFile('fonts/' + f)}) format('woff2')`, {weight: String(w), unicodeRange: ur});
    document.fonts.add(ff);
    return ff.load();
  })).then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
}
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Counter: React.FC = () => {
  const frame = useCurrentFrame();
  const day = Math.floor(dayAt(frame) + 1e-6);
  const pct = Math.round(infectedPercent(frame));
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 470, background: 'linear-gradient(#0a0a0a 55%, rgba(10,10,10,0))'}} />
      <div style={{position: 'absolute', left: 0, width: W - 140 + 60, top: 105, textAlign: 'center', fontFamily: BEBAS, fontSize: 180, lineHeight: '190px', color: '#fff', letterSpacing: 4, textShadow: '0 0 30px rgba(255,255,255,.25)'}}>
        GÜN {day}
      </div>
      <div style={{position: 'absolute', left: 0, width: W - 140 + 60, top: 300, textAlign: 'center', fontFamily: OSWALD, fontWeight: 600, fontSize: 58, lineHeight: '70px', color: '#ff3b3b', letterSpacing: 5}}>
        ENFEKTE: %{pct}
      </div>
    </>
  );
};

export const IntroLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const a = interpolate(t, [0.6, 1.2, 4.6, 5.6], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  const [sx, sy] = toScreen(camera(frame), MAMAK[0], MAMAK[1]);
  return (
    <div style={{position: 'absolute', left: sx + 36, top: sy - 96, opacity: a, fontFamily: OSWALD, fontWeight: 600, fontSize: 46, color: '#fff', letterSpacing: 3, whiteSpace: 'nowrap'}}>
      <div style={{background: 'rgba(0,0,0,.65)', padding: '6px 18px', borderLeft: '6px solid #ff2a2a'}}>{ORIGIN.etiket}</div>
      <div style={{width: 2, height: 52, background: '#ff2a2a', marginLeft: -36 + 34, marginTop: 0, transform: 'translateX(-34px) rotate(0deg)', opacity: 0}} />
    </div>
  );
};

export const BigText: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const {metin, aralik} = SEGMENT_METINLERI.yetmisIkiSaat;
  const a = interpolate(t, [aralik[0], aralik[0] + 0.4, aralik[1] - 0.5, aralik[1]], [0, 1, 1, 0], clamp);
  const s = interpolate(t, [aralik[0], aralik[0] + 0.5], [1.25, 1], {...clamp});
  const end = SEGMENT_METINLERI.devam;
  const b = interpolate(t, [end.baslangic, end.baslangic + 0.5], [0, 1], clamp);
  return (
    <>
      {a > 0 && (
        <div style={{position: 'absolute', left: 0, width: W - 80, top: 530, textAlign: 'center', fontFamily: BEBAS, fontSize: 170, color: '#ff2a2a', opacity: a, transform: `scale(${s})`, letterSpacing: 6, textShadow: '0 0 40px rgba(255,0,0,.7)'}}>
          {metin}
        </div>
      )}
      {b > 0 && (
        <div style={{position: 'absolute', left: 0, width: W - 80, top: 1140, textAlign: 'center', fontFamily: BEBAS, fontSize: 112, color: '#fff', opacity: b, letterSpacing: 6, transform: `scale(${0.92 + 0.08 * b})`, textShadow: '0 0 30px rgba(255,40,40,.8)'}}>
          {end.metin}
        </div>
      )}
    </>
  );
};
