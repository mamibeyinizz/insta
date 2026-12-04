import React from 'react';
import {interpolate, useCurrentFrame, staticFile, delayRender, continueRender} from 'remotion';
import {FPS} from '../lib/config';
import {useTiming} from '../lib/timing';
import {counterValue, dayAt, panel} from '../lib/state';
import {TURKIYE_NUFUS} from '../data/population';

// Fontlar public/fonts içinde yerel (render sırasında ağ gerekmesin)
export const BEBAS = "'Bebas Neue'";
export const OSWALD = "'Oswald'";
export const MONO = "'JetBrains Mono'";
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122';
const EXT = 'U+0100-0130,U+0132-02BA';
const fontFiles: [string, number, string, string][] = [
  ['Bebas Neue', 400, 'BebasNeue-400-latin.woff2', LATIN], ['Bebas Neue', 400, 'BebasNeue-400-ext.woff2', EXT],
  ['Oswald', 500, 'Oswald-500-latin.woff2', LATIN], ['Oswald', 500, 'Oswald-500-ext.woff2', EXT],
  ['Oswald', 600, 'Oswald-600-latin.woff2', LATIN], ['Oswald', 600, 'Oswald-600-ext.woff2', EXT],
  ['JetBrains Mono', 500, 'JetBrainsMono-500-latin.woff2', LATIN], ['JetBrains Mono', 500, 'JetBrainsMono-500-ext.woff2', EXT],
  ['JetBrains Mono', 700, 'JetBrainsMono-700-latin.woff2', LATIN], ['JetBrains Mono', 700, 'JetBrainsMono-700-ext.woff2', EXT],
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

/** Arayüz görünürlüğü: çocuk sahnesinde söner, son kartta sadece sayaç döner. */
export const useUi = () => {
  const frame = useCurrentFrame();
  const R = useTiming();
  const t = frame / FPS;
  const tChild = R.t('childStart'), tEnd = R.t('endStart');
  const all = t < tChild ? 1 : interpolate(t, [tChild, tChild + 0.6], [1, 0], clamp);
  const counterOnly = t >= tEnd ? interpolate(t, [tEnd, tEnd + 0.3], [0, 1], clamp) : 0;
  return {all, counterOnly, t, frame, R};
};

// ───── slot / odometre sayı ─────
const LH = 52;
const DIGIT_W = 0.62;
const Col: React.FC<{roll: number; size: number}> = ({roll, size}) => (
  <div style={{height: LH, width: size * DIGIT_W, overflow: 'hidden'}}>
    <div style={{transform: `translateY(${-(roll % 10) * LH}px)`}}>
      {Array.from({length: 11}, (_, i) => <div key={i} style={{height: LH, lineHeight: `${LH}px`, textAlign: 'center'}}>{i % 10}</div>)}
    </div>
  </div>
);
export const SlotNumber: React.FC<{value: number; prev: number; color: string; size?: number; jitter?: number}> = ({value, prev, color, size = 44, jitter = 0}) => {
  const v = Math.max(0, value);
  const vi = Math.round(v);
  const nd = Math.max(1, String(vi).length);
  const cols: React.ReactNode[] = [];
  for (let k = nd - 1; k >= 0; k--) {
    const pk = Math.pow(10, k);
    // hızlı değişen basamaklar sürekli "slot" gibi döner; durağan olanlar tam rakamda durur
    const moving = Math.abs(v - Math.max(0, prev)) / pk > 0.05;
    const roll = moving ? v / pk : Math.floor(vi / pk);
    cols.push(<Col key={`c${k}`} roll={roll} size={size} />);
    if (k > 0 && k % 3 === 0) cols.push(<div key={`d${k}`} style={{width: size * 0.34, textAlign: 'center', height: LH, lineHeight: `${LH}px`}}>.</div>);
  }
  return (
    <div style={{display: 'flex', justifyContent: 'flex-end', fontFamily: MONO, fontWeight: 700, fontSize: size, color, fontVariantNumeric: 'tabular-nums', transform: `translateX(${jitter}px)`}}>
      {cols}
    </div>
  );
};

// ───── üst bant: GÜN X + saat (y 90–330) ─────
export const TopBand: React.FC = () => {
  const {all, counterOnly, t, frame, R} = useUi();
  const day = dayAt(R, frame);
  const tFlash = R.t('flash'), flashEnd = tFlash + 4 / FPS, tRew = R.t('rewindEnd'), tEnd = R.t('endStart');
  let label = String(day);
  if (t < tRew) {
    const hookLabel = t < flashEnd ? 30 : Math.round(30 * (1 - Math.min(1, (t - flashEnd) / (tRew - flashEnd))));
    label = String(hookLabel);
  }
  let alpha = all;
  if (t >= tEnd) {
    const ec = R.data.endCard;
    const jump = ec ? R.t(ec.sayacAtlama.at) : 1e9;
    label = t >= jump ? ec!.sayacAtlama.to : ec!.sayacAtlama.from;
    const fade = t >= jump + 0.5 ? interpolate(t, [jump + 0.5, jump + 0.9], [1, 0], clamp) : 1;
    alpha = counterOnly * fade;
  }
  const clock = R.data.saatler.find((s) => t >= R.t(s.from) && t < R.t(s.to));
  const clockA = clock ? interpolate(t, [R.t(clock.from), R.t(clock.from) + 0.3, R.t(clock.to) - 0.3, R.t(clock.to)], [0, 1, 1, 0], clamp) : 0;
  return (
    <div style={{position: 'absolute', left: 0, top: 90, width: 1080, height: 240, opacity: alpha, zIndex: 10}}>
      <div style={{width: 940, textAlign: 'center', fontFamily: BEBAS, fontSize: 150, lineHeight: '160px', color: '#fff', letterSpacing: 4, textShadow: '0 0 28px rgba(255,255,255,.2)'}}>
        GÜN {label}
      </div>
      <div style={{width: 940, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 48, lineHeight: '60px', color: '#ff2a2a', letterSpacing: 4, opacity: clockA, textShadow: '0 0 16px rgba(255,0,0,.5)'}}>
        {clock?.text ?? '00:00'}
      </div>
    </div>
  );
};

// ───── veri paneli (y 1180–1420) ─────
const Card: React.FC<{title: string; alive: number; dead: number; pAlive: number; pDead: number; jitter?: number}> = ({title, alive, dead, pAlive, pDead, jitter = 0}) => (
  <div style={{width: 435, height: 214, boxSizing: 'border-box', background: 'rgba(14,14,14,.78)', border: '1px solid rgba(190,0,0,.7)', borderRadius: 10, padding: '10px 20px', boxShadow: '0 0 24px rgba(160,0,0,.15) inset'}}>
    <div style={{fontFamily: OSWALD, fontWeight: 600, fontSize: 28, letterSpacing: 5, color: '#ff3b3b', marginBottom: 0}}>{title}</div>
    <div style={{fontFamily: OSWALD, fontWeight: 500, fontSize: 20, letterSpacing: 3, color: '#9a9a9a'}}>YAŞAYAN</div>
    <SlotNumber value={alive} prev={pAlive} color="#ffffff" size={44} jitter={jitter} />
    <div style={{fontFamily: OSWALD, fontWeight: 500, fontSize: 20, letterSpacing: 3, color: '#9a9a9a', marginTop: -2}}>YAŞAYAN ÖLÜ</div>
    <SlotNumber value={dead} prev={pDead} color="#ff3030" size={44} />
  </div>
);
export const Panel: React.FC = () => {
  const {all, frame, R, t} = useUi();
  const v = panel(R, frame, TURKIYE_NUFUS);
  const pv = panel(R, Math.max(0, frame - 1), TURKIYE_NUFUS);
  const tc = R.t('halveStart');
  const shaking = t >= tc && t < R.t('halveEnd+1');
  const jit = shaking ? Math.sin(frame * 2.9) * 4 : 0;
  return (
    <div style={{position: 'absolute', left: 50, top: 1180, width: 900, height: 240, opacity: all, zIndex: 10}}>
      <div style={{display: 'flex', gap: 20}}>
        <Card title="TÜRKİYE" alive={v.turkiyeAlive} dead={v.turkiyeDead} pAlive={pv.turkiyeAlive} pDead={pv.turkiyeDead} />
        <Card title="ANKARA" alive={v.ankaraAlive} dead={v.ankaraDead} pAlive={pv.ankaraAlive} pDead={pv.ankaraDead} jitter={jit} />
      </div>
      <div style={{marginTop: 2, fontFamily: OSWALD, fontWeight: 500, fontSize: 22, color: '#7d7d7d', letterSpacing: 2}}>Başlangıç nüfusu: TÜİK 2025</div>
    </div>
  );
};

export const KurguTag: React.FC = () => (
  <div style={{position: 'absolute', left: 40, top: 40, fontFamily: OSWALD, fontWeight: 500, fontSize: 28, letterSpacing: 4, color: '#888', opacity: 0.6}}>KURGU</div>
);
void counterValue;
