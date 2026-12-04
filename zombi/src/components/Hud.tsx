import React from 'react';
import {interpolate, useCurrentFrame, staticFile, delayRender, continueRender} from 'remotion';
import {FPS} from '../lib/config';
import {useTiming} from '../lib/timing';
import {dayAt, panel, PanelV} from '../lib/state';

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

// ───── üst bant: GÜN X + saat (y 90–330) ─────
export const TopBand: React.FC = () => {
  const {all, counterOnly, t, frame, R} = useUi();
  const day = dayAt(R, frame);
  const fFlash = R.f('flash'), fCount0 = fFlash + 4; // flash 4 kare → 18 karelik geri sayım
  let label = String(day);
  if (frame < fCount0 + 18) {
    label = frame < fCount0 ? '30' : String(Math.round(30 * (1 - (frame - fCount0) / 17)));
  }
  let alpha = all;
  const tEnd = R.t('endStart');
  if (t >= tEnd && R.data.endCard) {
    const ec = R.data.endCard;
    const jump = R.t(ec.sayacAtlama.at);
    label = t >= jump ? ec.sayacAtlama.to : ec.sayacAtlama.from;
    const fade = t >= jump + 0.5 ? interpolate(t, [jump + 0.5, jump + 0.9], [1, 0], clamp) : 1;
    alpha = counterOnly * fade;
  }
  const clock = R.data.saatler.find((s) => t >= R.t(s.from) && t < R.t(s.to));
  return (
    <div style={{position: 'absolute', left: 0, top: 90, width: 1080, height: 240, opacity: alpha, zIndex: 10}}>
      <div style={{width: 940, textAlign: 'center', fontFamily: BEBAS, fontSize: 150, lineHeight: '160px', color: '#fff', letterSpacing: 4, textShadow: '0 0 28px rgba(255,255,255,.2)'}}>
        GÜN {label}
      </div>
      <div style={{width: 940, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 48, lineHeight: '60px', color: '#ff2a2a', letterSpacing: 4, opacity: clock && t < tEnd ? 1 : 0, textShadow: '0 0 16px rgba(255,0,0,.5)'}}>
        {clock?.text ?? '00:00'}
      </div>
    </div>
  );
};

// ───── veri paneli: tek değer/kare, değişim başlangıcında 6 karelik kırmızı flash + 1.04 pulse ─────
const fmt = (n: number) => Math.round(n).toLocaleString('tr-TR');
type Key = keyof PanelV;
const changeFlash = (vals: PanelV[], key: Key) => {
  // vals[0] = şimdiki kare, vals[k] = k kare önce. Hareket başlangıcı son 6 karede mi?
  const moving = (k: number) => vals[k + 1] !== undefined && vals[k][key] !== vals[k + 1][key];
  for (let k = 0; k < 6; k++) if (moving(k) && !moving(k + 1)) return 1 - k / 6;
  return 0;
};
const Num: React.FC<{v: number; color: string; flash: number; jitter?: number}> = ({v, color, flash, jitter = 0}) => (
  <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 56, lineHeight: '62px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: flash > 0 ? '#ff2020' : color,
    transform: `translateX(${jitter}px) scale(${1 + 0.04 * flash})`, transformOrigin: 'right center', textShadow: flash > 0 ? `0 0 ${18 * flash}px rgba(255,0,0,.9)` : 'none'}}>
    {fmt(v)}
  </div>
);
const Label: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontFamily: OSWALD, fontWeight: 500, fontSize: 24, lineHeight: '30px', letterSpacing: 3, color: '#a0a0a0'}}>{children}</div>
);
const Card: React.FC<{title: string; vals: PanelV[]; alive: Key; dead: Key; jitter?: number}> = ({title, vals, alive, dead, jitter}) => (
  <div style={{width: 435, height: 250, boxSizing: 'border-box', background: 'rgba(14,14,14,.8)', border: '1px solid rgba(190,0,0,.7)', borderRadius: 10, padding: '10px 20px', boxShadow: '0 0 24px rgba(160,0,0,.15) inset'}}>
    <div style={{fontFamily: OSWALD, fontWeight: 600, fontSize: 30, lineHeight: '36px', letterSpacing: 5, color: '#ff3b3b'}}>{title}</div>
    <Label>YAŞAYAN</Label>
    <Num v={vals[0][alive]} color="#ffffff" flash={changeFlash(vals, alive)} jitter={jitter} />
    <Label>YAŞAYAN ÖLÜ</Label>
    <Num v={vals[0][dead]} color="#ff3030" flash={changeFlash(vals, dead)} />
  </div>
);
export const Panel: React.FC = () => {
  const {all, frame, R, t} = useUi();
  const vals = Array.from({length: 8}, (_, k) => panel(R, Math.max(0, frame - k)));
  const tIn = R.t('panelIn');
  const inP = interpolate(t, [tIn, tIn + 0.5], [0, 1], {...clamp, easing: (x) => 1 - Math.pow(1 - x, 3)}); // kancada gizli, Gün 0'da slide-up
  const shaking = t >= R.t('halveStart') && t < R.t('halveEnd+1');
  const jit = shaking ? Math.sin(frame * 2.9) * 4 : 0;
  return (
    <div style={{position: 'absolute', left: 50, top: 1180, width: 890, height: 290, opacity: all * inP, transform: `translateY(${(1 - inP) * 90}px)`, zIndex: 10}}>
      <div style={{display: 'flex', gap: 20}}>
        <Card title="TÜRKİYE" vals={vals} alive="turkiyeAlive" dead="turkiyeDead" />
        <Card title="ANKARA" vals={vals} alive="ankaraAlive" dead="ankaraDead" jitter={jit} />
      </div>
      <div style={{marginTop: 4, fontFamily: OSWALD, fontWeight: 500, fontSize: 22, color: '#7d7d7d', letterSpacing: 2}}>Başlangıç nüfusu: TÜİK 2025</div>
    </div>
  );
};

export const KurguTag: React.FC = () => (
  <div style={{position: 'absolute', left: 40, top: 40, fontFamily: OSWALD, fontWeight: 500, fontSize: 28, letterSpacing: 4, color: '#888', opacity: 0.6}}>KURGU</div>
);

// ───── ilerleme çubuğu (alt 250px güvenli alanın hemen üstünde) ─────
export const PROGRESS_BEATS = ['callStart', 'ambStart', 'gun1', 'gun2', 'gun4', 'childStart'];
export const ProgressBar: React.FC = () => {
  const {t, R} = useUi();
  const x0 = 60, w = 880, y = 1652;
  const p = Math.min(1, t / R.totalSec);
  return (
    <div style={{position: 'absolute', left: x0, top: y, width: w, height: 12, zIndex: 20}}>
      <div style={{position: 'absolute', left: 0, top: 4, width: w, height: 4, borderRadius: 2, background: 'rgba(255,255,255,.18)'}} />
      <div style={{position: 'absolute', left: 0, top: 4, width: w * p, height: 4, borderRadius: 2, background: '#e00000', boxShadow: '0 0 8px rgba(255,0,0,.7)'}} />
      {PROGRESS_BEATS.map((b) => {
        const bx = (R.t(b) / R.totalSec) * w;
        return <div key={b} style={{position: 'absolute', left: bx - 5, top: 1, width: 10, height: 10, borderRadius: 5, background: t >= R.t(b) ? '#ff2a2a' : '#555', border: '1px solid #0b0b0b'}} />;
      })}
    </div>
  );
};
